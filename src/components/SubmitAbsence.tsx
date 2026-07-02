import React, { useState, useRef, useEffect } from "react";
import { api } from "../api";
import { languages } from "../languages";
import { AbsenceRecord, AgentStep } from "../types";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ChevronRight, 
  Send, 
  HelpCircle, 
  User, 
  Mail, 
  GraduationCap, 
  Calendar, 
  Sparkles, 
  ArrowRight, 
  Languages,
  BookOpen,
  CalendarCheck,
  AlertOctagon,
  FileText,
  MessageSquare,
  Mic,
  Square,
  Volume2,
  Trash2,
  UploadCloud,
  FileAudio
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const SouthAfricanLanguages = [
  { code: "en", name: "English", native: "English" },
  { code: "zu", name: "isiZulu", native: "isiZulu" },
  { code: "xh", name: "isiXhosa", native: "isiXhosa" },
  { code: "af", name: "Afrikaans", native: "Afrikaans" },
  { code: "st", name: "Sesotho", native: "Sesotho" },
  { code: "tn", name: "Setswana", native: "Setswana" },
  { code: "nso", name: "Sepedi", native: "Sepedi" },
  { code: "ss", name: "siSwati", native: "siSwati" },
  { code: "ts", name: "Xitsonga", native: "Xitsonga" },
  { code: "ve", name: "Tshivenḓa", native: "Tshivenḓa" },
  { code: "nr", name: "isiNdebele", native: "isiNdebele" },
];

const QuickTemplates: { [key: string]: { label: string; text: string }[] } = {
  en: [
    { label: "Stomach Flu", text: "Thabo has a very bad stomach flu and high fever. He will not make it to school today." },
    { label: "Dental Appointment", text: "Thabo needs to see the dentist this morning for an emergency root canal. He will miss class." },
    { label: "Family Emergency", text: "Thabo is unable to attend class today due to an urgent family matter. We apologize for the short notice." }
  ],
  zu: [
    { label: "Umkhuhlane", text: "Thabo unomkhuhlane omubi kakhulu nesisu esibuhlungu. Ngeke akwazi ukuza esikoleni namhlanje." },
    { label: "Udokotela Wamazinyo", text: "Thabo kumele abonane nodokotela wamazinyo namhlanje ekuseni ngesimo esiphuthumayo." },
    { label: "Isimo Somndeni", text: "Thabo ngeke abekhona ngenxa yezinkinga zomndeni eziphuthumayo. Siyaxolisa kakhulu." }
  ],
  xh: [
    { label: "Ifiva", text: "Thabo unefiva ephezulu kakhulu nentloko ebuhlungu. Akazukwazi ukuza esikoleni namhlanje." },
    { label: "Udokotela Wamazinyo", text: "Thabo unedinga likagqirha wamazinyo namhlanje kusasa ngenxa yezinyo elibuhlungu." },
    { label: "Isimo Sosapho", text: "Thabo akakwazi ukubakhona esikoleni namhlanje ngenxa yemicimbi yosapho engxamisekileyo." }
  ],
  af: [
    { label: "Griep & Koors", text: "Thabo het 'n baie slegte maaggriep en hoë koors. Hy sal vandag nie skool kan bywoon nie." },
    { label: "Tandarts", text: "Thabo het 'n dringende tandartsafspraak vanoggend vroeg vir 'n seer tand." },
    { label: "Familie noodgeval", text: "Thabo kan nie vandag skool toe kom nie weens 'n onverwagte familie noodgeval." }
  ],
  st: [
    { label: "Feberu", text: "Thabo o na le feberu e phahameng haholo le bohloko ba mpa. O ke ke a tla sekolong kajeno." },
    { label: "Ngaka ya Meno", text: "Thabo o lokela ho bona ngaka ya meno kajeno hoseng ka baka la bohloko bo matla ba leino." },
    { label: "Boemo ba Lapa", text: "Thabo o ke ke a ba teng kajeno ka baka la mathata a potlakileng a lapa." }
  ],
  tn: [
    { label: "Letshoroma", text: "Thabo o na le letshoroma le le kwa godimo le botlhoko jwa mpa. O ka se tle sekolong gompieno." },
    { label: "Meno", text: "Thabo o tlhoka go bona ngaka ya meno gompieno mo mosong ka gonne leino le a mo tshwenya." },
    { label: "Semo sa Lapa", text: "Thabo o ka se kgone go tla gompieno ka ntlha ya mathata a lelapa a a potlakileng." }
  ],
  nso: [
    { label: "Letshoroma", text: "Thabo o na le letshoroma la godimo le go thunya ga mpa. A ka se tle sekolong kajeno." },
    { label: "Meno", text: "Thabo o na le kopano le ngaka ya meno mosong wo ka baka la leino le le bohloko." },
    { label: "Mabaka a Lapa", text: "Thabo a ka se kgone go tla sekolong kajeno ka baka la mabaka a lapa a a potlakilego." }
  ],
};

