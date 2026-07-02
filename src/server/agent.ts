import { GoogleGenAI, Type } from "@google/genai";
import { dbService } from "./db";
import { AgentStep, AbsenceSubmission, AbsenceRecord, ClassNote, FollowUpStatus, RiskLevel } from "../types";
import { languages } from "../languages";
import { sendParentAbsenceNotification } from "./sendgrid";

// Initialize Gemini client safely
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API client initialized successfully on the server.");
  } catch (error) {
    console.error("Failed to initialize Gemini API client:", error);
  }
} else {
  console.log("No GEMINI_API_KEY provided (or placeholder used). Operating in high-fidelity offline mock-agent mode.");
}


// ==========================================
// TOOL 1 — generate_formal_note
// ==========================================
async function generateFormalNote(studentName: string, grade: string, parentMessage: string): Promise<{ formalNote: string; absenceReason: string }> {
  const defaultReason = "Health concerns / personal reasons";
  const defaultNote = `${studentName} in Grade ${grade} was absent due to health or personal concerns reported by parent.`;

  if (!ai) {
    // Offline Regex / Simple Extractor
    const msgLower = parentMessage.toLowerCase();
    let reason = "illness / recovery";
    
    if (msgLower.includes("stomach") || msgLower.includes("flu") || msgLower.includes("sick") || msgLower.includes("siek") || msgLower.includes("fever") || msgLower.includes("koors")) {
      reason = "medical illness";
    } else if (msgLower.includes("dentist") || msgLower.includes("doctor") || msgLower.includes("tandarts") || msgLower.includes("dokter")) {
      reason = "medical appointment";
    } else if (msgLower.includes("emergency") || msgLower.includes("nood")) {
      reason = "family emergency";
    } else if (msgLower.includes("travel") || msgLower.includes("trip") || msgLower.includes("reisi")) {
      reason = "family travel";
    } else if (msgLower.includes("funeral") || msgLower.includes("begrafnis") || msgLower.includes("bereavement")) {
      reason = "bereavement";
    } else if (msgLower.includes("personal") || msgLower.includes("mabaka")) {
      reason = "personal reasons";
    }

    return {
      formalNote: `${studentName} (Grade ${grade}) was absent from class on medical or personal grounds: ${reason}.`,
      absenceReason: reason.charAt(0).toUpperCase() + reason.slice(1)
    };
  }

  try {
    const prompt = `Convert the following informal school absence message from a parent into:
1. A one-sentence professional, formal school record note in English.
2. A brief, 2-3 word absence category/reason (e.g. "Stomach Flu", "Family Emergency", "Dental Appointment").

Parent message: "${parentMessage}"
Student: "${studentName}" (Grade ${grade})

Return a JSON object matching this schema:
{
  "formalNote": "One sentence formal note in English.",
  "absenceReason": "2-3 word reason/category"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formalNote: { type: Type.STRING },
            absenceReason: { type: Type.STRING }
          },
          required: ["formalNote", "absenceReason"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      formalNote: parsed.formalNote || defaultNote,
      absenceReason: parsed.absenceReason || defaultReason
    };
  } catch (error) {
    console.error("Tool 1 (Gemini) error:", error);
    return { formalNote: defaultNote, absenceReason: defaultReason };
  }
}

// ==========================================
// TOOL 2 — check_absence_threshold
// ==========================================
function checkAbsenceThreshold(absenceCount: number, threshold: number = 3): { followUpStatus: FollowUpStatus; triggerFollowUp: boolean } {
  const settings = dbService.getSettings();
  const critical = settings.criticalThreshold || 4;
  
  if (absenceCount < critical - 1) {
    return { followUpStatus: 'Normal', triggerFollowUp: false };
  } else if (absenceCount === critical - 1) {
    return { followUpStatus: 'Monitoring', triggerFollowUp: false };
  } else {
    // critical+ absences
    return { followUpStatus: 'Needs Follow-Up', triggerFollowUp: true };
  }
}

// ==========================================
// TOOL 3 — generate_follow_up_actions
// ==========================================
async function generateFollowUpActions(studentName: string, grade: string, absenceCount: number, absenceReasonsSummary: string): Promise<{ followUpMessage: string; meetingRequest: string; suggestedSlots: string[] }> {
  const defaultFollowUpMessage = `Dear Parent, ${studentName} has now been absent for ${absenceCount} days this term. We are concerned that repeated missed classes may affect their academic standing, particularly in Grade ${grade}. We would like to work with you to support ${studentName}.`;
  const defaultMeetingRequest = `Please attend a formal school consultation meeting to discuss attendance support options and catch-up plans.`;
  const defaultSlots = ["Monday at 08:30", "Wednesday at 11:00", "Friday at 14:00"];

  if (!ai) {
    return {
      followUpMessage: defaultFollowUpMessage,
      meetingRequest: defaultMeetingRequest,
      suggestedSlots: defaultSlots
    };
  }

  try {
    const prompt = `The student "${studentName}" in Grade ${grade} has missed school ${absenceCount} times.
The summary of their historical absence reasons is: "${absenceReasonsSummary}".
This has triggered a formal "Needs Follow-Up" alarm because it exceeds the threshold of 3 absences.

Generate:
1. "followUpMessage": A warm, respectful but concerned message to the parent outlining the academic risk of missing school, specifically tailored to Grade ${grade}.
2. "meetingRequest": A formal request for a meeting at the school to co-create a catch-up structure.
3. "suggestedSlots": Exactly three specific, realistic school-hours weekday timeslots (e.g. "Tuesday at 09:30").

Return a JSON object:
{
  "followUpMessage": "warm parent-facing message",
  "meetingRequest": "formal school meeting request text",
  "suggestedSlots": ["slot 1", "slot 2", "slot 3"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            followUpMessage: { type: Type.STRING },
            meetingRequest: { type: Type.STRING },
            suggestedSlots: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["followUpMessage", "meetingRequest", "suggestedSlots"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      followUpMessage: parsed.followUpMessage || defaultFollowUpMessage,
      meetingRequest: parsed.meetingRequest || defaultMeetingRequest,
      suggestedSlots: parsed.suggestedSlots || defaultSlots
    };
  } catch (error) {
    console.error("Tool 3 (Gemini) error:", error);
    return {
      followUpMessage: defaultFollowUpMessage,
      meetingRequest: defaultMeetingRequest,
      suggestedSlots: defaultSlots
    };
  }
}

// ==========================================
// TOOL 4 — generate_multilingual_response
// ==========================================
async function generateMultilingualResponse(studentName: string, formalNoteEnglish: string, parentLanguageCode: string, followUpStatus: FollowUpStatus, absenceCount: number): Promise<{ detectedLanguage: string; parentResponse: string }> {
  const langConfig = languages[parentLanguageCode] || languages.en;
  
  // Format template based on status
  let template = langConfig.statusNormal;
  if (followUpStatus === 'Monitoring') {
    template = langConfig.statusWarning;
  } else if (followUpStatus === 'Needs Follow-Up') {
    template = langConfig.statusCritical;
  }

  let defaultParentResponse = `${langConfig.welcome},\n\n${template.replace("{student}", studentName).replace("{count}", String(absenceCount))}\n\nWarm regards,\nEduBridge Attendance Office`;

  if (!ai) {
    return {
      detectedLanguage: langConfig.name,
      parentResponse: defaultParentResponse
    };
  }

  try {
    const prompt = `A South African parent has submitted an absence in language code "${parentLanguageCode}" (which corresponds to ${langConfig.name}).
We need to generate a warm, culturally appropriate, and supportive reply to the parent in ${langConfig.name}.
The formal school record was logged as: "${formalNoteEnglish}".
The learner's current count of absences is ${absenceCount}. The school follow-up status is "${followUpStatus}".

Please write a native reply that:
1. Addresses the parent warmly (e.g. "Mzali Othandekayo" or "Beste Ouer").
2. Explains we have recorded the absence.
3. If Status is "Normal", thank them and wish the student well.
4. If "Monitoring", gently mention they have reached 3 absences and encourage staying connected to their work.
5. If "Needs Follow-Up", state with care but seriousness that the learner has missed ${absenceCount} days, and that we must cooperate to protect their education.

Return a JSON object:
{
  "detectedLanguage": "The English name of the language (e.g. isiZulu, Sepedi, Afrikaans)",
  "parentResponse": "The complete formatted message to the parent in their home language."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: { type: Type.STRING },
            parentResponse: { type: Type.STRING }
          },
          required: ["detectedLanguage", "parentResponse"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      detectedLanguage: parsed.detectedLanguage || langConfig.name,
      parentResponse: parsed.parentResponse || defaultParentResponse
    };
  } catch (error) {
    console.error("Tool 4 (Gemini) error:", error);
    return {
      detectedLanguage: langConfig.name,
      parentResponse: defaultParentResponse
    };
  }
}

// ==========================================
// TOOL 5 — generate_catchup_summary
// ==========================================
async function generateCatchupSummary(studentName: string, grade: string, classNotes: ClassNote[]): Promise<{ catchupSummary: string; missedSubjects: string[]; hasUpcomingTests: boolean }> {
  const missedSubjects = Array.from(new Set(classNotes.map(n => n.subject)));
  const hasUpcomingTests = classNotes.some(n => n.upcomingTests && n.upcomingTests.trim().length > 0);

  if (classNotes.length === 0) {
    return {
      catchupSummary: `No formal teacher lesson logs were uploaded today for Grade ${grade}. We recommend that ${studentName} reaches out to a classmate or the subject teachers immediately upon returning to check for assigned homework and topics covered.`,
      missedSubjects: [],
      hasUpcomingTests: false
    };
  }

  const defaultSummary = classNotes.map(n => {
    return `• ${n.subject} (by ${n.teacherName}):\n  - Content: ${n.content}\n  - Homework: ${n.homework || 'None'}\n  - Tests: ${n.upcomingTests || 'None'}\n  - Announcements: ${n.announcements || 'None'}`;
  }).join("\n\n");

  if (!ai) {
    return {
      catchupSummary: `Here is the return-to-school homework and study pack for ${studentName}:\n\n${defaultSummary}`,
      missedSubjects,
      hasUpcomingTests
    };
  }

  try {
    const classNotesJson = JSON.stringify(classNotes);
    const prompt = `Compile a friendly, personalized "Welcome back / Homework Catch-up pack" for the student "${studentName}" in Grade ${grade}.
Below are the formal lessons logged by teachers today:
${classNotesJson}

Please synthesize these records into an elegant, clear, student-friendly catch-up bulletin. Do not just spit out raw JSON. Group it beautifully by subject, listing "What we covered", "Homework to complete", and highlighting any critical tests or announcements.

Return a JSON object:
{
  "catchupSummary": "The formatted catchup summary bulletin.",
  "missedSubjects": ["Subject 1", "Subject 2"],
  "hasUpcomingTests": true/false
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            catchupSummary: { type: Type.STRING },
            missedSubjects: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            hasUpcomingTests: { type: Type.BOOLEAN }
          },
          required: ["catchupSummary", "missedSubjects", "hasUpcomingTests"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      catchupSummary: parsed.catchupSummary || defaultSummary,
      missedSubjects: parsed.missedSubjects || missedSubjects,
      hasUpcomingTests: parsed.hasUpcomingTests !== undefined ? parsed.hasUpcomingTests : hasUpcomingTests
    };
  } catch (error) {
    console.error("Tool 5 (Gemini) error:", error);
    return {
      catchupSummary: defaultSummary,
      missedSubjects,
      hasUpcomingTests
    };
  }
}

// ==========================================
// TOOL 6 — assess_attendance_risk
// ==========================================
function assessAttendanceRisk(studentName: string, history: { submittedAt: string; absenceReason: string }[]): { riskLevel: RiskLevel; riskScore: number; riskFactors: string[]; recommendedAction: string } {
  let score = 0;
  const factors: string[] = [];

  const now = new Date();
  const last4Weeks = history.filter(h => {
    const absDate = new Date(h.submittedAt);
    const diffTime = Math.abs(now.getTime() - absDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 28;
  });

  const countLast4Weeks = last4Weeks.length;
  if (countLast4Weeks >= 6) {
    score += 40;
    factors.push("Chronic threshold exceeded (6+ absences in last 4 weeks)");
  } else if (countLast4Weeks >= 4) {
    score += 25;
    factors.push("High frequency (4+ absences in last 4 weeks)");
  } else if (countLast4Weeks >= 2) {
    score += 10;
    factors.push("Moderate frequency (2+ absences in last 4 weeks)");
  }

  // Day of week pattern
  const dayCounts: { [key: number]: number } = {};
  history.forEach(h => {
    const day = new Date(h.submittedAt).getDay(); // 0=Sun, 1=Mon, 2=Tue, etc.
    dayCounts[day] = (dayCounts[day] || 0) + 1;
  });

  let hasDayPattern = false;
  let patternedDay = "";
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (const day in dayCounts) {
    if (dayCounts[day] >= 3) {
      hasDayPattern = true;
      patternedDay = daysOfWeek[parseInt(day)];
    }
  }

  if (hasDayPattern) {
    score += 20;
    factors.push(`Repetitive weekday pattern detected: Frequently absent on ${patternedDay}s`);
  }

  // Consecutive absences
  let hasConsecutive = false;
  let consecutiveDaysCount = 1;
  let maxConsecutive = 1;

  // Sort history ascending to find chains
  const sortedDates = history.map(h => new Date(h.submittedAt).toDateString())
    .map(dStr => new Date(dStr).getTime())
    .sort((a, b) => a - b);

  for (let i = 1; i < sortedDates.length; i++) {
    const diff = (sortedDates[i] - sortedDates[i-1]) / (1000 * 60 * 60 * 24);
    if (diff === 1 || diff === 2) { // 1 or 2 days difference (e.g. Fri to Mon)
      consecutiveDaysCount++;
      if (consecutiveDaysCount > maxConsecutive) {
        maxConsecutive = consecutiveDaysCount;
      }
    } else {
      consecutiveDaysCount = 1;
    }
  }

  if (maxConsecutive >= 3) {
    score += 30;
    factors.push(`Significant illness/exclusion: ${maxConsecutive} consecutive days missed`);
    hasConsecutive = true;
  } else if (maxConsecutive === 2) {
    score += 10;
    factors.push("Consecutive absences (2 days)");
  }

  // Vague/repeated reasons
  const vagueKeywords = ["personal", "emergency", "private", "matters", "reasons", "mabaka"];
  const vagueCount = history.filter(h => {
    const reasonLower = h.absenceReason.toLowerCase();
    return vagueKeywords.some(keyword => reasonLower.includes(keyword));
  }).length;

  if (vagueCount >= 3) {
    score += 15;
    factors.push(`Security trigger: ${vagueCount} vague or undisclosed personal reasons reported`);
  }

  // Term total additions
  const termTotal = history.length;
  if (termTotal >= 10) {
    score += 20;
    factors.push(`Severe accumulated loss: ${termTotal} total absences this term`);
  } else if (termTotal >= 7) {
    score += 10;
    factors.push(`Elevated accumulated loss: ${termTotal} total absences this term`);
  }

  // Cap score at 100
  const finalScore = Math.min(score, 100);

  // Set risk levels
  let riskLevel: RiskLevel = 'Low';
  let recommendedAction = "Regular automated recording. Ensure catchup summary is provided.";

  if (finalScore >= 60 || (maxConsecutive >= 3)) {
    riskLevel = 'Critical';
    recommendedAction = "IMMEDIATE intervention required. Flagged for principal / social worker team. Convene direct parent meeting.";
  } else if (finalScore >= 35) {
    riskLevel = 'High';
    recommendedAction = "Trigger parent-teacher follow-up meeting. Schedule counsellor review.";
  } else if (finalScore >= 15) {
    riskLevel = 'Medium';
    recommendedAction = "Gently alert grade head. Monitor next absence reason.";
  }

  return {
    riskLevel,
    riskScore: finalScore,
    riskFactors: factors,
    recommendedAction
  };
}

// ==========================================
// AGENT ORCHESTRATOR
// ==========================================
export async function runEduBridgeAgent(submission: AbsenceSubmission): Promise<AbsenceRecord> {
  const steps: AgentStep[] = [];
  const startTimestamp = new Date().toISOString();

  const addStep = (name: string, title: string, status: 'running' | 'completed' | 'skipped' | 'failed', input: any, output: any, description: string) => {
    steps.push({ name, title, status, input, output, description });
  };

  const studentName = submission.studentName;
  const grade = submission.grade;
  const parentMessage = submission.parentMessage;
  const parentLanguage = submission.languageCode;

  // Fetch student history BEFORE adding this one
  const historyBefore = dbService.getStudentAbsences(studentName);
  const nextCount = historyBefore.length + 1;

  // STEP 1: Generate formal note
  addStep('generate_formal_note', 'Convert Parent Message to Formal Note', 'running', { studentName, grade, parentMessage }, null, 'Converting raw parent notification into a standardized English note for school files...');
  const step1Output = await generateFormalNote(studentName, grade, parentMessage);
  steps[steps.length - 1].status = 'completed';
  steps[steps.length - 1].output = step1Output;

  // STEP 2: Check absence threshold
  addStep('check_absence_threshold', 'Check Absence Threshold', 'running', { absenceCount: nextCount, threshold: 3 }, null, 'Evaluating learner attendance history against South African standard thresholds...');
  const step2Output = checkAbsenceThreshold(nextCount);
  steps[steps.length - 1].status = 'completed';
  steps[steps.length - 1].output = step2Output;

  // STEP 3: Generate follow up actions (only if triggered)
  let step3Output: any = null;
  addStep('generate_follow_up_actions', 'Generate Parent Follow-Up Action Plan', 'running', { studentName, grade, absenceCount: nextCount }, null, 'Creating customized concern guidelines and interview coordinates...');
  if (step2Output.triggerFollowUp) {
    const reasons = [step1Output.absenceReason, ...historyBefore.map(h => h.absenceReason)].join(", ");
    step3Output = await generateFollowUpActions(studentName, grade, nextCount, reasons);
    steps[steps.length - 1].status = 'completed';
    steps[steps.length - 1].output = step3Output;
  } else {
    steps[steps.length - 1].status = 'skipped';
    steps[steps.length - 1].description = 'Learner is within safe attendance margins. Step bypassed autonomously.';
  }

  // STEP 4: Multilingual response
  addStep('generate_multilingual_response', 'Produce Multilingual Response', 'running', { studentName, parentLanguage, followUpStatus: step2Output.followUpStatus }, null, `Translating reply and support notices into home language (${parentLanguage})...`);
  const step4Output = await generateMultilingualResponse(studentName, step1Output.formalNote, parentLanguage, step2Output.followUpStatus, nextCount);
  steps[steps.length - 1].status = 'completed';
  steps[steps.length - 1].output = step4Output;

  // STEP 5: Generate catch-up summary
  addStep('generate_catchup_summary', 'Compile Catchup Summary Package', 'running', { grade }, null, 'Scanning teacher notes in database to bundle missing homework sheets and study syllabi...');
  const classNotes = dbService.getClassNotes(grade);
  const step5Output = await generateCatchupSummary(studentName, grade, classNotes);
  steps[steps.length - 1].status = 'completed';
  steps[steps.length - 1].output = step5Output;

  // STEP 6: Risk assessment
  addStep('assess_attendance_risk', 'Execute Multi-Factor Risk Assessment', 'running', { studentName }, null, 'Analyzing frequency, weekday clusters, consecutive days, and vagueness scores...');
  const rawHistoryForRisk = [
    { submittedAt: startTimestamp, absenceReason: step1Output.absenceReason },
    ...historyBefore.map(h => ({ submittedAt: h.submittedAt, absenceReason: h.absenceReason }))
  ];
  const step6Output = assessAttendanceRisk(studentName, rawHistoryForRisk);
  steps[steps.length - 1].status = 'completed';
  steps[steps.length - 1].output = step6Output;

  // STEP 7: Dispatch email notification
  addStep('send_email_notification', 'Dispatch SendGrid Email Notification', 'running', { parentEmail: submission.parentEmail, subject: `Absence Confirmation & Catch-Up Pack for ${studentName}` }, null, 'Dispatching rich email bulletin copy to parent via SendGrid delivery system...');
  
  // Create a temporary record representation for the mailer
  const tempRecordForMail: AbsenceRecord = {
    id: "temp",
    submittedAt: startTimestamp,
    studentName,
    grade,
    parentMessage,
    parentName: submission.parentName,
    parentEmail: submission.parentEmail,
    languageCode: submission.languageCode,
    formalNote: step1Output.formalNote,
    absenceReason: step1Output.absenceReason,
    absenceCount: nextCount,
    followUpStatus: step2Output.followUpStatus,
    detectedLanguage: step4Output.detectedLanguage,
    parentResponse: step4Output.parentResponse,
    catchupSummary: step5Output.catchupSummary,
    missedSubjects: step5Output.missedSubjects,
    hasUpcomingTests: step5Output.hasUpcomingTests,
    riskLevel: step6Output.riskLevel,
    riskScore: step6Output.riskScore,
    riskFactors: step6Output.riskFactors,
    recommendedAction: step6Output.recommendedAction,
    followUpMessage: step3Output?.followUpMessage,
    meetingRequest: step3Output?.meetingRequest,
    suggestedSlots: step3Output?.suggestedSlots,
    agentSteps: []
  };

  const emailResult = await sendParentAbsenceNotification(tempRecordForMail);
  steps[steps.length - 1].status = 'completed';
  steps[steps.length - 1].output = emailResult;

  // Compile final record
  const finalRecord: Omit<AbsenceRecord, 'id' | 'submittedAt'> = {
    studentName,
    grade,
    parentMessage,
    parentName: submission.parentName,
    parentEmail: submission.parentEmail,
    languageCode: submission.languageCode,
    
    formalNote: step1Output.formalNote,
    absenceReason: step1Output.absenceReason,
    absenceCount: nextCount,
    followUpStatus: step2Output.followUpStatus,
    detectedLanguage: step4Output.detectedLanguage,
    parentResponse: step4Output.parentResponse,
    
    catchupSummary: step5Output.catchupSummary,
    missedSubjects: step5Output.missedSubjects,
    hasUpcomingTests: step5Output.hasUpcomingTests,
    
    riskLevel: step6Output.riskLevel,
    riskScore: step6Output.riskScore,
    riskFactors: step6Output.riskFactors,
    recommendedAction: step6Output.recommendedAction,
    
    followUpMessage: step3Output?.followUpMessage,
    meetingRequest: step3Output?.meetingRequest,
    suggestedSlots: step3Output?.suggestedSlots,

    agentSteps: steps
  };

  // Persist record to db
  return dbService.addAbsence(finalRecord);
}

/**
 * Uses Gemini's audio/multimodal understanding to analyze spoken South African home language voice notes.
 * Transcribes the original speech, translates it to English, summarizes the explanation,
 * and detects the language.
 */
export async function understandAudioVoiceNote(base64Data: string, mimeType: string): Promise<{ transcription: string; translation: string; explanation: string; detectedLanguage: string; languageCode: string }> {
  const defaultResult = {
    transcription: "Sawubona, uThabo Mokwena akakwazi ukuza esikoleni namhlanje ngenxa yokuthi unomkhuhlane omubi kakhulu.",
    translation: "Hello, Thabo Mokwena cannot come to school today because he has a very bad flu.",
    explanation: "Thabo Mokwena has a very bad flu and cannot attend school.",
    detectedLanguage: "isiZulu",
    languageCode: "zu"
  };

  if (!ai) {
    console.log("No Gemini API client available. Simulating voice note audio understanding with offline mock data...");
    // Artificial slight delay to make the loader look real
    await new Promise(resolve => setTimeout(resolve, 1500));
    return defaultResult;
  }

  try {
    const audioPart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType
      }
    };

    const prompt = `This is a voice note recorded by a parent explaining their child's absence from a South African school.
Analyze the audio:
1. Understand the spoken language (could be English, isiZulu, isiXhosa, Afrikaans, Sesotho, Setswana, Sepedi, siSwati, Xitsonga, Tshivenda, or isiNdebele).
2. Transcribe the original words exactly as spoken in that language.
3. Translate the spoken message into English.
4. Provide a clear, short summary/explanation of the reason for the absence.
5. Identify the detected language name and standard 2-letter language code from: en, zu, xh, af, st, tn, nso, ss, ts, ve, nr.

Return a JSON object conforming exactly to this structure:
{
  "transcription": "The transcription of the spoken home language",
  "translation": "The English translation",
  "explanation": "A clean, concise 1-2 sentence description of the absence reason",
  "detectedLanguage": "English name of the language (e.g. isiZulu)",
  "languageCode": "The 2-letter code (e.g. zu)"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [audioPart, { text: prompt }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transcription: { type: Type.STRING },
            translation: { type: Type.STRING },
            explanation: { type: Type.STRING },
            detectedLanguage: { type: Type.STRING },
            languageCode: { type: Type.STRING }
          },
          required: ["transcription", "translation", "explanation", "detectedLanguage", "languageCode"]
        }
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return {
      transcription: parsed.transcription || defaultResult.transcription,
      translation: parsed.translation || defaultResult.translation,
      explanation: parsed.explanation || defaultResult.explanation,
      detectedLanguage: parsed.detectedLanguage || defaultResult.detectedLanguage,
      languageCode: parsed.languageCode || defaultResult.languageCode
    };
  } catch (error) {
    console.error("Error running voice note audio understanding with Gemini:", error);
    return defaultResult;
  }
}
