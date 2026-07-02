import React, { useState } from "react";
import { StudentSummary } from "../types";
import { 
  AlertTriangle, 
  Mail, 
  Phone, 
  Calendar, 
  Send, 
  CheckCircle2, 
  FileText, 
  UserCheck, 
  HelpCircle,
  MessageSquare,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FlaggedStudentsProps {
  students: StudentSummary[];
}

export const FlaggedStudents: React.FC<FlaggedStudentsProps> = ({ students }) => {
  const [notifiedStudents, setNotifiedStudents] = useState<{ [key: string]: { time: string; slot: string } }>({});
  const [selectedSlots, setSelectedSlots] = useState<{ [key: string]: string }>({});

  const flaggedList = students.filter(s => s.followUpStatus === "Needs Follow-Up");

  const handleSendNotification = (studentName: string) => {
    const slot = selectedSlots[studentName] || "Monday 14:00 - 15:30";
    setNotifiedStudents(prev => ({
      ...prev,
      [studentName]: {
        time: new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' }),
        slot
      }
    }));
  };

  const handleSlotSelect = (studentName: string, slot: string) => {
    setSelectedSlots(prev => ({
      ...prev,
      [studentName]: slot
    }));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-1 sm:p-4 text-left">
      
      {/* HEADER */}
      <div className="flex items-center gap-3 border-b border-[#1A1A1A]/10 pb-4">
        <div className="bg-red-50 p-2.5 rounded-none border border-[#1A1A1A] text-red-650">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-3xl font-display font-semibold text-[#1A1A1A] tracking-tight">Intervention & Parental Follow-Ups</h2>
          <p className="text-xs font-serif italic text-slate-500 mt-1">Learners exceeding the attendance absence threshold (4+ absences) requiring formal meeting coordination</p>
        </div>
      </div>

      {/* BODY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {flaggedList.length === 0 ? (
          <div className="bg-white p-12 text-center border border-[#1A1A1A] rounded-none text-slate-400 font-serif italic text-sm lg:col-span-2 shadow-[3px_3px_0px_0px_#1A1A1A]">
            No learner records currently require formal attendance follow-up interventions.
          </div>
        ) : (
          flaggedList.map(student => {
            // Retrieve latest record for this student's suggested letters/slots
            const latestRecord = student.history[0];
            const hasSent = !!notifiedStudents[student.studentName];
            
            // Fallback templates if the mock history is empty
            const warningLetter = latestRecord?.followUpMessage || `Dear parent, this is a formal warning concerning ${student.studentName}'s repeated absences (Total: ${student.absenceCount}). Please contact the school to schedule a consultation.`;
            const meetingRequest = latestRecord?.meetingRequest || `Formal consultation request: Attendance review for ${student.studentName}. Please choose one of the suggested slots below.`;
            const slots = latestRecord?.suggestedSlots || ["Tuesday 14:00 - 15:30", "Thursday 08:30 - 10:00", "Friday 11:00 - 12:30"];
            
            const activeSlot = selectedSlots[student.studentName] || slots[0];

            return (
              <div 
                key={student.studentName}
                className="bg-white border border-[#1A1A1A] rounded-none shadow-[4px_4px_0px_0px_#1A1A1A] p-6 flex flex-col justify-between hover:bg-[#FAF9F6]/20 transition space-y-5"
              >
                
                {/* Header Profile */}
                <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-4">
                  <div>
                    <h3 className="font-display font-bold text-[#1A1A1A] text-base hover:underline cursor-pointer">{student.studentName}</h3>
                    <p className="text-xs text-slate-500 font-serif italic mt-0.5">Grade {student.grade} • Accumulated absences: <span className="font-bold text-red-600 font-mono">{student.absenceCount}</span></p>
                  </div>
                  <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-red-700 bg-red-50 border border-red-500 py-1 px-3 rounded-none">
                    Intervention Level
                  </span>
                </div>

                {/* AI Warning Letter */}
                <div className="space-y-2 text-left">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    AI SMS/Email Warning Note
                  </span>
                  <div className="bg-[#FAF9F6] border border-[#1A1A1A] p-4 rounded-none text-xs text-slate-800 leading-relaxed font-serif italic">
                    "{warningLetter}"
                  </div>
                </div>

                {/* Formal Meeting Invite */}
                <div className="space-y-2 text-left">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    Formal Meeting Consultation Invite
                  </span>
                  <div className="bg-[#FAF9F6] border border-[#1A1A1A] p-4 rounded-none text-xs text-slate-800 leading-relaxed font-mono">
                    {meetingRequest}
                  </div>
                </div>

                {/* Meeting Slot Picker */}
                <div className="space-y-2 text-left">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Select Suggested Meeting Appointment Slot
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {slots.map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleSlotSelect(student.studentName, slot)}
                        className={`py-2.5 px-1 text-center rounded-none text-[10px] transition font-mono uppercase tracking-wider font-bold border cursor-pointer ${
                          activeSlot === slot
                            ? "bg-red-50 text-red-800 border-red-500 shadow-sm"
                            : "bg-white text-slate-600 border-[#1A1A1A]/20 hover:border-[#1A1A1A] hover:bg-slate-50"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated Success Bar */}
                <AnimatePresence>
                  {hasSent && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="bg-emerald-50 border border-emerald-300 rounded-none p-3.5 flex items-start gap-3 text-xs text-emerald-800 leading-relaxed font-serif italic"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-emerald-950 font-sans uppercase tracking-wide text-[10px]">Dispatched Successfully!</p>
                        <p className="text-emerald-700 text-[11px] mt-0.5">Formal letter and preferred slot <strong className="font-semibold">({notifiedStudents[student.studentName].slot})</strong> were dispatched to parent at {notifiedStudents[student.studentName].time}.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Send Button */}
                <button
                  type="button"
                  onClick={() => handleSendNotification(student.studentName)}
                  className={`w-full py-3.5 rounded-none font-mono text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 cursor-pointer transition duration-150 border ${
                    hasSent
                      ? "bg-emerald-600 hover:bg-emerald-750 text-white border-emerald-700 shadow-[2px_2px_0px_0px_rgba(26,26,26,0.3)]"
                      : "bg-[#1A1A1A] hover:bg-amber-500 hover:text-slate-950 text-white border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)]"
                  }`}
                >
                  {hasSent ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      Re-send Parent SMS/Email Warning Notification
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Approve & Dispatch Parent SMS/Email Warning
                    </>
                  )}
                </button>

              </div>
            );
          })
        )}

      </div>

    </div>
  );
};
