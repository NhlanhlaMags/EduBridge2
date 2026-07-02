import React, { useState } from "react";
import { StudentSummary, RiskLevel, FollowUpStatus } from "../types";
import { 
  GraduationCap, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  FileText, 
  BookOpen, 
  Filter, 
  Search,
  Activity,
  HeartPulse
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudentsProps {
  students: StudentSummary[];
}

export const Students: React.FC<StudentsProps> = ({ students }) => {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);

  const toggleExpand = (name: string) => {
    if (expandedStudent === name) {
      setExpandedStudent(null);
    } else {
      setExpandedStudent(name);
    }
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case "Critical": return "bg-red-600 text-white font-mono uppercase tracking-wider text-[9px] font-bold border border-[#1A1A1A] px-2.5 py-1";
      case "High": return "bg-amber-500 text-slate-950 font-mono uppercase tracking-wider text-[9px] font-bold border border-[#1A1A1A] px-2.5 py-1";
      case "Medium": return "bg-yellow-200 text-slate-900 font-mono uppercase tracking-wider text-[9px] font-medium border border-[#1A1A1A] px-2.5 py-1";
      default: return "bg-[#FAF9F6] text-emerald-800 font-mono uppercase tracking-wider text-[9px] font-medium border border-emerald-300 px-2.5 py-1";
    }
  };

  const getStatusBadge = (status: FollowUpStatus) => {
    switch (status) {
      case "Needs Follow-Up": return "bg-red-50 text-red-800 border border-red-300 font-mono uppercase tracking-wider text-[8px] px-2 py-1 font-semibold";
      case "Monitoring": return "bg-amber-50 text-amber-800 border border-amber-300 font-mono uppercase tracking-wider text-[8px] px-2 py-1 font-semibold";
      default: return "bg-[#FAF9F6] text-slate-600 border border-[#1A1A1A]/20 font-mono uppercase tracking-wider text-[8px] px-2 py-1";
    }
  };

  const filtered = students.filter(s => {
    const matchesSearch = s.studentName.toLowerCase().includes(search.toLowerCase());
    const matchesGrade = gradeFilter === "all" || s.grade === gradeFilter;
    
    let matchesStatus = true;
    if (statusFilter === "monitoring") {
      matchesStatus = s.followUpStatus === "Monitoring";
    } else if (statusFilter === "flagged") {
      matchesStatus = s.followUpStatus === "Needs Follow-Up";
    } else if (statusFilter === "at-risk") {
      matchesStatus = s.riskLevel === "High" || s.riskLevel === "Critical";
    }

    return matchesSearch && matchesGrade && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-1 sm:p-4 text-left">
      
      {/* HEADER */}
      <div className="border-b border-[#1A1A1A]/10 pb-4">
        <h2 className="text-3xl font-display font-semibold text-[#1A1A1A] tracking-tight">Learner Directory Records</h2>
        <p className="text-xs font-serif italic text-slate-500 mt-1">Comprehensive educational profiles, historical files, and cumulative risk traces</p>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white p-4 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3.5 text-slate-400" />
          <input 
            type="text"
            placeholder="Search learners ledger..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#FAF9F6] border border-[#1A1A1A] text-xs py-2.5 px-3 pl-9 rounded-none focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
          />
        </div>

        {/* Drops */}
        <div className="flex flex-wrap gap-2">
          
          <div className="flex items-center gap-1.5 bg-[#FAF9F6] py-1.5 px-3 rounded-none border border-[#1A1A1A] text-xs text-slate-700 font-mono font-bold uppercase tracking-wider">
            <Filter className="w-3 h-3 text-slate-500" />
            <span>Filters:</span>
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="bg-white border border-[#1A1A1A] rounded-none text-xs py-1.5 px-2.5 font-serif font-medium focus:outline-hidden focus:border-[#1A1A1A] cursor-pointer"
          >
            <option value="all">All Grades</option>
            <option value="8">Grade 8</option>
            <option value="9">Grade 9</option>
            <option value="10">Grade 10</option>
            <option value="11">Grade 11</option>
            <option value="12">Grade 12</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#1A1A1A] rounded-none text-xs py-1.5 px-2.5 font-serif font-medium focus:outline-hidden focus:border-[#1A1A1A] cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="monitoring">Monitoring Only</option>
            <option value="flagged">Needs Follow-Up Only</option>
            <option value="at-risk">At-Risk (High/Critical)</option>
          </select>
        </div>

      </div>

      {/* STUDENT GRID */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.length === 0 ? (
          <div className="bg-white p-12 text-center border border-[#1A1A1A] rounded-none text-slate-400 font-serif italic text-sm">
            No learner files matched current search filters.
          </div>
        ) : (
          filtered.map(student => {
            const isExpanded = expandedStudent === student.studentName;
            return (
              <div 
                key={student.studentName}
                className="bg-white border border-[#1A1A1A] rounded-none overflow-hidden shadow-[3px_3px_0px_0px_#1A1A1A]"
              >
                
                {/* Summary Row */}
                <div 
                  onClick={() => toggleExpand(student.studentName)}
                  className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer hover:bg-[#FAF9F6]/40 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-[#FAF9F6] p-2.5 rounded-none border border-[#1A1A1A] text-[#1A1A1A]">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-[#1A1A1A] text-sm sm:text-base hover:underline">{student.studentName}</h3>
                      <p className="text-xs text-slate-500 font-serif italic mt-0.5">Grade {student.grade} • Last recorded: {new Date(student.lastAbsenceDate).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    
                    {/* Absences Counter */}
                    <div className="text-xs bg-[#FAF9F6] border border-[#1A1A1A] py-1 px-3 rounded-none text-slate-700 font-mono">
                      Absences: <span className="font-bold text-[#1A1A1A] font-mono">{student.absenceCount}</span>
                    </div>

                    {/* Risk Badge */}
                    <span className={getRiskColor(student.riskLevel)}>
                      {student.riskLevel} Risk ({student.riskScore})
                    </span>

                    {/* Follow-up Badge */}
                    <span className={getStatusBadge(student.followUpStatus)}>
                      {student.followUpStatus}
                    </span>

                    {/* Expansion Arrow */}
                    <div className="p-1 text-slate-400 hover:text-slate-800 ml-1">
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-[#1A1A1A]" /> : <ChevronDown className="w-4 h-4 text-[#1A1A1A]" />}
                    </div>

                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-[#1A1A1A]/15 bg-[#FAF9F6]/30 p-6"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        
                        {/* LEFT: HISTORICAL TIMELINE (7 Cols) */}
                        <div className="md:col-span-7 space-y-4 text-left">
                          <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
                            <Calendar className="w-4 h-4 text-slate-500" />
                            Attendance Absence Timeline
                          </h4>

                          <div className="relative border-l-2 border-[#1A1A1A] pl-5 ml-2.5 space-y-5">
                            {student.history.map(item => (
                              <div key={item.id} className="relative">
                                
                                {/* Timeline Circle */}
                                <div className="absolute -left-[26px] top-1.5 bg-[#1A1A1A] border-2 border-[#1A1A1A] w-2.5 h-2.5 rounded-none" />
                                
                                <div className="bg-white border border-[#1A1A1A] p-4 rounded-none shadow-[2px_2px_0px_0px_#1A1A1A]">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-serif font-bold text-[#1A1A1A]">
                                      {new Date(item.submittedAt).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>
                                    <span className="text-[9px] font-mono uppercase tracking-wider bg-[#FAF9F6] border border-[#1A1A1A]/10 py-0.5 px-2 rounded-none font-medium text-slate-600">
                                      {item.absenceReason}
                                    </span>
                                  </div>

                                  <div className="space-y-1.5 text-xs font-serif">
                                    <p className="text-slate-600 italic">" {item.parentMessage} "</p>
                                    <p className="font-bold text-[#1A1A1A] pt-1.5 flex items-start gap-1">
                                      <FileText className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5" />
                                      <span>Formal File: <span className="font-normal text-slate-700">{item.formalNote}</span></span>
                                    </p>
                                  </div>
                                </div>

                              </div>
                            ))}
                          </div>
                        </div>

                        {/* RIGHT: CUMULATIVE DETAILS & ACTIONS (5 Cols) */}
                        <div className="md:col-span-5 space-y-5 text-left">
                          
                          {/* Alert / Critical Status Indicator */}
                          <div className="bg-white border border-[#1A1A1A] p-4 rounded-none shadow-[3px_3px_0px_0px_#1A1A1A]">
                            <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                              <HeartPulse className="w-4 h-4 text-slate-500" />
                              Welfare Health Diagnostics
                            </h4>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-bold text-slate-600 font-serif">Risk Severity Score:</span>
                                <span className="font-mono font-bold text-[#1A1A1A]">{student.riskScore}/100</span>
                              </div>
                              <div className="w-full bg-[#FAF9F6] border border-[#1A1A1A]/20 rounded-none h-2">
                                <div 
                                  className={`h-full rounded-none ${
                                    student.riskLevel === 'Critical' ? 'bg-red-600' : 
                                    student.riskLevel === 'High' ? 'bg-amber-500' : 
                                    'bg-emerald-600'
                                  }`} 
                                  style={{ width: `${student.riskScore}%` }} 
                                />
                              </div>

                              <div className="border-t border-[#1A1A1A]/10 pt-3 mt-3">
                                <span className="text-[8px] uppercase tracking-wider font-mono text-slate-400 block font-bold">Recommended Intervention:</span>
                                <p className="text-xs text-slate-700 font-serif leading-relaxed mt-0.5">
                                  {student.history[0]?.id 
                                    ? students.find(s => s.studentName === student.studentName)?.history[0]?.id // We can fallback safely
                                      ? "Review learner profile files and schedule informal consultation with grade tutor." 
                                      : "Regular recording. Ensure catchup summaries are provided."
                                    : "No immediate intervention required."}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Syllabus Catch-Up Card */}
                          <div className="bg-slate-900 text-slate-200 p-4 border border-[#1A1A1A] rounded-none shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)]">
                            <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                              <BookOpen className="w-4 h-4 text-slate-400" />
                              Class Notes Catch-Up Logs
                            </h4>
                            <p className="text-[10px] text-slate-400 leading-relaxed font-serif">
                              Subject coverage packets are compiled dynamically from active teacher diaries registered in Firestore under Grade {student.grade}.
                            </p>
                            <button 
                              onClick={() => toggleExpand(student.studentName)} // Close and let them view
                              className="mt-3 w-full bg-[#1A1A1A] text-white hover:bg-[#FAF9F6] hover:text-[#1A1A1A] font-mono text-[9px] uppercase tracking-wider py-2 px-3 rounded-none border border-[#1A1A1A] cursor-pointer transition duration-150"
                            >
                              Check Recent Subject Logs
                            </button>
                          </div>

                        </div>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
