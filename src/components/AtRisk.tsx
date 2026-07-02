import React from "react";
import { StudentSummary, RiskLevel } from "../types";
import { 
  ShieldAlert, 
  TrendingUp, 
  Activity, 
  ClipboardCheck, 
  GraduationCap, 
  AlertTriangle,
  UserCheck,
  Briefcase
} from "lucide-react";

interface AtRiskProps {
  students: StudentSummary[];
}

export const AtRisk: React.FC<AtRiskProps> = ({ students }) => {
  const atRiskList = students.filter(s => s.riskLevel === "High" || s.riskLevel === "Critical");

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case "Critical": return "text-red-700 bg-red-50 border-red-500 font-mono uppercase tracking-wider text-[9px] font-bold px-2 py-0.5";
      case "High": return "text-amber-800 bg-amber-50 border-amber-500 font-mono uppercase tracking-wider text-[9px] font-bold px-2 py-0.5";
      default: return "text-yellow-800 bg-yellow-50 border-yellow-400 font-mono uppercase tracking-wider text-[9px] font-medium px-2 py-0.5";
    }
  };

  const getDepartmentProtocol = (level: RiskLevel) => {
    if (level === "Critical") {
      return {
        title: "Immediate Level 3 Intervention Protocol",
        steps: [
          "Principal / Governing body alert triggered.",
          "Home visit by a registered South African Social Worker or Teacher Advocate.",
          "Schedule immediate multidisciplinary learner support committee meeting.",
          "Coordinate with local community/clinical services if medical/socio-economic conditions exist."
        ]
      };
    }
    return {
      title: "Level 2 Supportive Intervention Protocol",
      steps: [
        "School Counselor review and formal learner interview.",
        "Parent-Teacher attendance diagnostic session.",
        "Weekly performance and attendance checklist mapping.",
        "Register learner in active homework assistance and catch-up tutorials."
      ]
    };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-1 sm:p-4 text-left">
      
      {/* HEADER */}
      <div className="flex items-center gap-3 border-b border-[#1A1A1A]/10 pb-4">
        <div className="bg-amber-100 p-2.5 rounded-none border border-[#1A1A1A] text-slate-850">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-3xl font-display font-semibold text-[#1A1A1A] tracking-tight">Academic Risk Diagnostics</h2>
          <p className="text-xs font-serif italic text-slate-500 mt-1">Learners demonstrating High or Critical risk profiles based on cognitive attendance data</p>
        </div>
      </div>

      {/* RISK PROFILES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {atRiskList.length === 0 ? (
          <div className="bg-white p-12 text-center border border-[#1A1A1A] rounded-none text-slate-400 font-serif italic text-sm lg:col-span-2 shadow-[3px_3px_0px_0px_#1A1A1A]">
            No active learner profiles currently demonstrate High or Critical attendance risk.
          </div>
        ) : (
          atRiskList.map(student => {
            const protocol = getDepartmentProtocol(student.riskLevel);
            const latestRecord = student.history[0];
            const riskFactors = latestRecord?.riskFactors || [
              "Frequency exceeding South African Department of Basic Education guidelines.",
              "Vague or repetitive justification descriptions.",
              "Attendance gap occurring immediately before/after weekends."
            ];

            return (
              <div 
                key={student.studentName}
                className="bg-white border border-[#1A1A1A] rounded-none p-6 shadow-[4px_4px_0px_0px_#1A1A1A] flex flex-col justify-between space-y-5 text-left border-t-4 border-t-[#1A1A1A]"
              >
                
                {/* Profile Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="bg-[#FAF9F6] p-2.5 rounded-none border border-[#1A1A1A] text-[#1A1A1A]">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-[#1A1A1A] text-base">{student.studentName}</h3>
                      <p className="text-xs text-slate-500 font-serif italic mt-0.5">Grade {student.grade} • Total logged absences: <strong className="font-semibold text-slate-800 font-mono">{student.absenceCount}</strong></p>
                    </div>
                  </div>

                  <span className={`rounded-none border flex-shrink-0 ${getRiskColor(student.riskLevel)}`}>
                    {student.riskLevel} ({student.riskScore}/100)
                  </span>
                </div>

                {/* Risk score bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 font-serif font-bold">
                    <span>Attendance Risk Index:</span>
                    <span className="font-mono text-[#1A1A1A]">{student.riskScore}%</span>
                  </div>
                  <div className="w-full bg-[#FAF9F6] border border-[#1A1A1A]/20 rounded-none h-2">
                    <div 
                      className={`h-full rounded-none ${student.riskLevel === 'Critical' ? 'bg-red-600' : 'bg-amber-500'}`} 
                      style={{ width: `${student.riskScore}%` }}
                    />
                  </div>
                </div>

                {/* AI Diagnosed Risk Factors */}
                <div className="space-y-2.5">
                  <h4 className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-slate-400" />
                    AI-Diagnosed Risk Signals
                  </h4>
                  <ul className="text-xs text-slate-700 space-y-2 bg-[#FAF9F6] border border-[#1A1A1A] p-4 rounded-none font-serif italic">
                    {riskFactors.map((factor, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <span>"{factor}"</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* School Intervention Protocol */}
                <div className="space-y-2.5 border-t border-[#1A1A1A]/10 pt-4">
                  <h4 className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 flex items-center gap-1.5">
                    <ClipboardCheck className="w-3.5 h-3.5 text-slate-400" />
                    Department Intervention Protocols
                  </h4>
                  <div className="bg-slate-900 text-slate-300 p-4 border border-[#1A1A1A] rounded-none space-y-2.5">
                    <p className="text-xs font-bold text-slate-100 font-mono flex items-center gap-1.5 uppercase tracking-wide">
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      {protocol.title}
                    </p>
                    <ul className="text-[11px] text-slate-300 space-y-1.5 pl-4 list-decimal list-outside leading-relaxed font-serif">
                      {protocol.steps.map((step, idx) => (
                        <li key={idx} className="italic">{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>
            );
          })
        )}

      </div>

    </div>
  );
};
