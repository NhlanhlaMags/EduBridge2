import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { dbService } from "./src/server/db";
import { runEduBridgeAgent, understandAudioVoiceNote } from "./src/server/agent";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Parse JSON bodies (increased limit to support voice note audio base64 uploads)
  app.use(express.json({ limit: "50mb" }));

  // ==========================================
  // API ENDPOINTS
  // ==========================================

  // Auth middleware to decode base64 stateless tokens
  const requireAuth = (roles?: ("Teacher" | "Administrator")[]) => {
    return (req: any, res: any, next: any) => {
      try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          return res.status(401).json({ error: "Access denied. No authentication token provided." });
        }
        
        const token = authHeader.substring(7);
        const decodedJson = Buffer.from(token, 'base64').toString('utf-8');
        const session = JSON.parse(decodedJson);
        
        if (!session.email || !session.role) {
          return res.status(401).json({ error: "Access denied. Invalid session token." });
        }
        
        req.user = session;
        
        if (roles && !roles.includes(session.role)) {
          return res.status(403).json({ error: `Forbidden. This action requires one of the following roles: ${roles.join(", ")}` });
        }
        
        next();
      } catch (e) {
        return res.status(401).json({ error: "Access denied. Malformed or expired token." });
      }
    };
  };

  // Auth login endpoint
  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const users = dbService.getUsers();
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      
      if (!matched) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Generate stateless token
      const sessionData = { id: matched.id, name: matched.name, email: matched.email, role: matched.role };
      const token = Buffer.from(JSON.stringify(sessionData)).toString('base64');
      
      res.json({
        token,
        user: {
          id: matched.id,
          name: matched.name,
          email: matched.email,
          role: matched.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Authentication failed" });
    }
  });

  // Get school settings (Admin only)
  app.get("/api/settings", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getSettings());
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch school settings" });
    }
  });

  // Update school settings (Admin only)
  app.post("/api/settings", requireAuth(["Administrator"]), (req, res) => {
    try {
      const updated = dbService.updateSettings(req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update school settings" });
    }
  });

  // Submit absence, run agent, save to Firestore/local DB (Public endpoint)
  app.post("/api/absences/submit", async (req, res) => {
    try {
      const { studentName, grade, parentMessage, parentName, parentEmail, languageCode } = req.body;
      if (!studentName || !grade || !parentMessage || !parentName || !parentEmail || !languageCode) {
        return res.status(400).json({ error: "Missing required fields in body" });
      }
      
      const record = await runEduBridgeAgent({
        studentName,
        grade,
        parentMessage,
        parentName,
        parentEmail,
        languageCode
      });
      
      res.status(201).json(record);
    } catch (error) {
      console.error("Error submitting absence:", error);
      res.status(500).json({ error: "An error occurred while running the agent." });
    }
  });

  // Understand voice note audio using Gemini's audio understanding
  app.post("/api/absences/understand-audio", async (req, res) => {
    try {
      const { base64Data, mimeType } = req.body;
      if (!base64Data || !mimeType) {
        return res.status(400).json({ error: "Missing base64Data or mimeType in request body" });
      }

      const result = await understandAudioVoiceNote(base64Data, mimeType);
      res.json(result);
    } catch (error) {
      console.error("Error understanding audio voice note:", error);
      res.status(500).json({ error: "An error occurred while processing the audio voice note." });
    }
  });

  // Get all absence records (Admin only)
  app.get("/api/absences/all", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getAbsences());
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve absence records" });
    }
  });

  // Get a single student's absence history (Admin only)
  app.get("/api/absences/student/:name", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getStudentAbsences(req.params.name));
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve student history" });
    }
  });

  // Get total statistics for cards (Admin only)
  app.get("/api/dashboard/stats", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getStats());
    } catch (error) {
      res.status(500).json({ error: "Failed to compile stats" });
    }
  });

  // Get student summaries with risk indicators (Admin only)
  app.get("/api/dashboard/students", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getStudentSummaries());
    } catch (error) {
      res.status(500).json({ error: "Failed to compile student summaries" });
    }
  });

  // Get students with Needs Follow-Up status (Admin only)
  app.get("/api/dashboard/flagged", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getFlaggedStudents());
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve flagged students" });
    }
  });

  // Get students with High or Critical risk level (Admin only)
  app.get("/api/dashboard/at-risk", requireAuth(["Administrator"]), (req, res) => {
    try {
      res.json(dbService.getAtRiskStudents());
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve at-risk students" });
    }
  });

  // Teacher adds class notes (Teacher and Admin)
  app.post("/api/class-notes", requireAuth(["Teacher", "Administrator"]), (req, res) => {
    try {
      const { grade, subject, teacherName, content, homework, upcomingTests, announcements } = req.body;
      if (!grade || !subject || !teacherName || !content) {
        return res.status(400).json({ error: "Missing required fields: grade, subject, teacherName, content" });
      }

      const note = dbService.addClassNote({
        grade,
        subject,
        teacherName,
        content,
        homework: homework || "",
        upcomingTests: upcomingTests || "",
        announcements: announcements || ""
      });

      res.status(201).json(note);
    } catch (error) {
      res.status(500).json({ error: "Failed to save class note" });
    }
  });

  // Fetch teacher notes (Teacher and Admin)
  app.get("/api/class-notes", requireAuth(["Teacher", "Administrator"]), (req, res) => {
    try {
      const grade = req.query.grade as string;
      res.json(dbService.getClassNotes(grade));
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve class notes" });
    }
  });


  // ==========================================
  // VITE OR STATIC ASSETS ROUTING
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduBridge Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
