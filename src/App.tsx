import React, { useState, useEffect } from "react";
import { api } from "./api";
import { DashboardStats, StudentSummary, AbsenceRecord, User } from "./types";
import { Dashboard } from "./components/Dashboard";
import { SubmitAbsence } from "./components/SubmitAbsence";
import { Students } from "./components/Students";
import { FlaggedStudents } from "./components/FlaggedStudents";
import { AtRisk } from "./components/AtRisk";
import { TeacherNotes } from "./components/TeacherNotes";
import { SchoolSettings } from "./components/SchoolSettings";
import { Login } from "./components/Login";
import { PresentationDeck } from "./components/PresentationDeck";
import { 
  Home, 
  Send, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  BookOpen, 
  Sparkles,
  Menu,
  X,
  FileText,
  Sliders,
  LogOut,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Session / Authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const token = api.getToken();
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        return { id: decoded.id, name: decoded.name, email: decoded.email, role: decoded.role };
      } catch (e) {
        api.logout();
        return null;
      }
    }
    return null;
  });

  const [isParentPortal, setIsParentPortal] = useState<boolean>(false);
  const [isPitchDeck, setIsPitchDeck] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  
  // Loaded system states
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [recentAbsences, setRecentAbsences] = useState<AbsenceRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAllData = async () => {
    // Only load admin data if logged in as administrator
    if (!currentUser || currentUser.role !== "Administrator") {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const [fetchedStats, fetchedStudents, fetchedAbsences] = await Promise.all([
        api.getStats(),
        api.getStudentSummaries(),
        api.getAllAbsences()
      ]);

      setStats(fetchedStats);
      setStudents(fetchedStudents);
      setRecentAbsences(fetchedAbsences);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Access denied") || err.message?.includes("token")) {
        handleLogout();
      } else {
        setError("Failed to fetch full application datasets. Ensure server.ts is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "Administrator") {
        loadAllData();
        setActiveTab("dashboard");
      } else if (currentUser.role === "Teacher") {
        setActiveTab("teacher");
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const handleNavigateToTab = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    setIsParentPortal(false);
    setActiveTab("dashboard");
  };

  // Nav configuration based on active roles
  const navItems = currentUser?.role === "Administrator" 
    ? [
        { id: "dashboard", label: "Admin Hub", icon: Home, badge: null },
        { id: "deck", label: "Pitch Presentation", icon: Sparkles, badge: "New" },
        { id: "submit", label: "Parent Portal (AI)", icon: Send, badge: "Live AI" },
        { id: "students", label: "Learner Directory", icon: Users, badge: students.length || null },
        { id: "flagged", label: "Needs Follow-Up", icon: AlertTriangle, badge: stats?.flaggedCount || null, badgeColor: "bg-red-500 text-white" },
        { id: "at-risk", label: "Welfare Diagnostics", icon: TrendingUp, badge: stats?.highRiskCount || null, badgeColor: "bg-amber-500 text-white" },
        { id: "teacher", label: "Teacher Syllabus Logs", icon: BookOpen, badge: null },
        { id: "settings", label: "School Settings", icon: Sliders, badge: null }
      ]
    : currentUser?.role === "Teacher"
    ? [
        { id: "teacher", label: "Teacher Syllabus Logs", icon: BookOpen, badge: null },
        { id: "deck", label: "Pitch Presentation", icon: Sparkles, badge: "New" }
      ]
    : [];

  // Standalone Pitch Presentation view
  if (isPitchDeck) {
    return (
      <div className="min-h-screen bg-[#F9F8F5] flex flex-col font-sans antialiased text-[#1A1A1A]">
        {/* Simplified Header */}
        <header className="bg-[#1A1A1A] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-40 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-500 p-1.5 rounded-sm text-slate-950 font-display font-bold text-xs">
              EB
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight block">EduBridge Showcase</span>
              <span className="text-[9px] text-slate-400 block font-mono uppercase tracking-widest leading-none mt-0.5">South African National Schools</span>
            </div>
          </div>
          <button
            onClick={() => {
              setIsPitchDeck(false);
            }}
            className="flex items-center gap-1.5 border border-slate-600 hover:bg-slate-800 text-slate-200 text-xs font-mono py-2 px-4 rounded-none font-bold transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit Presentation
          </button>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full">
          <PresentationDeck />
        </main>
      </div>
    );
  }

  // 1. PUBLIC PARENT PORTAL VIEW (Standalone form with header and returning button)
  if (isParentPortal) {
    return (
      <div className="min-h-screen bg-[#F9F8F5] flex flex-col font-sans antialiased text-[#1A1A1A]">
        {/* Simplified Header */}
        <header className="bg-[#1A1A1A] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-40 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-500 p-1.5 rounded-sm text-slate-950 font-display font-bold text-xs">
              EB
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight block">EduBridge Parent Portal</span>
              <span className="text-[9px] text-slate-400 block font-mono uppercase tracking-widest leading-none mt-0.5">South African National Schools</span>
            </div>
          </div>
          <button
            onClick={() => {
              setIsParentPortal(false);
              setActiveTab("dashboard");
            }}
            className="flex items-center gap-1.5 border border-slate-600 hover:bg-slate-800 text-slate-200 text-xs font-mono py-2 px-4 rounded-none font-bold transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Educator Gate
          </button>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full">
          <SubmitAbsence onSuccess={() => {}} />
        </main>
      </div>
    );
  }

  // 2. UNAUTHENTICATED ACCESS (Staff gate is locked, parent has a choice)
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F9F8F5]">
        <Login 
          onLoginSuccess={(user) => {
            setCurrentUser(user);
          }} 
          onEnterParentPortal={() => {
            setIsParentPortal(true);
          }}
          onEnterPitchDeck={() => {
            setIsPitchDeck(true);
          }}
        />
      </div>
    );
  }

  // 3. SECURE AUTHENTICATED ACCESS LAYOUT (Admins or Teachers)
  return (
    <div className="min-h-screen bg-[#F9F8F5] flex flex-col md:flex-row font-sans antialiased text-[#1A1A1A]">
      
      {/* MOBILE HEADER */}
      <header className="md:hidden bg-[#1A1A1A] text-white px-5 py-4 flex items-center justify-between border-b border-[#2A2A2A] sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="bg-amber-500 p-1 rounded-sm text-slate-950 font-bold text-xs font-mono">EB</div>
          <span className="font-display font-bold text-base tracking-tight">EduBridge</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 hover:bg-[#2A2A2A] rounded-md text-slate-400 hover:text-white transition cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* MOBILE SLIDE-OUT DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-[#1A1A1A] border-b border-[#2A2A2A] absolute top-[57px] left-0 w-full z-30 p-4 space-y-2 shadow-xl"
          >
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigateToTab(item.id)}
                  className={`w-full py-3 px-4 rounded-md text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition ${
                    isActive 
                      ? "bg-amber-500 text-slate-950 shadow-md" 
                      : "text-slate-400 hover:bg-[#2A2A2A] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span className="font-display">{item.label}</span>
                  </div>
                  {item.badge !== null && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || "bg-[#2A2A2A] text-slate-300"}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full py-3 px-4 rounded-md text-left text-xs font-semibold flex items-center gap-3 cursor-pointer text-red-400 hover:bg-[#2A2A2A] transition"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-display">Logout</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex md:w-64 bg-[#1A1A1A] text-slate-200 border-r border-[#2A2A2A] flex-col justify-between p-6 sticky top-0 h-screen select-none shrink-0">
        <div className="space-y-8">
          
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-amber-500 to-amber-400 p-2 rounded-sm text-slate-950 font-display font-extrabold text-sm shadow-md">
              EB
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-white leading-none tracking-tight">EduBridge</h1>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-mono">SA Attendance AI</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5 text-left">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigateToTab(item.id)}
                  className={`w-full py-3 px-4 rounded-md text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition duration-150 ${
                    isActive 
                      ? "bg-amber-500 text-slate-950 shadow-md" 
                      : "text-slate-400 hover:bg-[#2A2A2A] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4.5 h-4.5 shrink-0" />
                    <span className="font-display text-[13px] tracking-tight">{item.label}</span>
                  </div>
                  {item.badge !== null && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-sm font-bold leading-none font-mono ${isActive ? "bg-slate-950 text-amber-400" : item.badgeColor || "bg-[#2A2A2A] text-slate-300"}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

        </div>

        {/* Secure User details and Sign Out at the bottom */}
        <div className="border-t border-[#2A2A2A] pt-4 space-y-4 text-left">
          <div className="p-3 bg-[#2A2A2A] border border-[#3A3A3A] flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-amber-500 text-slate-950 font-mono font-bold text-[10px] flex items-center justify-center rounded-sm">
                {currentUser.role === "Administrator" ? "A" : "T"}
              </div>
              <div className="truncate">
                <span className="text-xs font-bold text-white block truncate leading-tight">{currentUser.name}</span>
                <span className="text-[10px] text-slate-400 block font-mono uppercase tracking-tight">{currentUser.role}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full bg-[#1A1A1A] hover:bg-red-700 hover:text-white border border-[#3A3A3A] text-slate-300 text-[10px] font-mono py-1 rounded-sm text-center uppercase tracking-wider font-bold transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
            <div className="flex gap-0.5">
              <span className="w-1.5 h-3.5 bg-red-600 rounded-2xs" />
              <span className="w-1.5 h-3.5 bg-emerald-600 rounded-2xs" />
              <span className="w-1.5 h-3.5 bg-blue-600 rounded-2xs" />
            </div>
            <span className="font-mono uppercase tracking-wider text-[9px]">South Africa Education</span>
          </div>
        </div>

      </aside>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-full overflow-x-hidden flex flex-col justify-start">
        
        {loading && currentUser.role === "Administrator" ? (
          <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-4">
            <svg className="animate-spin h-10 w-10 text-slate-800" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-xs font-mono text-slate-400">Loading school registers...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-none border border-[#1A1A1A] max-w-lg mx-auto my-12 text-center space-y-4 shadow-[4px_4px_0px_0px_rgba(26,26,26,0.3)]">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-red-900">Connection Interrupted</p>
            <p className="text-sm font-serif">{error}</p>
            <button 
              onClick={loadAllData}
              className="bg-[#1A1A1A] text-white text-xs font-mono uppercase tracking-wider py-2.5 px-4 rounded-none font-bold cursor-pointer hover:bg-amber-500 hover:text-[#1A1A1A] transition"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="w-full flex-1"
            >
              {activeTab === "dashboard" && stats && (
                <Dashboard 
                  stats={stats} 
                  students={students} 
                  recentAbsences={recentAbsences} 
                  onRefresh={loadAllData}
                  onNavigateToTab={handleNavigateToTab}
                />
              )}
              {activeTab === "deck" && (
                <PresentationDeck />
              )}
              {activeTab === "submit" && (
                <SubmitAbsence onSuccess={loadAllData} />
              )}
              {activeTab === "students" && (
                <Students students={students} />
              )}
              {activeTab === "flagged" && (
                <FlaggedStudents students={students} />
              )}
              {activeTab === "at-risk" && (
                <AtRisk students={students} />
              )}
              {activeTab === "teacher" && (
                <TeacherNotes />
              )}
              {activeTab === "settings" && (
                <SchoolSettings onSettingsChanged={loadAllData} />
              )}
            </motion.div>
          </AnimatePresence>
        )}

      </main>

    </div>
  );
}
