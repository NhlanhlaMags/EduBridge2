export type FollowUpStatus = 'Normal' | 'Monitoring' | 'Needs Follow-Up';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface AgentStep {
  name: string;
  title: string;
  status: 'running' | 'completed' | 'skipped' | 'failed';
  input: any;
  output: any;
  description: string;
}

export interface AbsenceSubmission {
  studentName: string;
  grade: string;
  parentMessage: string;
  parentName: string;
  parentEmail: string;
  languageCode: string;
}

export interface AbsenceRecord {
  id: string;
  studentName: string;
  grade: string;
  parentMessage: string;
  parentName: string;
  parentEmail: string;
  languageCode: string;
  submittedAt: string;
  
  // Agent generated fields
  formalNote: string;
  absenceReason: string;
  absenceCount: number;
  followUpStatus: FollowUpStatus;
  detectedLanguage: string;
  parentResponse: string;
  catchupSummary: string;
  missedSubjects: string[];
  hasUpcomingTests: boolean;
  
  // Risk fields
  riskLevel: RiskLevel;
  riskScore: number;
  riskFactors: string[];
  recommendedAction: string;
  
  // Follow-up actions (if Needs Follow-Up)
  followUpMessage?: string;
  meetingRequest?: string;
  suggestedSlots?: string[];

  // Execution trace for UI visualization
  agentSteps: AgentStep[];
}

export interface ClassNote {
  id: string;
  grade: string;
  subject: string;
  teacherName: string;
  content: string;
  homework: string;
  upcomingTests: string;
  announcements: string;
  date: string; // YYYY-MM-DD
}

export interface DashboardStats {
  totalAbsences: number;
  totalStudents: number;
  flaggedCount: number;
  monitoringCount: number;
  highRiskCount: number;
}

export interface StudentSummary {
  studentName: string;
  grade: string;
  absenceCount: number;
  riskLevel: RiskLevel;
  riskScore: number;
  followUpStatus: FollowUpStatus;
  lastAbsenceDate: string;
  history: {
    id: string;
    submittedAt: string;
    parentMessage: string;
    formalNote: string;
    absenceReason: string;
    riskLevel: RiskLevel;
  }[];
}

export type UserRole = "Teacher" | "Administrator";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface SchoolSettings {
  criticalThreshold: number;
  notificationsEnabled: boolean;
  currentTerm: string;
  emailSignature: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

