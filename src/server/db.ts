import fs from 'fs';
import path from 'path';
import { AbsenceRecord, ClassNote, DashboardStats, StudentSummary, FollowUpStatus, RiskLevel, User as AppUser, SchoolSettings } from '../types';

const DB_FILE = path.join(process.cwd(), 'db.json');

export interface DbUser extends AppUser {
  password?: string;
}

interface Schema {
  absences: AbsenceRecord[];
  class_notes: ClassNote[];
  users: DbUser[];
  settings: SchoolSettings;
}

// Initial mock South African school data
const initialData: Schema = {
  users: [
    {
      id: "u_1",
      name: "Principal Thabo Mokwena",
      email: "admin@edubridge.co.za",
      password: "admin123",
      role: "Administrator"
    },
    {
      id: "u_2",
      name: "Mrs. Naidoo",
      email: "teacher@edubridge.co.za",
      password: "teacher123",
      role: "Teacher"
    }
  ],
  settings: {
    criticalThreshold: 4,
    notificationsEnabled: true,
    currentTerm: "Term 3, 2026",
    emailSignature: "Regards,\nEduBridge Attendance Office"
  },
  absences: [
    {
      id: 'abs_1',
      studentName: 'Thabo Mokwena',
      grade: '10',
      parentName: 'Lerato Mokwena',
      parentEmail: 'lerato.mokwena@mail.co.za',
      parentMessage: 'Thabo has a very bad stomach flu today and cannot attend class. I will keep him home.',
      languageCode: 'en',
      submittedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), // 25 days ago
      formalNote: 'Thabo Mokwena was absent due to gastrointestinal illness.',
      absenceReason: 'Stomach flu',
      absenceCount: 1,
      followUpStatus: 'Normal',
      detectedLanguage: 'English',
      parentResponse: 'Thank you for informing the school about Thabo\'s illness. We have recorded his absence and hope he recovers soon.',
      catchupSummary: '• Mathematics: Practised quadratic formula. Homework: page 112, problems 1-5.\n• Life Orientation: Discussed career choices. No homework.',
      missedSubjects: ['Mathematics', 'Life Orientation'],
      hasUpcomingTests: false,
      riskLevel: 'Low',
      riskScore: 5,
      riskFactors: [],
      recommendedAction: 'Regular recording. No immediate action required.',
      agentSteps: []
    },
    {
      id: 'abs_2',
      studentName: 'Liezel du Plessis',
      grade: '11',
      parentName: 'Annelize du Plessis',
      parentEmail: 'annelize.dp@mail.co.za',
      parentMessage: 'Liezel is nie lekker vandag nie, sy het n baie slegte kopseer en koors. Groete.',
      languageCode: 'af',
      submittedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
      formalNote: 'Liezel du Plessis was absent due to a severe headache and fever.',
      absenceReason: 'Fever and headache',
      absenceCount: 1,
      followUpStatus: 'Normal',
      detectedLanguage: 'Afrikaans',
      parentResponse: 'Baie dankie dat u ons in kennis gestel het oor Liezel se siekte. Ons het haar afwesigheid aangeteken. Ons hoop sy voel gou beter.',
      catchupSummary: '• Physical Sciences: Completed Newton\'s Second Law experiments. Homework: exercise 4.2.',
      missedSubjects: ['Physical Sciences'],
      hasUpcomingTests: true,
      riskLevel: 'Low',
      riskScore: 10,
      riskFactors: ['Upcoming tests missed'],
      recommendedAction: 'Ensure student receives homework pack.',
      agentSteps: []
    },
    {
      id: 'abs_3',
      studentName: 'Amogelang Lekota',
      grade: '9',
      parentName: 'Kabelo Lekota',
      parentEmail: 'kabelo.lekota@mail.co.za',
      parentMessage: 'Ke kopa go le goboga gore Amogelang a ka se kgone go tla sekolong kajeno ka mabaka a malapa.',
      languageCode: 'nso',
      submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      formalNote: 'Amogelang Lekota was absent due to family matters.',
      absenceReason: 'Family emergency / personal reasons',
      absenceCount: 1,
      followUpStatus: 'Normal',
      detectedLanguage: 'Sepedi',
      parentResponse: 'Re amogetse molaetsa wa gago mabapi le go se be gona ga Amogelang ka baka la mabaka a lapa. Re fositše taba ye.',
      catchupSummary: 'No class notes were loaded for Grade 9 for this date. Please check with classmates for missing homework.',
      missedSubjects: [],
      hasUpcomingTests: false,
      riskLevel: 'Low',
      riskScore: 10,
      riskFactors: ['Vague reason (family matters)'],
      recommendedAction: 'Monitor next absence.',
      agentSteps: []
    },
    {
      id: 'abs_4',
      studentName: 'Liezel du Plessis',
      grade: '11',
      parentName: 'Annelize du Plessis',
      parentEmail: 'annelize.dp@mail.co.za',
      parentMessage: 'Liezel is steeds baie siek, sy kan nog nie vandag skool toe kom nie.',
      languageCode: 'af',
      submittedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days ago (consecutive)
      formalNote: 'Liezel du Plessis continues to be absent due to ongoing illness.',
      absenceReason: 'Continued illness',
      absenceCount: 2,
      followUpStatus: 'Normal',
      detectedLanguage: 'Afrikaans',
      parentResponse: 'Dankie vir die opdatering. Ons hoop Liezel sterk vinnig aan.',
      catchupSummary: '• Physical Sciences: Discussed gravitational fields. Homework: study chapter 5.',
      missedSubjects: ['Physical Sciences'],
      hasUpcomingTests: false,
      riskLevel: 'Medium',
      riskScore: 20,
      riskFactors: ['Consecutive absences (2 days)'],
      recommendedAction: 'Check in on learner recovery.',
      agentSteps: []
    },
    {
      id: 'abs_5',
      studentName: 'Thabo Mokwena',
      grade: '10',
      parentName: 'Lerato Mokwena',
      parentEmail: 'lerato.mokwena@mail.co.za',
      parentMessage: 'Thabo needs to stay home today. He has a sore throat and is coughing a lot.',
      languageCode: 'en',
      submittedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 days ago (Monday)
      formalNote: 'Thabo Mokwena was absent due to a sore throat and severe cough.',
      absenceReason: 'Sore throat & cough',
      absenceCount: 2,
      followUpStatus: 'Normal',
      detectedLanguage: 'English',
      parentResponse: 'Thank you for informing us. Thabo\'s absence has been recorded.',
      catchupSummary: '• Mathematics: Introduction to analytical geometry. Homework: page 120, Q1.',
      missedSubjects: ['Mathematics'],
      hasUpcomingTests: false,
      riskLevel: 'Medium',
      riskScore: 15,
      riskFactors: ['Slight frequency increase'],
      recommendedAction: 'Regular monitoring.',
      agentSteps: []
    },
    {
      id: 'abs_6',
      studentName: 'Thabo Mokwena',
      grade: '10',
      parentName: 'Lerato Mokwena',
      parentEmail: 'lerato.mokwena@mail.co.za',
      parentMessage: 'Thabo is not coming to school today, he is complaining about a headache.',
      languageCode: 'en',
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago (Monday)
      formalNote: 'Thabo Mokwena was absent due to a headache.',
      absenceReason: 'Headache',
      absenceCount: 3,
      followUpStatus: 'Monitoring',
      detectedLanguage: 'English',
      parentResponse: 'Dear Lerato, Thabo has reached 3 absences this term. We are now entering a monitoring phase. Please ensure he catches up on all schoolwork.',
      catchupSummary: '• Mathematics: Parallel lines properties. Homework: worksheet 3.',
      missedSubjects: ['Mathematics'],
      hasUpcomingTests: true,
      riskLevel: 'High',
      riskScore: 45,
      riskFactors: [
        '3+ absences in 4 weeks',
        'Monday absence pattern detected (2 times on Monday)',
        'Upcoming test missed'
      ],
      recommendedAction: 'Academic mentor check-in. Alert subject teachers of analytical geometry gaps.',
      agentSteps: []
    },
    {
      id: 'abs_7',
      studentName: 'Liezel du Plessis',
      grade: '11',
      parentName: 'Annelize du Plessis',
      parentEmail: 'annelize.dp@mail.co.za',
      parentMessage: 'Liezel het n tandarts afspraak vandag en sal nie die oggend klas kan bywoon nie.',
      languageCode: 'af',
      submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      formalNote: 'Liezel du Plessis was absent due to a dental appointment.',
      absenceReason: 'Dental appointment',
      absenceCount: 3,
      followUpStatus: 'Monitoring',
      detectedLanguage: 'Afrikaans',
      parentResponse: 'Dankie vir die inligting. Liezel se afwesigheid vir die tandartsafspraak is aangeteken.',
      catchupSummary: '• English Home Language: Poetry study. Homework: analyse "Futility".',
      missedSubjects: ['English Home Language'],
      hasUpcomingTests: false,
      riskLevel: 'Medium',
      riskScore: 30,
      riskFactors: ['3 absences this term'],
      recommendedAction: 'Ensure attendance registers are monitored.',
      agentSteps: []
    },
    {
      id: 'abs_8',
      studentName: 'Fatima Patel',
      grade: '12',
      parentName: 'Aisha Patel',
      parentEmail: 'aisha.patel@mail.co.za',
      parentMessage: 'Fatima cannot attend school today due to a private family emergency. Thank you.',
      languageCode: 'en',
      submittedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
      formalNote: 'Fatima Patel was absent due to a private family emergency.',
      absenceReason: 'Family emergency',
      absenceCount: 1,
      followUpStatus: 'Normal',
      detectedLanguage: 'English',
      parentResponse: 'Thank you for the notice. We have recorded Fatima\'s absence.',
      catchupSummary: '• Life Sciences: DNA structure replication. Homework: draw DNA double helix.',
      missedSubjects: ['Life Sciences'],
      hasUpcomingTests: false,
      riskLevel: 'Low',
      riskScore: 10,
      riskFactors: ['Vague reason'],
      recommendedAction: 'Regular recording.',
      agentSteps: []
    },
    {
      id: 'abs_9',
      studentName: 'Fatima Patel',
      grade: '12',
      parentName: 'Aisha Patel',
      parentEmail: 'aisha.patel@mail.co.za',
      parentMessage: 'Fatima needs to be excused today for personal reasons. We will make sure she does her work.',
      languageCode: 'en',
      submittedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      formalNote: 'Fatima Patel was absent due to undisclosed personal reasons.',
      absenceReason: 'Personal reasons',
      absenceCount: 2,
      followUpStatus: 'Normal',
      detectedLanguage: 'English',
      parentResponse: 'Thank you. Fatima\'s absence has been recorded.',
      catchupSummary: '• Life Sciences: Protein synthesis transcription.',
      missedSubjects: ['Life Sciences'],
      hasUpcomingTests: false,
      riskLevel: 'Medium',
      riskScore: 25,
      riskFactors: ['Multiple vague reasons (family emergency, personal reasons)'],
      recommendedAction: 'Monitor reasons for next absences.',
      agentSteps: []
    },
    {
      id: 'abs_10',
      studentName: 'Fatima Patel',
      grade: '12',
      parentName: 'Aisha Patel',
      parentEmail: 'aisha.patel@mail.co.za',
      parentMessage: 'Fatima has a personal emergency again today and won\'t make it. My apologies.',
      languageCode: 'en',
      submittedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      formalNote: 'Fatima Patel was absent due to personal emergencies.',
      absenceReason: 'Personal emergency',
      absenceCount: 3,
      followUpStatus: 'Monitoring',
      detectedLanguage: 'English',
      parentResponse: 'Dear Aisha, Fatima has now reached 3 absences. We are monitoring her attendance closely as grade 12 is a critical academic year.',
      catchupSummary: '• Life Sciences: RNA translation. Homework: revise chapters 1-3.',
      missedSubjects: ['Life Sciences'],
      hasUpcomingTests: false,
      riskLevel: 'High',
      riskScore: 40,
      riskFactors: [
        '3 absences this term',
        '3+ vague reasons (Family Emergency, Personal Reasons, Personal Emergency)'
      ],
      recommendedAction: 'Schedule informal check-in with Fatima to understand if external support is required.',
      agentSteps: []
    },
    {
      id: 'abs_11',
      studentName: 'Fatima Patel',
      grade: '12',
      parentName: 'Aisha Patel',
      parentEmail: 'aisha.patel@mail.co.za',
      parentMessage: 'Fatima won\'t be in today. Personal matters to resolve. Thank you.',
      languageCode: 'en',
      submittedAt: new Date().toISOString(), // Today!
      formalNote: 'Fatima Patel was absent due to unresolved personal matters.',
      absenceReason: 'Personal matters',
      absenceCount: 4,
      followUpStatus: 'Needs Follow-Up',
      detectedLanguage: 'English',
      parentResponse: 'Dear Aisha, Fatima\'s attendance has reached a critical stage with 4 absences. A formal school meeting is required to support her education. Please review the details below.',
      catchupSummary: '• Life Sciences: Genetic mutations introductory class.',
      missedSubjects: ['Life Sciences'],
      hasUpcomingTests: false,
      riskLevel: 'Critical',
      riskScore: 65,
      riskFactors: [
        'Chronic threshold exceeded (4 absences)',
        '4+ vague/undisclosed reasons',
        'Critical Grade 12 year risk'
      ],
      recommendedAction: 'IMMEDIATE intervention. Trigger formal parent meeting. Provide psychological or social support options if needed.',
      followUpMessage: 'Dear Aisha Patel, Fatima has now missed 4 days of school this term. We are deeply concerned about her academic progress, especially during this final Grade 12 matric year. Frequent absences, particularly with non-specific personal reasons, can leave significant learning gaps.',
      meetingRequest: 'We kindly request a formal meeting at the school with you and Fatima to discuss how we can support her and ensure she completes her matric successfully.',
      suggestedSlots: ['Monday at 09:00', 'Wednesday at 11:30', 'Friday at 14:00'],
      agentSteps: []
    }
  ],
  class_notes: [
    {
      id: 'note_1',
      grade: '10',
      subject: 'Mathematics',
      teacherName: 'Mrs. Naidoo',
      content: 'Analytical Geometry: Parallel and perpendicular lines. Learner must know how to calculate gradients.',
      homework: 'Complete worksheet 3 on line properties. Practice question 1 to 5.',
      upcomingTests: 'Algebra and Analytical Geometry Test next Tuesday (14th July).',
      announcements: 'Remember to bring your scientific calculators to every class.',
      date: new Date().toISOString().split('T')[0]
    },
    {
      id: 'note_2',
      grade: '10',
      subject: 'English Home Language',
      teacherName: 'Mr. Sithole',
      content: 'Short Stories: Analysed "The Necklace" by Guy de Maupassant. Studied characterization and irony.',
      homework: 'Write a 150-word reflection on the theme of pride in the story.',
      upcomingTests: 'None scheduled.',
      announcements: 'Set book orders must be finalized by Friday.',
      date: new Date().toISOString().split('T')[0]
    },
    {
      id: 'note_3',
      grade: '11',
      subject: 'Physical Sciences',
      teacherName: 'Dr. Botha',
      content: 'Newton\'s Laws of Motion: Discussed gravitational force, normal force, and frictional forces. Performed friction practical.',
      homework: 'Solve problems 1 to 4 on Chapter 4 worksheet.',
      upcomingTests: 'Force Dynamics quiz this Friday.',
      announcements: 'Bring lab coats for the next practical lesson on gravity.',
      date: new Date().toISOString().split('T')[0]
    },
    {
      id: 'note_4',
      grade: '12',
      subject: 'Life Sciences',
      teacherName: 'Mrs. Mokoena',
      content: 'Genetics: Introduction to genetic mutations and chromosomal abnormalities (Down syndrome, Turner syndrome).',
      homework: 'Read pages 145-152 in textbook and answer revision questions.',
      upcomingTests: 'Full genetics theory test on 20 July.',
      announcements: 'Matric extra lessons start this Saturday at 08:30.',
      date: new Date().toISOString().split('T')[0]
    }
  ]
};

