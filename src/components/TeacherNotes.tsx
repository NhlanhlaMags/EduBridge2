import React, { useState, useEffect } from "react";
import { api } from "../api";
import { ClassNote } from "../types";
import { 
  BookOpen, 
  Plus, 
  Calendar, 
  User, 
  FileText, 
  FileCheck, 
  GraduationCap, 
  Tag, 
  Clock, 
  Megaphone, 
  Clipboard,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const TeacherNotes: React.FC = () => {
  const [notes, setNotes] = useState<ClassNote[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Form states
  const [grade, setGrade] = useState<string>("10");
  const [subject, setSubject] = useState<string>("Mathematics");
  const [teacherName, setTeacherName] = useState<string>("Mr. Khumalo");
  const [content, setContent] = useState<string>("");
  const [homework, setHomework] = useState<string>("");
  const [upcomingTests, setUpcomingTests] = useState<string>("");
  const [announcements, setAnnouncements] = useState<string>("");

  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>("all");

  const loadNotes = async () => {
    try {
      setLoading(true);
      const data = await api.getClassNotes();
      setNotes(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load class notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError("Please describe the content covered today.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccess(false);

      await api.addClassNote({
        grade,
        subject,
        teacherName,
        content,
        homework,
        upcomingTests,
        announcements
      });

      setSuccess(true);
      setContent("");
      setHomework("");
      setUpcomingTests("");
      setAnnouncements("");
      
      // Reload lists
      const data = await api.getClassNotes();
      setNotes(data);

      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to submit class notes.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredNotes = notes.filter(n => 
    selectedGradeFilter === "all" || n.grade === selectedGradeFilter
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto p-1 sm:p-4 text-left">
      
      {/* LEFT FORM (5 Cols) */}
      <div className="lg:col-span-5 bg-white rounded-none shadow-[4px_4px_0px_0px_#1A1A1A] border border-[#1A1A1A] p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-emerald-50 p-2.5 rounded-none border border-[#1A1A1A] text-slate-800">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold text-[#1A1A1A]">Teacher Note Portal</h2>
            <p className="text-xs font-serif italic text-slate-500 mt-0.5">Record daily lessons & academic targets</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" /> Grade
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs font-serif font-medium focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] cursor-pointer transition"
              >
                <option value="8">Grade 8</option>
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
                <option value="12">Grade 12 (Matric)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs font-serif font-medium focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] cursor-pointer transition"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Physical Sciences">Physical Sciences</option>
                <option value="Life Sciences">Life Sciences</option>
                <option value="English Home Language">English HL</option>
                <option value="History">History</option>
                <option value="Accounting">Accounting</option>
                <option value="Geography">Geography</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> Teacher / Educator Name
            </label>
            <input
              type="text"
              required
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
              placeholder="e.g. Mr. Khumalo"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Content Concepts Covered
            </label>
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] font-serif italic transition"
              placeholder="Describe what was taught (e.g., Quadratic formula factoring)..."
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <Clipboard className="w-3.5 h-3.5" /> Homework Assigned
            </label>
            <input
              type="text"
              value={homework}
              onChange={(e) => setHomework(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
              placeholder="e.g. Exercise 14.2 Questions 1-5"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <FileCheck className="w-3.5 h-3.5" /> Upcoming Tests / Evaluations
            </label>
            <input
              type="text"
              value={upcomingTests}
              onChange={(e) => setUpcomingTests(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
              placeholder="e.g. Test on Quadratic Equations next Tuesday"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <Megaphone className="w-3.5 h-3.5" /> Announcements / Extra Notes
            </label>
            <input
              type="text"
              value={announcements}
              onChange={(e) => setAnnouncements(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-2.5 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
              placeholder="e.g. Bring calculator to computer lab tomorrow"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-800 p-3 rounded-none border border-red-300 text-xs font-serif italic">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-800 p-3 rounded-none border border-emerald-300 text-xs flex items-center gap-2 font-serif italic">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
              <span>Syllabus note logged successfully!</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#1A1A1A] hover:bg-amber-500 hover:text-slate-950 text-white font-mono text-xs uppercase tracking-widest font-bold py-3.5 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)] cursor-pointer transition duration-150 flex items-center justify-center gap-2"
          >
            {submitting ? "Saving..." : <><Plus className="w-4 h-4" /> Log Daily Class Note</>}
          </button>
        </form>
      </div>

      {/* RIGHT LOGS DISPLAY (7 Cols) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* FILTERS */}
        <div className="bg-white p-4 rounded-none border border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">Filter syllabus logs:</span>
          <select
            value={selectedGradeFilter}
            onChange={(e) => setSelectedGradeFilter(e.target.value)}
            className="bg-white border border-[#1A1A1A] rounded-none text-xs py-1.5 px-3 font-serif font-medium focus:outline-hidden focus:border-[#1A1A1A] cursor-pointer"
          >
            <option value="all">All Grades</option>
            <option value="8">Grade 8</option>
            <option value="9">Grade 9</option>
            <option value="10">Grade 10</option>
            <option value="11">Grade 11</option>
            <option value="12">Grade 12</option>
          </select>
        </div>

        {/* LIST */}
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1 text-left">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs font-mono">
              Loading syllabus logs from system...
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-none border border-[#1A1A1A] text-slate-400 text-xs font-serif italic">
              No daily class logs recorded for this grade yet.
            </div>
          ) : (
            filteredNotes.map(note => (
              <div 
                key={note.id}
                className="bg-white border border-[#1A1A1A] rounded-none shadow-[3px_3px_0px_0px_#1A1A1A] p-5 hover:bg-[#FAF9F6]/40 transition duration-150 space-y-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
                  <div>
                    <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-emerald-800 bg-emerald-50 border border-emerald-300 py-0.5 px-2 rounded-none">
                      {note.subject}
                    </span>
                    <h3 className="text-sm font-display font-bold text-[#1A1A1A] mt-1.5">Grade {note.grade}</h3>
                  </div>
                  <div className="text-right text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1 justify-end font-bold text-slate-700">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {new Date(note.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}
                    </span>
                    <span className="block mt-0.5 font-medium text-slate-500 font-serif italic">by {note.teacherName}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="text-xs text-slate-700 leading-relaxed font-serif whitespace-pre-wrap">
                  <span className="font-mono font-bold block text-slate-400 uppercase tracking-widest text-[8px] mb-1">Concepts Covered:</span>
                  <p className="italic text-slate-800">"{note.content}"</p>
                </div>

                {/* Grid for Homework / tests */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] pt-1 text-left">
                  
                  {/* Homework */}
                  <div className="bg-[#FAF9F6] p-2.5 rounded-none border border-[#1A1A1A]">
                    <span className="font-mono font-bold text-slate-500 uppercase tracking-wider text-[8px] block">Homework Assigned:</span>
                    <span className="text-slate-800 font-serif italic block mt-0.5">{note.homework || "None"}</span>
                  </div>

                  {/* Test */}
                  <div className="bg-[#FAF9F6] p-2.5 rounded-none border border-[#1A1A1A]">
                    <span className="font-mono font-bold text-slate-500 uppercase tracking-wider text-[8px] block">Tests / Evaluations:</span>
                    <span className="text-amber-850 font-bold block mt-0.5">{note.upcomingTests || "None"}</span>
                  </div>

                  {/* Announcements */}
                  <div className="bg-[#FAF9F6] p-2.5 rounded-none border border-[#1A1A1A]">
                    <span className="font-mono font-bold text-slate-500 uppercase tracking-wider text-[8px] block">Notice:</span>
                    <span className="text-blue-800 font-serif italic block mt-0.5">{note.announcements || "None"}</span>
                  </div>

                </div>

              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
};
