import { AbsenceSubmission, AbsenceRecord, DashboardStats, StudentSummary, ClassNote, SchoolSettings, LoginResponse } from "./types";

let currentToken: string | null = localStorage.getItem("edubridge_token");

function getHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  if (currentToken) {
    headers["Authorization"] = `Bearer ${currentToken}`;
  }
  return headers;
}

export const api = {
  // Get active token
  getToken(): string | null {
    return currentToken;
  },

  // Set active token
  setToken(token: string | null) {
    currentToken = token;
    if (token) {
      localStorage.setItem("edubridge_token", token);
    } else {
      localStorage.removeItem("edubridge_token");
    }
  },

  // Auth: Login
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Authentication failed");
    }
    const data: LoginResponse = await response.json();
    this.setToken(data.token);
    return data;
  },

  // Auth: Logout
  logout() {
    this.setToken(null);
  },

  // Get school settings (Admin only)
  async getSettings(): Promise<SchoolSettings> {
    const response = await fetch("/api/settings", {
      headers: getHeaders(),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to fetch school settings");
    }
    return response.json();
  },

  // Update school settings (Admin only)
  async updateSettings(settings: Partial<SchoolSettings>): Promise<SchoolSettings> {
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: getHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(settings),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to update school settings");
    }
    return response.json();
  },

  // Submit absence (Public endpoint)
  async submitAbsence(submission: AbsenceSubmission): Promise<AbsenceRecord> {
    const response = await fetch("/api/absences/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to submit absence");
    }
    return response.json();
  },

  // Get all records (Admin only)
  async getAllAbsences(): Promise<AbsenceRecord[]> {
    const response = await fetch("/api/absences/all", {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch all absences");
    return response.json();
  },

  // Get student history (Admin only)
  async getStudentHistory(name: string): Promise<AbsenceRecord[]> {
    const response = await fetch(`/api/absences/student/${encodeURIComponent(name)}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch student history");
    return response.json();
  },

  // Get statistics (Admin only)
  async getStats(): Promise<DashboardStats> {
    const response = await fetch("/api/dashboard/stats", {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch stats");
    return response.json();
  },

  // Get student summaries (Admin only)
  async getStudentSummaries(): Promise<StudentSummary[]> {
    const response = await fetch("/api/dashboard/students", {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch student summaries");
    return response.json();
  },

  // Get flagged students (Admin only)
  async getFlagged(): Promise<StudentSummary[]> {
    const response = await fetch("/api/dashboard/flagged", {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch flagged students");
    return response.json();
  },

  // Get at risk students (Admin only)
  async getAtRisk(): Promise<StudentSummary[]> {
    const response = await fetch("/api/dashboard/at-risk", {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch at-risk students");
    return response.json();
  },

  // Add class note (Teacher and Admin)
  async addClassNote(note: Omit<ClassNote, "id" | "date">): Promise<ClassNote> {
    const response = await fetch("/api/class-notes", {
      method: "POST",
      headers: getHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(note),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to add class note");
    }
    return response.json();
  },

  // Fetch class notes (Teacher and Admin)
  async getClassNotes(grade?: string): Promise<ClassNote[]> {
    const url = grade ? `/api/class-notes?grade=${encodeURIComponent(grade)}` : "/api/class-notes";
    const response = await fetch(url, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch class notes");
    return response.json();
  },

  // Understand voice note audio (Public endpoint)
  async understandAudio(base64Data: string, mimeType: string): Promise<{ transcription: string; translation: string; explanation: string; detectedLanguage: string; languageCode: string }> {
    const response = await fetch("/api/absences/understand-audio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64Data, mimeType }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to process voice note audio");
    }
    return response.json();
  }
};