// Database helper functions
export function getDb(): Schema {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    let dirty = false;
    if (!parsed.users) {
      parsed.users = initialData.users;
      dirty = true;
    }
    if (!parsed.settings) {
      parsed.settings = initialData.settings;
      dirty = true;
    }
    if (dirty) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2));
    }
    return parsed;
  } catch (error) {
    console.error('Failed to parse db.json, resetting to initial data', error);
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
}

export function saveDb(data: Schema) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

export const dbService = {
  // Absences
  getAbsences(): AbsenceRecord[] {
    return getDb().absences;
  },

  getStudentAbsences(studentName: string): AbsenceRecord[] {
    const absences = this.getAbsences();
    return absences.filter(a => a.studentName.toLowerCase() === studentName.toLowerCase())
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  },

  addAbsence(record: Omit<AbsenceRecord, 'id' | 'submittedAt'>): AbsenceRecord {
    const db = getDb();
    const newRecord: AbsenceRecord = {
      ...record,
      id: `abs_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      submittedAt: new Date().toISOString()
    };
    db.absences.push(newRecord);
    saveDb(db);
    return newRecord;
  },

  // Class Notes
  getClassNotes(grade?: string): ClassNote[] {
    const notes = getDb().class_notes;
    if (grade) {
      return notes.filter(n => n.grade === grade);
    }
    return notes;
  },

  addClassNote(note: Omit<ClassNote, 'id' | 'date'>): ClassNote {
    const db = getDb();
    const newNote: ClassNote = {
      ...note,
      id: `note_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      date: new Date().toISOString().split('T')[0]
    };
    db.class_notes.push(newNote);
    saveDb(db);
    return newNote;
  },

  // Dashboards / Aggregations
  getStats(): DashboardStats {
    const absences = this.getAbsences();
    const students = new Set(absences.map(a => a.studentName));
    
    // Calculate stats based on active states of students
    const summaries = this.getStudentSummaries();
    
    const flaggedCount = summaries.filter(s => s.followUpStatus === 'Needs Follow-Up').length;
    const monitoringCount = summaries.filter(s => s.followUpStatus === 'Monitoring').length;
    const highRiskCount = summaries.filter(s => s.riskLevel === 'High' || s.riskLevel === 'Critical').length;

    return {
      totalAbsences: absences.length,
      totalStudents: students.size,
      flaggedCount,
      monitoringCount,
      highRiskCount
    };
  },

  getStudentSummaries(): StudentSummary[] {
    const absences = this.getAbsences();
    const studentNames = Array.from(new Set(absences.map(a => a.studentName)));

    return studentNames.map(name => {
      const history = absences
        .filter(a => a.studentName === name)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

      const latest = history[0];
      const count = history.length;

      // Follow up status: if any of the history is Needs Follow-Up, we respect the latest status
      const followUpStatus = latest.followUpStatus;
      const riskLevel = latest.riskLevel;
      const riskScore = latest.riskScore;

      return {
        studentName: name as string,
        grade: latest.grade,
        absenceCount: count,
        riskLevel,
        riskScore,
        followUpStatus,
        lastAbsenceDate: latest.submittedAt,
        history
      };
    }).sort((a, b) => b.riskScore - a.riskScore); // Sorted by risk
  },

  getFlaggedStudents(): StudentSummary[] {
    return this.getStudentSummaries().filter(s => s.followUpStatus === 'Needs Follow-Up');
  },

  getAtRiskStudents(): StudentSummary[] {
    return this.getStudentSummaries().filter(s => s.riskLevel === 'High' || s.riskLevel === 'Critical');
  },

  // Users Management
  getUsers(): DbUser[] {
    const db = getDb();
    if (!db.users) {
      db.users = initialData.users;
      saveDb(db);
    }
    return db.users;
  },

  // Settings Management
  getSettings(): SchoolSettings {
    const db = getDb();
    if (!db.settings) {
      db.settings = initialData.settings;
      saveDb(db);
    }
    return db.settings;
  },

  updateSettings(newSettings: Partial<SchoolSettings>): SchoolSettings {
    const db = getDb();
    db.settings = { ...(db.settings || initialData.settings), ...newSettings };
    saveDb(db);
    return db.settings;
  }
};
