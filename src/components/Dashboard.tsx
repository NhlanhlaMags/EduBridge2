import React, { useState, useEffect } from "react";
import { api } from "../api";
import { DashboardStats, StudentSummary, AbsenceRecord, RiskLevel, FollowUpStatus } from "../types";
import { 
  Users, 
  AlertTriangle, 
  Eye, 
  Search, 
  Filter, 
  Calendar, 
  Activity, 
  GraduationCap, 
  BookOpen, 
  ArrowRight,
  ShieldAlert,
  FileSpreadsheet,
  RefreshCw,
  Clock,
  X,
  FileText,
  Mail,
  User,
  MessageSquare,
  Languages
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const SouthAfricanLanguages: { [key: string]: { name: string; color: string } } = {
  en: { name: "English", color: "bg-slate-100 text-slate-700 border-slate-200" },
  zu: { name: "isiZulu", color: "bg-amber-100 text-amber-800 border-amber-200" },
  xh: { name: "isiXhosa", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  af: { name: "Afrikaans", color: "bg-blue-100 text-blue-800 border-blue-200" },
  st: { name: "Sesotho", color: "bg-orange-100 text-orange-800 border-orange-200" },
  tn: { name: "Setswana", color: "bg-rose-100 text-rose-800 border-rose-200" },
  nso: { name: "Sepedi", color: "bg-teal-100 text-teal-800 border-teal-200" },
  ss: { name: "siSwati", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  ts: { name: "Xitsonga", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  ve: { name: "Tshivenda", color: "bg-violet-100 text-violet-800 border-violet-200" },
  nr: { name: "isiNdebele", color: "bg-purple-100 text-purple-800 border-purple-200" }
};

interface DashboardProps {
  stats: DashboardStats;
  students: StudentSummary[];
  recentAbsences: AbsenceRecord[];
  onRefresh: () => void;
  onNavigateToTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ stats, students, recentAbsences, onRefresh, onNavigateToTab }) => {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const [selectedRecord, setSelectedRecord] = useState<AbsenceRecord | null>(null);

  const getRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case "Critical": return "bg-red-600 text-white font-mono uppercase tracking-wider text-[9px] font-bold border border-[#1A1A1A] px-2 py-0.5";
      case "High": return "bg-amber-500 text-slate-950 font-mono uppercase tracking-wider text-[9px] font-bold border border-[#1A1A1A] px-2 py-0.5";
      case "Medium": return "bg-yellow-200 text-slate-900 font-mono uppercase tracking-wider text-[9px] font-medium border border-[#1A1A1A] px-2 py-0.5";
      default: return "bg-[#FAF9F6] text-emerald-800 font-mono uppercase tracking-wider text-[9px] font-medium border border-emerald-300 px-2 py-0.5";
    }
  };

  const getFollowUpBadge = (status: FollowUpStatus) => {
    switch (status) {
      case "Needs Follow-Up": return "bg-red-50 text-red-800 border border-red-300 font-mono uppercase tracking-wider text-[8px] px-1.5 py-0.5 font-semibold";
      case "Monitoring": return "bg-amber-50 text-amber-800 border border-amber-300 font-mono uppercase tracking-wider text-[8px] px-1.5 py-0.5 font-semibold";
      default: return "bg-[#FAF9F6] text-slate-600 border border-[#1A1A1A]/20 font-mono uppercase tracking-wider text-[8px] px-1.5 py-0.5";
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.studentName.toLowerCase().includes(search.toLowerCase());
    const matchesGrade = gradeFilter === "all" || student.grade === gradeFilter;
    const matchesRisk = riskFilter === "all" || student.riskLevel === riskFilter;
    return matchesSearch && matchesGrade && matchesRisk;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-1 sm:p-4 text-left">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
        <div>
          <h1 className="text-3xl font-display font-semibold text-[#1A1A1A] tracking-tight">Principal & Admin Hub</h1>
          <p className="text-xs font-serif italic text-slate-500 mt-1">Autonomous attendance mapping & early intervention journal</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button 
            onClick={onRefresh}
            className="flex items-center gap-2 bg-white border border-[#1A1A1A] hover:bg-[#FAF9F6] text-[#1A1A1A] text-xs font-mono uppercase tracking-wider py-2 px-4 rounded-none font-bold transition duration-150 cursor-pointer shadow-[2px_2px_0px_0px_#1A1A1A]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Register
          </button>
        </div>
      </div>

      {/* STATS BENTO CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Total Absences</span>
            <div className="p-1 text-slate-600">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-[#1A1A1A] font-serif">{stats.totalAbsences}</div>
            <p className="text-[9px] text-slate-400 font-serif italic mt-0.5">Logged files this term</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Active Learners</span>
            <div className="p-1 text-slate-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-[#1A1A1A] font-serif">{stats.totalStudents}</div>
            <p className="text-[9px] text-slate-400 font-serif italic mt-0.5">Individual student files</p>
          </div>
        </div>

        {/* Card 3 */}
        <div 
          onClick={() => onNavigateToTab("flagged")}
          className="bg-red-50/50 p-5 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between cursor-pointer hover:bg-red-100/30 transition-all group"
        >
          <div className="flex items-center justify-between text-red-600 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 font-mono">Follow-Ups</span>
            <div className="bg-red-100 p-1 rounded-none text-red-700 border border-[#1A1A1A]/10">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-red-700 font-serif">{stats.flaggedCount}</div>
            <p className="text-[9px] text-red-500 font-serif italic mt-0.5">Threshold exceeded (4+)</p>
          </div>
        </div>

        {/* Card 4 */}
        <div 
          onClick={() => onNavigateToTab("students")}
          className="bg-amber-50/50 p-5 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between cursor-pointer hover:bg-amber-100/30 transition-all group"
        >
          <div className="flex items-center justify-between text-amber-700 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 font-mono">Monitoring</span>
            <div className="bg-amber-100 p-1 rounded-none text-amber-800 border border-[#1A1A1A]/10">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-amber-800 font-serif">{stats.monitoringCount}</div>
            <p className="text-[9px] text-amber-600 font-serif italic mt-0.5">Threshold watch (3)</p>
          </div>
        </div>

        {/* Card 5 */}
        <div 
          onClick={() => onNavigateToTab("at-risk")}
          className="bg-[#1A1A1A] text-white p-5 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)] flex flex-col justify-between cursor-pointer hover:bg-[#2A2A2A] transition-all col-span-2 lg:col-span-1"
        >
          <div className="flex items-center justify-between text-slate-300 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 font-mono">At-Risk Cases</span>
            <div className="bg-[#2A2A2A] p-1 border border-slate-700 text-amber-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-amber-400 font-serif">{stats.highRiskCount}</div>
            <p className="text-[9px] text-slate-400 font-serif italic mt-0.5">High/Critical risk scores</p>
          </div>
        </div>

      </div>

      {/* CORE VIEWPORT: RECENT LOGS & DIRECTORY SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* RECENT LOGS TIMELINE (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#1A1A1A] p-6 shadow-[4px_4px_0px_0px_#1A1A1A] text-left">
          <div className="flex items-center justify-between mb-5 border-b border-[#1A1A1A]/10 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-slate-700" />
              <h3 className="font-display font-semibold text-[#1A1A1A] text-sm sm:text-base">Recent Absence Files</h3>
            </div>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">{recentAbsences.length} Total</span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {recentAbsences.map(rec => {
              const langConfig = SouthAfricanLanguages[rec.languageCode] || { name: rec.detectedLanguage || "English", color: "bg-[#FAF9F6] text-slate-700 border-slate-300" };
              return (
                <div 
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className="p-4 rounded-none border border-[#1A1A1A]/10 hover:border-[#1A1A1A] bg-[#FAF9F6]/50 hover:bg-[#FAF9F6] transition duration-150 cursor-pointer group text-left"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#1A1A1A] group-hover:underline">{rec.studentName}</span>
                    <span className="text-[9px] text-slate-500 font-mono uppercase">
                      {new Date(rec.submittedAt).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-600 line-clamp-1 italic font-serif">
                    "{rec.parentMessage}"
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {/* Language Badge */}
                      <span className={`text-[8px] font-mono uppercase tracking-wider font-semibold py-0.5 px-2 rounded-none border ${langConfig.color}`}>
                        {langConfig.name}
                      </span>
                      {/* Reason Tag */}
                      <span className="text-[8px] font-mono uppercase tracking-wider bg-white border border-[#1A1A1A]/20 text-slate-600 py-0.5 px-2 rounded-none font-medium">
                        {rec.absenceReason}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-slate-500 group-hover:text-[#1A1A1A] transition">
                      Details <Eye className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STUDENT DIRECTORY (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#1A1A1A] p-6 shadow-[4px_4px_0px_0px_#1A1A1A] text-left">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5 border-b border-[#1A1A1A]/10 pb-4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4.5 h-4.5 text-slate-700" />
              <h3 className="font-display font-semibold text-[#1A1A1A] text-sm sm:text-base">Cumulative Student Logs</h3>
            </div>
            
            {/* Search */}
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input 
                type="text"
                placeholder="Search student ledger..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] text-xs py-2 px-3 pl-9 rounded-none focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
              />
            </div>
          </div>

          {/* Table Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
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
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-white border border-[#1A1A1A] rounded-none text-xs py-1.5 px-2.5 font-serif font-medium focus:outline-hidden focus:border-[#1A1A1A] cursor-pointer"
            >
              <option value="all">All Risk Levels</option>
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Risk</option>
              <option value="Critical">Critical Risk</option>
            </select>
          </div>

          {/* Student Grid */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1A1A1A] text-[#1A1A1A] text-[9px] uppercase font-mono tracking-widest font-bold">
                  <th className="py-3 px-2">Learner</th>
                  <th className="py-3 px-2 text-center">Grade</th>
                  <th className="py-3 px-2 text-center">Absences</th>
                  <th className="py-3 px-2">Risk Factor</th>
                  <th className="py-3 px-2">Action Status</th>
                  <th className="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400 font-serif italic text-xs">
                      No student records found matching the search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map(student => (
                    <tr 
                      key={student.studentName} 
                      className="border-b border-[#1A1A1A]/10 hover:bg-[#FAF9F6]/50 transition text-xs text-slate-700 font-sans"
                    >
                      <td className="py-3.5 px-2 font-bold text-[#1A1A1A]">{student.studentName}</td>
                      <td className="py-3.5 px-2 text-center text-slate-500 font-mono">Gr {student.grade}</td>
                      <td className="py-3.5 px-2 text-center">
                        <span className="font-mono bg-[#FAF9F6] text-[#1A1A1A] font-bold py-0.5 px-2 rounded-none border border-[#1A1A1A]">
                          {student.absenceCount}
                        </span>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className={getRiskBadge(student.riskLevel)}>
                          {student.riskLevel}
                        </span>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className={getFollowUpBadge(student.followUpStatus)}>
                          {student.followUpStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-right">
                        <button 
                          onClick={() => onNavigateToTab("students")}
                          className="p-1 hover:bg-[#1A1A1A] hover:text-white border border-[#1A1A1A] rounded-none text-slate-700 cursor-pointer transition duration-150"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* DETAIL MODAL DRAWER FOR RECORD INSPECTION */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 bg-[#1A1A1A]/80 backdrop-blur-2xs flex items-center justify-end z-50 text-left">
            
            {/* Backdrop click */}
            <div className="absolute inset-0" onClick={() => setSelectedRecord(null)} />

            {/* Content Sidebar */}
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 220 }}
              className="relative w-full max-w-lg bg-[#F9F8F5] h-full shadow-2xl flex flex-col justify-between z-10 overflow-hidden border-l border-[#1A1A1A]"
            >
              
              {/* Header */}
              <div className="p-6 border-b border-[#1A1A1A] flex items-center justify-between bg-white">
                <div>
                  <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500 font-mono">Absence Dossier File</span>
                  <h3 className="text-xl font-display font-semibold text-[#1A1A1A]">{selectedRecord.studentName}</h3>
                </div>
                <button 
                  onClick={() => setSelectedRecord(null)}
                  className="p-1.5 border border-[#1A1A1A] hover:bg-amber-100 text-[#1A1A1A] transition duration-150 cursor-pointer rounded-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable details */}
              <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                
                {/* Meta */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="bg-white p-3 rounded-none border border-[#1A1A1A] shadow-[2px_2px_0px_0px_#1A1A1A]">
                    <span className="text-slate-500 block mb-1 font-mono uppercase text-[9px] tracking-wider">Date Logged</span>
                    <span className="font-serif font-bold text-[#1A1A1A]">
                      {new Date(selectedRecord.submittedAt).toLocaleDateString('en-ZA', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-none border border-[#1A1A1A] shadow-[2px_2px_0px_0px_#1A1A1A]">
                    <span className="text-slate-500 block mb-1 font-mono uppercase text-[9px] tracking-wider">Student Profile</span>
                    <span className="font-serif font-bold text-[#1A1A1A]">Grade {selectedRecord.grade} | {selectedRecord.absenceCount} Absences</span>
                  </div>
                </div>

                {/* Parent message */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-slate-500 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-500" /> Parent Message ({selectedRecord.detectedLanguage})
                  </span>
                  <blockquote className="bg-white text-slate-800 p-4 border-l-2 border-[#1A1A1A] border-t border-b border-r border-[#1A1A1A]/10 text-xs italic font-serif leading-relaxed">
                    "{selectedRecord.parentMessage}"
                  </blockquote>
                  <div className="flex gap-2 text-[9px] font-mono text-slate-500 font-medium">
                    <span>Sender: {selectedRecord.parentName}</span>
                    <span>•</span>
                    <span>Contact: {selectedRecord.parentEmail}</span>
                  </div>
                </div>

                {/* AI formal note */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-slate-500 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-slate-500" /> AI Formal English Record
                  </span>
                  <div className="bg-slate-900 text-slate-100 p-4 border border-[#1A1A1A] rounded-none text-xs font-mono whitespace-pre-wrap leading-relaxed shadow-[2px_2px_0px_0px_#1A1A1A]">
                    {selectedRecord.formalNote}
                  </div>
                </div>

                {/* Multilingual Response */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-slate-500 flex items-center gap-1">
                    <Languages className="w-3.5 h-3.5 text-slate-500" /> Home Language Response Sent
                  </span>
                  <div className="bg-amber-50/40 border border-[#1A1A1A] rounded-none p-4 text-xs text-slate-800 font-serif leading-relaxed shadow-[2px_2px_0px_0px_rgba(26,26,26,0.1)]">
                    {selectedRecord.parentResponse}
                  </div>
                </div>

                {/* Catchup package */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-slate-500 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-slate-500" /> Return to School Catch-Up Pack
                  </span>
                  <div className="bg-white border border-[#1A1A1A] rounded-none p-4 text-xs font-mono text-slate-800 max-h-48 overflow-y-auto shadow-[2px_2px_0px_0px_rgba(26,26,26,0.1)]">
                    {selectedRecord.catchupSummary}
                  </div>
                </div>

                {/* Risk and Threshold Details */}
                <div className="space-y-2">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-slate-500 block">Risk Factors Detected</span>
                  <div className="bg-white border border-[#1A1A1A] rounded-none p-4 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-[#1A1A1A] font-serif">Risk Score: {selectedRecord.riskScore}/100</span>
                      <span className={getRiskBadge(selectedRecord.riskLevel)}>
                        {selectedRecord.riskLevel}
                      </span>
                    </div>
                    {selectedRecord.riskFactors && selectedRecord.riskFactors.length > 0 ? (
                      <ul className="text-xs text-slate-600 list-disc list-inside space-y-1 pl-1 font-serif">
                        {selectedRecord.riskFactors.map(f => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-400 italic font-serif">No acute risk factors detected.</p>
                    )}
                    <div className="border-t border-[#1A1A1A]/10 pt-2.5">
                      <p className="text-[9px] text-slate-500 uppercase font-mono font-bold">Recommended Intervention Action:</p>
                      <p className="text-xs text-slate-800 font-serif font-bold mt-0.5">{selectedRecord.recommendedAction}</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Close Button Footer */}
              <div className="p-4 border-t border-[#1A1A1A] bg-white">
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="w-full bg-[#1A1A1A] text-white hover:bg-amber-500 hover:text-slate-950 py-3 rounded-none font-mono uppercase tracking-wider text-xs font-bold transition duration-150 cursor-pointer"
                >
                  Close Dossier Record
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