interface SubmitAbsenceProps {
  onSuccess: () => void;
}

export const SubmitAbsence: React.FC<SubmitAbsenceProps> = ({ onSuccess }) => {
  const [lang, setLang] = useState<string>("en");
  const [studentName, setStudentName] = useState<string>("Thabo Mokwena");
  const [grade, setGrade] = useState<string>("10");
  const [parentName, setParentName] = useState<string>("Lerato Mokwena");
  const [parentEmail, setParentEmail] = useState<string>("lerato.mokwena@mail.co.za");
  const [parentMessage, setParentMessage] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(-1);
  const [executionSteps, setExecutionSteps] = useState<AgentStep[]>([]);
  const [result, setResult] = useState<AbsenceRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Voice note / audio understand states
  const [inputMethod, setInputMethod] = useState<"write" | "voice">("write");
  const [recording, setRecording] = useState<boolean>(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordTimer, setRecordTimer] = useState<number>(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [audioFileBase64, setAudioFileBase64] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string | null>(null);
  const [analyzingAudio, setAnalyzingAudio] = useState<boolean>(false);
  const [audioAnalysisResult, setAudioAnalysisResult] = useState<{ transcription: string; translation: string; explanation: string; detectedLanguage: string; languageCode: string } | null>(null);
  const [audioAnalysisError, setAudioAnalysisError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const startRecording = async () => {
    try {
      setAudioAnalysisError(null);
      setAudioAnalysisResult(null);
      setUploadedFile(null);
      setAudioUrl(null);
      setAudioBlob(null);
      setAudioFileBase64(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setAudioMimeType(recorder.mimeType || "audio/webm");
        
        const base64 = await blobToBase64(blob);
        setAudioFileBase64(base64);
        
        stream.getTracks().forEach(track => track.stop());
      };
      
      recorder.start();
      setRecording(true);
      setRecordTimer(0);
      
      timerIntervalRef.current = setInterval(() => {
        setRecordTimer(prev => prev + 1);
      }, 1000);
      
    } catch (err: any) {
      console.error("Failed to access microphone:", err);
      setAudioAnalysisError("Microphone access denied. Please upload an audio file or write your message instead.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("audio/")) {
      setAudioAnalysisError("Please upload a valid audio file (wav, mp3, ogg, m4a, webm).");
      return;
    }
    
    setUploadedFile(file);
    setAudioBlob(null);
    setAudioUrl(URL.createObjectURL(file));
    setAudioMimeType(file.type);
    
    const base64 = await blobToBase64(file);
    setAudioFileBase64(base64);
    setAudioAnalysisError(null);
    setAudioAnalysisResult(null);
  };

  const handleAnalyzeAudio = async () => {
    if (!audioFileBase64 || !audioMimeType) {
      setAudioAnalysisError("Please record a message or upload an audio file first.");
      return;
    }
    
    setAnalyzingAudio(true);
    setAudioAnalysisError(null);
    setAudioAnalysisResult(null);
    
    try {
      const res = await api.understandAudio(audioFileBase64, audioMimeType);
      setAudioAnalysisResult(res);
    } catch (err: any) {
      console.error(err);
      setAudioAnalysisError(err.message || "An error occurred while analyzing the audio.");
    } finally {
      setAnalyzingAudio(false);
    }
  };

  const handleApplyAudioAnalysis = () => {
    if (!audioAnalysisResult) return;
    
    if (audioAnalysisResult.languageCode) {
      setLang(audioAnalysisResult.languageCode);
    }
    setParentMessage(audioAnalysisResult.translation);
    setInputMethod("write");
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Simulated visual execution steps before the real API returns
  const mockLoadingSteps = [
    { name: "generate_formal_note", title: "Convert Parent Message to Formal Note", status: "running", input: {}, output: {}, description: "Converting raw parent notification into standard English note..." },
    { name: "check_absence_threshold", title: "Check Absence Threshold", status: "clock", input: {}, output: {}, description: "Evaluating learner attendance history against threshold limits..." },
    { name: "generate_follow_up_actions", title: "Generate Parent Follow-Up Action Plan", status: "clock", input: {}, output: {}, description: "Creating customized concern warnings and interview schedules..." },
    { name: "generate_multilingual_response", title: "Produce Multilingual Response", status: "clock", input: {}, output: {}, description: "Translating response and support notices into selected language..." },
    { name: "generate_catchup_summary", title: "Compile Catchup Summary Package", status: "clock", input: {}, output: {}, description: "Scanning teacher databases to package homework and lesson details..." },
    { name: "assess_attendance_risk", title: "Execute Multi-Factor Risk Assessment", status: "clock", input: {}, output: {}, description: "Analyzing frequency, consecutive gaps, and reason categories..." },
    { name: "send_email_notification", title: "Dispatch SendGrid Email Notification", status: "clock", input: {}, output: {}, description: "Sending official email copy to parent with translated response & catchup pack..." }
  ];

  const handleTemplateClick = (text: string) => {
    // Replace Thabo with whatever studentName is
    const customizedText = text.replace(/Thabo/g, studentName);
    setParentMessage(customizedText);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentMessage.trim()) {
      setError("Please enter an absence reason or select a quick template.");
      return;
    }

    setError(null);
    setResult(null);
    setLoading(true);
    setActiveStepIdx(0);
    
    // Set initial loading trace
    setExecutionSteps(mockLoadingSteps.map(s => s as AgentStep));

    // Slow down step transition visually for presentation/demo impact
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    try {
      // Start the real API call in parallel
      const submitPromise = api.submitAbsence({
        studentName,
        grade,
        parentMessage,
        parentName,
        parentEmail,
        languageCode: lang
      });

      // Animate steps 1 to 3
      for (let i = 0; i < 3; i++) {
        setActiveStepIdx(i);
        setExecutionSteps(prev => prev.map((s, idx) => {
          if (idx < i) return { ...s, status: "completed" };
          if (idx === i) return { ...s, status: "running" };
          return s;
        }));
        await delay(1200);
      }

      // Await real backend response
      const response = await submitPromise;

      // Animate final steps incorporating actual backend results
      for (let i = 3; i < 7; i++) {
        setActiveStepIdx(i);
        setExecutionSteps(prev => prev.map((s, idx) => {
          if (idx < i) return { ...s, status: "completed" };
          if (idx === i) return { ...s, status: "running" };
          return s;
        }));
        await delay(1000);
      }

      // Finalize all steps to completed
      setExecutionSteps(response.agentSteps);
      setResult(response);
      setLoading(false);
      onSuccess(); // refresh dashboard stats
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Please check your network connection.");
      setLoading(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case "Critical": return "bg-red-600 text-white font-mono uppercase tracking-wider text-[9px] font-bold border border-[#1A1A1A] px-2 py-0.5";
      case "High": return "bg-amber-500 text-slate-950 font-mono uppercase tracking-wider text-[9px] font-bold border border-[#1A1A1A] px-2 py-0.5";
      case "Medium": return "bg-yellow-200 text-slate-900 font-mono uppercase tracking-wider text-[9px] font-medium border border-[#1A1A1A] px-2 py-0.5";
      default: return "bg-[#FAF9F6] text-emerald-800 font-mono uppercase tracking-wider text-[9px] font-medium border border-emerald-300 px-2 py-0.5";
    }
  };

  const getRiskBorder = (level: string) => {
    switch (level) {
      case "Critical": return "border-[#1A1A1A] bg-red-50/50";
      case "High": return "border-[#1A1A1A] bg-amber-50/50";
      case "Medium": return "border-[#1A1A1A] bg-yellow-50/30";
      default: return "border-[#1A1A1A] bg-emerald-50/20";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto p-1 sm:p-4 text-left">
      
      {/* LEFT: FORM AND SELECTION (7 Cols) */}
      <div className="lg:col-span-7 bg-white rounded-none shadow-[4px_4px_0px_0px_#1A1A1A] border border-[#1A1A1A] p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-amber-100 p-2.5 rounded-none border border-[#1A1A1A] text-slate-800">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold text-[#1A1A1A]">Submit Learner Absence</h2>
            <p className="text-xs font-serif italic text-slate-500 mt-0.5">Autonomous processing in 11 official South African languages</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Quick Language Selector */}
          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-slate-400" />
              1. Parent's Home Language
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {SouthAfricanLanguages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setLang(l.code);
                    // Clear message box to avoid cross-language confusion
                    setParentMessage("");
                  }}
                  className={`py-2 px-1 text-center rounded-none text-[11px] transition duration-150 cursor-pointer flex flex-col justify-center items-center gap-0.5 border ${
                    lang === l.code
                      ? "bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-xs"
                      : "bg-[#FAF9F6] text-slate-700 border-[#1A1A1A]/20 hover:bg-white hover:border-[#1A1A1A]"
                  }`}
                >
                  <span className="font-bold">{l.native}</span>
                  <span className="text-[9px] opacity-65 font-mono">({l.name})</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#1A1A1A]/10 my-4" />

          {/* Student & Parent Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Learner Full Name
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-3 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
                placeholder="e.g. Thabo Mokwena"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" /> Grade / Standard
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-3 text-xs font-serif focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] cursor-pointer transition"
              >
                <option value="8">Grade 8 (Standard 6)</option>
                <option value="9">Grade 9 (Standard 7)</option>
                <option value="10">Grade 10 (Standard 8)</option>
                <option value="11">Grade 11 (Standard 9)</option>
                <option value="12">Grade 12 (Matric)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Parent / Guardian Name
              </label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-3 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
                placeholder="e.g. Lerato Mokwena"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> Parent Contact Email
              </label>
              <input
                type="email"
                required
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-3 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition"
                placeholder="parent@co.za"
              />
            </div>
          </div>

          <div className="border-t border-[#1A1A1A]/10 my-4" />

          {/* Primary Input Method Tabs */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              type="button"
              onClick={() => setInputMethod("write")}
              className={`py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border border-[#1A1A1A] transition flex items-center justify-center gap-2 cursor-pointer ${
                inputMethod === "write"
                  ? "bg-[#1A1A1A] text-white shadow-[2px_2px_0px_0px_#f59e0b]"
                  : "bg-white text-slate-700 hover:bg-slate-50 shadow-[2px_2px_0px_0px_rgba(26,26,26,0.15)]"
              }`}
            >
              <FileText className="w-4 h-4" /> Write Message
            </button>
            <button
              type="button"
              onClick={() => setInputMethod("voice")}
              className={`py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border border-[#1A1A1A] transition flex items-center justify-center gap-2 cursor-pointer ${
                inputMethod === "voice"
                  ? "bg-[#1A1A1A] text-white shadow-[2px_2px_0px_0px_#f59e0b]"
                  : "bg-white text-slate-700 hover:bg-slate-50 shadow-[2px_2px_0px_0px_rgba(26,26,26,0.15)]"
              }`}
            >
              <Mic className="w-4 h-4 text-rose-500" /> AI Voice Note
            </button>
          </div>

          {inputMethod === "write" ? (
            <div className="space-y-4">
              {/* Quick-Fill Templates Indicator */}
              {QuickTemplates[lang] && (
                <div>
                  <span className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Quick-Fill Examples ({languages[lang]?.name})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {QuickTemplates[lang].map((tpl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleTemplateClick(tpl.text)}
                        className="text-xs bg-amber-50 hover:bg-amber-100 text-amber-900 border border-[#1A1A1A] py-1.5 px-3 rounded-none transition font-medium cursor-pointer shadow-[1px_1px_0px_0px_#1A1A1A]"
                      >
                        + {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Box */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Informal Absence Message (In parent's native home language)
                </label>
                <textarea
                  required
                  rows={4}
                  value={parentMessage}
                  onChange={(e) => setParentMessage(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#1A1A1A] rounded-none px-4 py-3 text-xs focus:outline-hidden focus:bg-white focus:border-[#1A1A1A] transition font-serif italic"
                  placeholder={`Write the raw, informal absence explanation in ${languages[lang]?.name || 'English'}...`}
                />
              </div>
            </div>
          ) : (
            <div className="bg-[#FAF9F6] border border-[#1A1A1A] p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                  <Mic className="w-4 h-4 text-rose-500 animate-pulse" /> Voice Note Input Hub
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Gemini Multimodal Understanding</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Micro-recording panel */}
                <div className="border border-[#1A1A1A]/10 p-3 bg-white space-y-3">
                  <span className="block text-[11px] font-mono font-bold uppercase text-slate-500">Option 1: Live Microphone</span>
                  <div className="flex items-center gap-3">
                    {!recording ? (
                      <button
                        type="button"
                        onClick={startRecording}
                        className="h-10 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Record Mic
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white border border-[#1A1A1A] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" /> {formatTime(recordTimer)} Stop
                      </button>
                    )}

                    {recording && (
                      <div className="flex gap-1 items-center h-4">
                        <span className="w-1 h-3 bg-rose-500 animate-[bounce_0.6s_infinite_100ms]" />
                        <span className="w-1 h-4 bg-rose-500 animate-[bounce_0.6s_infinite_200ms]" />
                        <span className="w-1 h-2 bg-rose-500 animate-[bounce_0.6s_infinite_300ms]" />
                        <span className="w-1 h-3 bg-rose-500 animate-[bounce_0.6s_infinite_400ms]" />
                      </div>
                    )}
                  </div>
                </div>

                {/* File Upload panel */}
                <div className="border border-[#1A1A1A]/10 p-3 bg-white space-y-3 relative">
                  <span className="block text-[11px] font-mono font-bold uppercase text-slate-500">Option 2: Audio File Upload</span>
                  <label className="h-10 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer">
                    <UploadCloud className="w-4 h-4" /> Choose File
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Uploaded / Recorded file stats */}
              {(audioUrl || uploadedFile) && (
                <div className="bg-slate-50 border border-[#1A1A1A]/10 p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileAudio className="w-5 h-5 text-indigo-500" />
                    <div>
                      <span className="block text-[11px] font-mono font-bold text-slate-700">
                        {uploadedFile ? uploadedFile.name : "Recorded Voice Note.webm"}
                      </span>
                      <span className="block text-[9px] font-mono text-slate-400">
                        {uploadedFile ? `${(uploadedFile.size / 1024).toFixed(1)} KB` : "Microphone Capture"}
                      </span>
                    </div>
                  </div>
                  {audioUrl && (
                    <audio src={audioUrl} controls className="h-8 max-w-full" />
                  )}
                </div>
              )}

              {/* Audio Action Trigger */}
              {(audioFileBase64) && (
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={analyzingAudio}
                    onClick={handleAnalyzeAudio}
                    className={`px-5 py-3 border border-[#1A1A1A] text-xs font-mono uppercase font-bold tracking-widest transition duration-150 flex items-center gap-2 cursor-pointer ${
                      analyzingAudio
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "bg-[#1A1A1A] text-white hover:bg-amber-500 hover:text-slate-950 shadow-[2px_2px_0px_0px_rgba(26,26,26,0.25)]"
                    }`}
                  >
                    {analyzingAudio ? (
                      <>
                        <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing Audio...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" /> Analyze Spoken Message
                      </>
                    )}
                  </button>
                </div>
              )}

              {audioAnalysisError && (
                <div className="bg-red-50 border border-red-300 text-red-800 text-xs p-3">
                  {audioAnalysisError}
                </div>
              )}

              {/* Analysis Result Draw */}
              {audioAnalysisResult && (
                <div className="bg-white border-2 border-[#1A1A1A] p-4 space-y-3 shadow-[3px_3px_0px_0px_#1A1A1A]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500 animate-bounce" /> Gemini Speech Insights
                    </span>
                    <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold text-[9px] px-2 py-0.5 uppercase">
                      Detected Language: {audioAnalysisResult.detectedLanguage}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="block text-[9px] font-mono uppercase text-slate-400 font-bold">Transcription (Original home speech)</span>
                      <p className="text-xs text-slate-800 font-serif italic bg-slate-50 p-2.5 border border-slate-100">
                        "{audioAnalysisResult.transcription}"
                      </p>
                    </div>
                    <div>
                      <span className="block text-[9px] font-mono uppercase text-slate-400 font-bold">English Translation</span>
                      <p className="text-xs text-slate-800 font-serif italic bg-amber-50/50 p-2.5 border border-amber-100">
                        "{audioAnalysisResult.translation}"
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleApplyAudioAnalysis}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-xs uppercase tracking-wider font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-[2px_2px_0px_0px_#1A1A1A]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Apply Details & Write Message
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 text-xs p-4 rounded-none flex items-center gap-3">
              <AlertOctagon className="w-5 h-5 flex-shrink-0 text-red-600" />
              <span className="font-serif italic">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-none font-mono text-xs uppercase tracking-widest font-bold transition duration-150 flex items-center justify-center gap-2 cursor-pointer ${
              loading 
                ? "bg-slate-100 text-slate-400 border border-slate-300 cursor-not-allowed" 
                : "bg-[#1A1A1A] text-white hover:bg-amber-500 hover:text-slate-950 border border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)]"
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing Agent Tools...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                Submit and Trigger AI Agent
              </>
            )}
          </button>
        </form>
      </div>

      {/* RIGHT: AGENT STATUS / RESULTS (5 Cols) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* AGENT STEPS VISUALIZER */}
        <div className="bg-slate-900 text-slate-100 rounded-none shadow-[4px_4px_0px_0px_#1A1A1A] p-6 border border-[#1A1A1A]">
          <div className="flex items-center justify-between mb-5 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-wider font-semibold font-mono text-emerald-400">Agent Core Visualizer</span>
            </div>
            <span className="text-[9px] font-mono text-slate-500">Gemini 3 Flash Engine</span>
          </div>

          <div className="space-y-4">
            {executionSteps.length === 0 ? (
              <div className="text-center py-10">
                <HelpCircle className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-xs text-slate-400 font-serif italic">No execution stream active</p>
                <p className="text-[9px] text-slate-600 max-w-xs mx-auto mt-1 font-mono uppercase tracking-wider">Submit register entry to begin stream.</p>
              </div>
            ) : (
              <div className="relative border-l border-slate-800 ml-3.5 space-y-4 text-left">
                {executionSteps.map((step, idx) => {
                  const isCurrent = idx === activeStepIdx && loading;
                  const isDone = (idx < activeStepIdx) || (result && step.status === 'completed');
                  const isSkipped = step.status === 'skipped';

                  return (
                    <div key={step.name} className="relative pl-6">
                      
                      {/* Step Indicator Dot */}
                      <span className={`absolute -left-3.5 top-0.5 w-7 h-7 rounded-none flex items-center justify-center border transition ${
                        isDone 
                          ? "bg-emerald-950/80 border-emerald-500 text-emerald-400"
                          : isSkipped
                            ? "bg-slate-850 border-slate-700 text-slate-500"
                            : isCurrent
                              ? "bg-slate-900 border-amber-500 text-amber-400 animate-pulse"
                              : "bg-slate-900 border-slate-800 text-slate-600"
                      }`}>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : isSkipped ? (
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                        ) : isCurrent ? (
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 animate-duration-1000"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono font-bold">{idx + 1}</span>
                        )}
                      </span>

                      {/* Step Text */}
                      <div className="text-left">
                        <div className="flex items-center gap-1.5">
                          <h4 className={`text-xs font-mono font-bold ${isCurrent ? "text-amber-400" : isDone ? "text-slate-200" : isSkipped ? "text-slate-500 line-through" : "text-slate-400"}`}>
                            {step.title}
                          </h4>
                          {isSkipped && (
                            <span className="text-[8px] bg-slate-800 text-slate-400 font-mono py-0.5 px-1.5 rounded-none">Skipped</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-serif leading-relaxed">
                          {step.description}
                        </p>

                        {/* Expand outputs when complete */}
                        {isDone && step.output && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-1.5 bg-black p-2 rounded-none border border-slate-850 font-mono text-[9px] text-slate-400 max-h-24 overflow-y-auto leading-relaxed"
                          >
                            <span className="text-emerald-500 font-bold">output:</span> {JSON.stringify(step.output, null, 2)}
                          </motion.div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RESULTS WRAPPER */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="space-y-6"
            >
              {/* Card Header Status Indicator */}
              <div className={`p-4 rounded-none border flex items-center justify-between shadow-[2px_2px_0px_0px_#1A1A1A] ${getRiskBorder(result.riskLevel)}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-none border border-[#1A1A1A] flex items-center justify-center ${
                    result.riskLevel === 'Critical' ? 'bg-red-100 text-red-600' : 
                    result.riskLevel === 'High' ? 'bg-amber-100 text-amber-600' :
                    result.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-emerald-100 text-emerald-600'
                  }`}>
                    {result.riskLevel === 'Critical' ? <AlertOctagon className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 font-bold">Risk Assessment</span>
                    <h4 className="text-xs font-serif font-bold text-slate-800">{result.riskLevel} Attendance Risk ({result.riskScore}/100)</h4>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span className={getRiskColor(result.riskLevel)}>
                    {result.riskLevel}
                  </span>
                </div>
              </div>

              {/* Tabs of generated items */}
              <div className="bg-white rounded-none border border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] overflow-hidden text-left">
                
                {/* Formal Record */}
                <div className="p-5 border-b border-[#1A1A1A]/10 bg-white">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                    <FileText className="w-4 h-4 text-slate-500" />
                    <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-slate-500">Official School Record (English)</span>
                  </div>
                  <blockquote className="bg-[#FAF9F6] border-l-2 border-[#1A1A1A] p-4 text-xs italic font-serif text-slate-800 leading-relaxed shadow-xs">
                    "{result.formalNote}"
                  </blockquote>
                  <div className="mt-2.5 text-[9px] text-slate-500 font-mono">
                    <span className="font-bold text-slate-700 uppercase">Categorized Reason:</span> {result.absenceReason} | <span className="font-bold text-slate-700 uppercase">Grade Term Count:</span> {result.absenceCount}
                  </div>
                </div>

                {/* Translated Response */}
                <div className="p-5 border-b border-[#1A1A1A]/10 bg-[#FAF9F6]/30">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                    <MessageSquare className="w-4 h-4 text-slate-500" />
                    <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-slate-500">Parent Response ({result.detectedLanguage})</span>
                  </div>
                  <div className="bg-white border border-[#1A1A1A]/10 rounded-none p-4 text-xs text-slate-800 font-serif leading-relaxed whitespace-pre-wrap shadow-2xs">
                    {result.parentResponse}
                  </div>
                </div>

                {/* Catch-Up Pack */}
                <div className="p-5 bg-white">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                    <BookOpen className="w-4 h-4 text-slate-500" />
                    <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-slate-500">AI Return-to-School Catch-Up Pack</span>
                  </div>
                  <div className="bg-slate-900 text-slate-200 border border-[#1A1A1A] rounded-none p-4 text-xs font-mono whitespace-pre-line leading-relaxed max-h-56 overflow-y-auto">
                    {result.catchupSummary}
                  </div>
                  {result.missedSubjects.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[9px] font-mono uppercase font-bold text-slate-500 flex items-center">Missed Subjects:</span>
                      {result.missedSubjects.map(sub => (
                        <span key={sub} className="text-[9px] font-mono bg-[#FAF9F6] border border-[#1A1A1A]/20 text-slate-700 py-0.5 px-2 rounded-none">{sub}</span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Flagged / Meeting slot drawer (if Needs Follow-Up) */}
                {result.followUpStatus === 'Needs Follow-Up' && (result.followUpMessage || result.meetingRequest) && (
                  <div className="p-5 bg-red-50/40 border-t border-[#1A1A1A]">
                    <div className="flex items-center gap-2 text-red-800 mb-2">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-red-800">Formal Intervention Triggered</span>
                    </div>
                    <div className="space-y-3.5 text-xs text-slate-800 leading-relaxed font-serif">
                      <p className="font-bold text-[#1A1A1A] font-sans text-xs uppercase tracking-wider">Intervention message generated for parent:</p>
                      <p className="bg-white border border-[#1A1A1A]/10 rounded-none p-3.5 text-slate-700 shadow-2xs italic">"{result.followUpMessage}"</p>
                      
                      <p className="font-bold text-[#1A1A1A] font-sans text-xs uppercase tracking-wider mt-4">Formal Meeting Request:</p>
                      <p className="bg-white border border-[#1A1A1A]/10 rounded-none p-3.5 text-slate-700 shadow-2xs italic">"{result.meetingRequest}"</p>

                      {result.suggestedSlots && (
                        <div className="mt-2.5">
                          <p className="font-bold text-[#1A1A1A] font-sans text-xs uppercase tracking-wider mb-1.5">Suggested Slots:</p>
                          <div className="flex flex-wrap gap-2">
                            {result.suggestedSlots.map(slot => (
                              <span key={slot} className="bg-amber-100 text-amber-900 border border-[#1A1A1A] font-mono font-bold py-1 px-2.5 text-[9px] rounded-none">
                                {slot}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          )}
        </AnimatePresence>
 
      </div>

    </div>
  );
};
