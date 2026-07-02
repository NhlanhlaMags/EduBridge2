import React, { useState } from "react";
import { api } from "../api";
import { User, UserRole } from "../types";
import { 
  ShieldAlert, 
  Key, 
  Mail, 
  Lock, 
  ChevronRight, 
  ArrowRight, 
  User as UserIcon,
  GraduationCap,
  CalendarDays,
  FileCheck2,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onEnterParentPortal: () => void;
  onEnterPitchDeck?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onEnterParentPortal, onEnterPitchDeck }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await api.login(email, password);
      onLoginSuccess(res.user);
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    const demoEmail = role === "Administrator" ? "admin@edubridge.co.za" : "teacher@edubridge.co.za";
    const demoPassword = role === "Administrator" ? "admin123" : "teacher123";
    
    try {
      setLoading(true);
      setError(null);
      const res = await api.login(demoEmail, demoPassword);
      onLoginSuccess(res.user);
    } catch (err: any) {
      setError("Failed to log in with demo account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-2 sm:p-6 text-left">
      <div className="w-full max-w-5xl bg-white border border-[#1A1A1A] shadow-[8px_8px_0px_0px_#1A1A1A] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        
        {/* LEFT COLUMN: WELCOME & PARENT PORTAL QUICK ACTION (5 COLS) */}
        <div className="md:col-span-5 bg-[#F4F3EF] border-b md:border-b-0 md:border-r border-[#1A1A1A] p-6 sm:p-8 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-[#1A1A1A] text-white px-3 py-1 text-[10px] font-mono uppercase tracking-widest font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> South African Schools
            </div>
            <h2 className="text-3xl font-display font-semibold text-[#1A1A1A] leading-tight">
              EduBridge Portal
            </h2>
            <p className="text-xs font-serif text-slate-600 leading-relaxed">
              Bridging South African school classrooms and parents through multilingual AI workflows and real-time attendance analytics.
            </p>
          </div>

          <div className="bg-white p-5 border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] space-y-4">
            <div>
              <span className="text-[9px] font-mono uppercase font-bold text-slate-500 tracking-wider">Public Access</span>
              <h4 className="text-sm font-sans font-bold text-[#1A1A1A] mt-0.5">Parent Absence Portal</h4>
              <p className="text-[11px] font-serif text-slate-500 mt-1 leading-relaxed">
                Report a learner absence in any of the 11 official South African languages. No educator login credentials required.
              </p>
            </div>
            
            <button
              onClick={onEnterParentPortal}
              className="w-full bg-[#1A1A1A] hover:bg-amber-500 hover:text-slate-950 text-white py-2.5 px-4 text-xs font-mono uppercase tracking-wider font-bold rounded-none flex items-center justify-between transition cursor-pointer"
            >
              <span>Submit Learner Absence</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {onEnterPitchDeck && (
            <div className="bg-amber-50 p-4 border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#f59e0b] space-y-2">
              <span className="text-[9px] font-mono uppercase font-bold text-amber-700 tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Project Showcase
              </span>
              <h4 className="text-xs font-sans font-bold text-slate-800">Hackathon Presentation Slide Deck</h4>
              <p className="text-[10px] font-serif text-slate-600 leading-normal">
                Explore our pitch slides detailing the problem, technical architecture, and results.
              </p>
              <button
                type="button"
                onClick={onEnterPitchDeck}
                className="w-full bg-amber-500 hover:bg-[#1A1A1A] hover:text-white text-slate-950 py-2 px-3 text-[11px] font-mono uppercase tracking-wider font-bold rounded-none flex items-center justify-between transition cursor-pointer"
              >
                <span>Launch Slide Deck</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="text-[10px] text-slate-400 font-serif italic">
            EduBridge is powered by Google Cloud & Gemini.
          </div>
        </div>

        {/* RIGHT COLUMN: EDUCATOR STAFF LOGIN (7 COLS) */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-6 bg-white">
          <div className="space-y-1">
            <span className="text-[9px] font-mono uppercase font-bold text-slate-500 tracking-wider">Authorized Personnel</span>
            <h3 className="text-2xl font-display font-semibold text-[#1A1A1A]">Staff Gate</h3>
            <p className="text-xs font-serif text-slate-500">Sign in to check attendance reports, configure guidelines, or add lesson logs.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-500 text-xs text-red-900 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
                School Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@edubridge.co.za"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#1A1A1A] text-xs py-2.5 px-3 pl-9 rounded-none focus:outline-hidden focus:bg-white"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
                Security PIN / Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#1A1A1A] text-xs py-2.5 px-3 pl-9 rounded-none focus:outline-hidden focus:bg-white"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1A1A1A] hover:bg-amber-500 hover:text-slate-950 text-white py-3 px-4 text-xs font-mono uppercase tracking-wider font-bold rounded-none flex items-center justify-center gap-2 transition cursor-pointer shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)] disabled:opacity-50"
            >
              <Key className="w-4 h-4" />
              {loading ? "Authenticating..." : "Unlock Staff Gate"}
            </button>
          </form>

          {/* Quick Demo Accout logins */}
          <div className="pt-4 border-t border-[#1A1A1A]/10 space-y-3">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider block">
              Direct Evaluation Shortcuts
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin("Administrator")}
                disabled={loading}
                className="p-3 border border-[#1A1A1A] hover:bg-amber-50 flex items-center gap-2.5 cursor-pointer text-left transition rounded-none bg-[#FAF9F6]/40"
              >
                <div className="p-1 bg-[#1A1A1A] text-white">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tight block">Principal Hub</span>
                  <span className="text-xs font-bold text-[#1A1A1A]">Administrator Login</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("Teacher")}
                disabled={loading}
                className="p-3 border border-[#1A1A1A] hover:bg-[#FAF9F6] flex items-center gap-2.5 cursor-pointer text-left transition rounded-none bg-[#FAF9F6]/40"
              >
                <div className="p-1 bg-amber-500 text-slate-950">
                  <UserIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tight block">Syllabus Portal</span>
                  <span className="text-xs font-bold text-[#1A1A1A]">Teacher Login</span>
                </div>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
