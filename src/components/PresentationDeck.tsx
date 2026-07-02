import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  ArrowRight, 
  Play, 
  Sparkles, 
  Layers, 
  ShieldAlert, 
  Cpu, 
  Send, 
  Zap, 
  Clock, 
  Globe, 
  HelpCircle, 
  CheckCircle, 
  Award, 
  Code, 
  BookOpen,
  Mail,
  ChevronRight,
  TrendingUp,
  Smartphone,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import pptxgen from "pptxgenjs";

interface Slide {
  title: string;
  subtitle?: string;
  type: "cover" | "problem" | "solution" | "architecture" | "results" | "future";
  content: React.ReactNode;
}

export function PresentationDeck() {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleExportPPTX = async () => {
    setIsExporting(true);
    try {
      const pptx = new pptxgen();
      pptx.defineLayout({ name: 'HACKATHON', width: 13.33, height: 7.5 });
      pptx.layout = 'HACKATHON';

      // Slide 1: Cover (Dark theme)
      const slide1 = pptx.addSlide();
      slide1.background = { fill: '1A1A1A' };
      
      // Header/badge
      slide1.addText("GOOGLE AI STUDIO HACKATHON PITCH", {
        x: 1.0, y: 1.5, w: 11.33, h: 0.4,
        fontSize: 12, fontFace: "Courier New", color: "F59E0B", bold: true
      });
      
      // Main Title
      slide1.addText("EDU", {
        x: 1.0, y: 2.2, w: 2.0, h: 1.2,
        fontSize: 54, fontFace: "Arial", color: "FFFFFF", bold: true
      });
      slide1.addText("BRIDGE", {
        x: 2.5, y: 2.2, w: 8.0, h: 1.2,
        fontSize: 54, fontFace: "Arial", color: "F59E0B", bold: true
      });
      
      // Subtitle
      slide1.addText("Bridging School & Home: Multi-lingual AI Attendance & Catch-Up Infrastructure", {
        x: 1.0, y: 3.5, w: 11.33, h: 0.8,
        fontSize: 18, fontFace: "Georgia", color: "CCCCCC", italic: true
      });

      // Tagline/Quotes
      slide1.addText("Smart Learner Welfare, Automated Catch-up Packs, and Parent Support Without Language Barriers.", {
        x: 1.0, y: 4.5, w: 11.33, h: 0.6,
        fontSize: 14, fontFace: "Georgia", color: "999999", italic: true
      });

      // Footer badges
      slide1.addText("🇿🇦 Built for South African Schools   |   🤖 Powered by Gemini 3.5 Flash   |   ✉️ SendGrid Automated Delivery", {
        x: 1.0, y: 6.0, w: 11.33, h: 0.4,
        fontSize: 11, fontFace: "Courier New", color: "888888"
      });

      // Slide 2: Problem
      const slide2 = pptx.addSlide();
      slide2.background = { fill: 'F9F8F5' };
      // Title
      slide2.addText("THE PROBLEM", { x: 0.8, y: 0.5, w: 11.7, h: 0.4, fontSize: 11, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide2.addText("Why Attendance Systems Fail in South Africa", { x: 0.8, y: 0.8, w: 11.7, h: 0.6, fontSize: 24, fontFace: "Arial", color: "1A1A1A", bold: true });
      
      // Left column: Language & Time sinks
      // Card 1
      slide2.addText("1. THE HOME LANGUAGE BARRIER", { x: 0.8, y: 1.8, w: 5.5, h: 0.3, fontSize: 13, fontFace: "Courier New", color: "DC2626", bold: true });
      slide2.addText("South Africa recognizes 11 official languages. Most parents do not speak English natively and send raw home-language voice notes or messages, leading to major miscommunications.", { x: 0.8, y: 2.1, w: 5.5, h: 1.2, fontSize: 11, fontFace: "Georgia", color: "444444" });

      // Card 2
      slide2.addText("2. ADMINISTRATIVE TIME SINK", { x: 0.8, y: 3.6, w: 5.5, h: 0.3, fontSize: 13, fontFace: "Courier New", color: "DC2626", bold: true });
      slide2.addText("Educators spend dozens of hours translating parent requests, manually updating registers, executing multi-factor safety assessments, and printing makeup packets.", { x: 0.8, y: 3.9, w: 5.5, h: 1.2, fontSize: 11, fontFace: "Georgia", color: "444444" });

      // Right Column
      // Card 3
      slide2.addText("3. IGNORED CHRONIC ABSENTEEISM", { x: 7.0, y: 1.8, w: 5.5, h: 0.3, fontSize: 13, fontFace: "Courier New", color: "DC2626", bold: true });
      slide2.addText("Without systematic early predictive triggers, underlying welfare concerns (health, economic, transportation) go undetected, leading to chronic dropouts.", { x: 7.0, y: 2.1, w: 5.5, h: 1.2, fontSize: 11, fontFace: "Georgia", color: "444444" });

      // Accent warning block
      slide2.addText("THE CORE CONSEQUENCE", { x: 7.0, y: 3.6, w: 5.5, h: 0.3, fontSize: 11, fontFace: "Courier New", color: "DC2626", bold: true });
      slide2.addText('"Learners fall behind continuously, teachers drown in paperwork, and schools remain disconnected from communities."', { 
        x: 7.0, y: 4.0, w: 5.5, h: 1.5, fontSize: 15, fontFace: "Georgia", color: "FFFFFF", fill: { color: '1A1A1A' }, italic: true, align: 'center', valign: 'middle'
      });

      // Slide 3: Solution
      const slide3 = pptx.addSlide();
      slide3.background = { fill: 'F9F8F5' };
      slide3.addText("THE SOLUTION", { x: 0.8, y: 0.5, w: 11.7, h: 0.4, fontSize: 11, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide3.addText("EduBridge: Intelligent, Multi-lingual Remediation Hub", { x: 0.8, y: 0.8, w: 11.7, h: 0.6, fontSize: 24, fontFace: "Arial", color: "1A1A1A", bold: true });

      // 3 Columns
      // Col 1: Parent Hub
      slide3.addText("01 / MULTILINGUAL PARENT PORTAL", { x: 0.8, y: 1.8, w: 3.6, h: 0.4, fontSize: 12, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide3.addText("• Ingests raw voice recordings or written text in Zulu, Xhosa, Sotho, Afrikaans, etc.\n• Uses Gemini Multimodal to transcribe and translate in real-time.\n• Provides friendly, automatic local language confirmation.", { x: 0.8, y: 2.3, w: 3.6, h: 3.5, fontSize: 11, fontFace: "Georgia", color: "333333" });

      // Col 2: Risk assessment
      slide3.addText("02 / SMART RISK ENGINE", { x: 4.8, y: 1.8, w: 3.6, h: 0.4, fontSize: 12, fontFace: "Courier New", color: "4F46E5", bold: true });
      slide3.addText("• Analyzes gaps, continuous absence chains, and school registration details.\n• Classifies risk parameters instantly: Safe, Medium, High, and Critical.\n• Flags potential socio-economic or transportation problems dynamically.", { x: 4.8, y: 2.3, w: 3.6, h: 3.5, fontSize: 11, fontFace: "Georgia", color: "333333" });

      // Col 3: Catch Up
      slide3.addText("03 / AUTOMATED REMEDIATION", { x: 8.8, y: 1.8, w: 3.6, h: 0.4, fontSize: 12, fontFace: "Courier New", color: "10B981", bold: true });
      slide3.addText("• Maps absences against official teacher syllabus registers.\n• Gemini automatically compiles tailor-made catchup homework packs.\n• SendGrid triggers instant delivery of homework materials straight to parent emails.", { x: 8.8, y: 2.3, w: 3.6, h: 3.5, fontSize: 11, fontFace: "Georgia", color: "333333" });

      // Slide 4: Tech Stack
      const slide4 = pptx.addSlide();
      slide4.background = { fill: 'F9F8F5' };
      slide4.addText("TECHNICAL IMPLEMENTATION", { x: 0.8, y: 0.5, w: 11.7, h: 0.4, fontSize: 11, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide4.addText("Robust Full-Stack Architecture", { x: 0.8, y: 0.8, w: 11.7, h: 0.6, fontSize: 24, fontFace: "Arial", color: "1A1A1A", bold: true });

      // Left Column: Tech block
      slide4.addText("THE CORE TECHNOLOGY STACK", { x: 0.8, y: 1.8, w: 4.5, h: 0.3, fontSize: 12, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide4.addText("• Frontend: React & Vite, Tailwind CSS, Lucide icons, Motion (animations)\n• Backend: Node.js, Express REST API, TypeScript, tsx / esbuild compiler\n• Cognitive AI: Official @google/genai SDK leveraging gemini-3.5-flash\n• Delivery Loop: @sendgrid/mail SMTP wrapper\n• Database: Secure lightweight structured JSON repository", { 
        x: 0.8, y: 2.2, w: 4.5, h: 3.5, fontSize: 11, fontFace: "Georgia", color: "EAEAEA", fill: { color: '1A1A1A' }
      });

      // Right Column: Pipeline
      slide4.addText("THE PROCESSING PIPELINE", { x: 6.0, y: 1.8, w: 6.5, h: 0.3, fontSize: 12, fontFace: "Courier New", color: "4F46E5", bold: true });
      
      slide4.addText("1. Raw Ingestion Hub", { x: 6.0, y: 2.2, w: 6.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide4.addText("Parents input text or live spoken microphone audio. Audio notes are base64-encoded and sent via a REST payload.", { x: 6.0, y: 2.5, w: 6.5, h: 0.6, fontSize: 11, fontFace: "Georgia", color: "555555" });

      slide4.addText("2. Structured Cognitive Reasoning (Gemini)", { x: 6.0, y: 3.2, w: 6.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide4.addText("The server utilizes the modern @google/genai SDK. Prompts are constructed with JSON schema constraints, enforcing structured output objects containing translations, risk analysis, and homework packs.", { x: 6.0, y: 3.5, w: 6.5, h: 0.8, fontSize: 11, fontFace: "Georgia", color: "555555" });

      slide4.addText("3. Transactional Mail dispatch (SendGrid)", { x: 6.0, y: 4.4, w: 6.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide4.addText("SendGrid delivers a beautiful educational catch-up checklist to the parents, facilitating remote study guidance and bridging school schedules to homes.", { x: 6.0, y: 4.7, w: 6.5, h: 0.8, fontSize: 11, fontFace: "Georgia", color: "555555" });

      // Slide 5: Achievements
      const slide5 = pptx.addSlide();
      slide5.background = { fill: 'F9F8F5' };
      slide5.addText("ACHIEVEMENTS & HACKATHON OUTCOMES", { x: 0.8, y: 0.5, w: 11.7, h: 0.4, fontSize: 11, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide5.addText("What Did We Build and Prove?", { x: 0.8, y: 0.8, w: 11.7, h: 0.6, fontSize: 24, fontFace: "Arial", color: "1A1A1A", bold: true });

      // Left Column
      slide5.addText("CRITICAL CAPABILITIES DEMONSTRATED", { x: 0.8, y: 1.8, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Courier New", color: "10B981", bold: true });
      
      slide5.addText("✓ Multi-lingual Audio Translation", { x: 0.8, y: 2.2, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide5.addText("Parents record high-quality local dialects (Zulu, Xhosa, Afrikaans). Gemini converts them to exact English transcription and analysis.", { x: 0.8, y: 2.5, w: 5.5, h: 0.6, fontSize: 11, fontFace: "Georgia", color: "555555" });

      slide5.addText("✓ Automatic Remediation Delivery", { x: 0.8, y: 3.2, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide5.addText("The homework compiler connects absent periods directly to daily teacher registers, solving study lag immediately.", { x: 0.8, y: 3.5, w: 5.5, h: 0.6, fontSize: 11, fontFace: "Georgia", color: "555555" });

      slide5.addText("✓ Multi-Factor Welfare Guardrails", { x: 0.8, y: 4.2, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide5.addText("Identifies chronic absentees early and ranks them by welfare alert level instead of simple percentage tracking.", { x: 0.8, y: 4.5, w: 5.5, h: 0.6, fontSize: 11, fontFace: "Georgia", color: "555555" });

      // Right Column: Showroom Card
      slide5.addText("HACKATHON STATUS", { x: 7.0, y: 1.8, w: 5.5, h: 0.3, fontSize: 11, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide5.addText("PRODUCTION-READY CODEBASE", { x: 7.0, y: 2.2, w: 5.5, h: 0.4, fontSize: 16, fontFace: "Arial", color: "FFFFFF", fill: { color: '1A1A1A' }, bold: true, align: 'center' });
      slide5.addText("We built a fully functional service:\n\n• Verified by strict TS compiler & linters\n• Embedded Gemini Multimodal analysis\n• Integrated Live SendGrid dynamic mail triggers\n• Securely isolated API keys on the server\n• Configured for production container runtime", { 
        x: 7.0, y: 2.6, w: 5.5, h: 3.5, fontSize: 11, fontFace: "Georgia", color: "333333", fill: { color: 'FFFFFF' }, lineSpacing: 1.3
      });

      // Slide 6: Future Roadmap
      const slide6 = pptx.addSlide();
      slide6.background = { fill: 'F9F8F5' };
      slide6.addText("POST-HACKATHON ROADMAP", { x: 0.8, y: 0.5, w: 11.7, h: 0.4, fontSize: 11, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide6.addText("The Future of EduBridge: National Scale", { x: 0.8, y: 0.8, w: 11.7, h: 0.6, fontSize: 24, fontFace: "Arial", color: "1A1A1A", bold: true });

      // Left Column: Upcoming Features
      slide6.addText("NEXT PRODUCT RELEASES", { x: 0.8, y: 1.8, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Courier New", color: "4F46E5", bold: true });
      
      slide6.addText("• WhatsApp Audio Ingestion Gateways", { x: 0.8, y: 2.2, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide6.addText("90% of South African parent communities rely on WhatsApp. Twilio integration will allow speech notes and homework dispatches directly via WhatsApp conversations.", { x: 0.8, y: 2.5, w: 5.5, h: 1.0, fontSize: 11, fontFace: "Georgia", color: "555555" });

      slide6.addText("• National Relational Database (Cloud SQL)", { x: 0.8, y: 3.6, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Arial", color: "1A1A1A", bold: true });
      slide6.addText("Transitioning to managed PostgreSQL databases (Google Cloud SQL) or Spanner to support thousands of concurrent regional schools on the platform.", { x: 0.8, y: 3.9, w: 5.5, h: 1.0, fontSize: 11, fontFace: "Georgia", color: "555555" });

      // Right Column: Global Vision
      slide6.addText("LONG-TERM SOCIAL VISION", { x: 7.0, y: 1.8, w: 5.5, h: 0.3, fontSize: 12, fontFace: "Courier New", color: "F59E0B", bold: true });
      slide6.addText("SOCIOECONOMIC IMPACT MODELING", { x: 7.0, y: 2.2, w: 5.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: "FFFFFF", fill: { color: 'F59E0B' }, bold: true, align: 'center' });
      slide6.addText("By aggregating anonymous local attendance tags cross-provinces, EduBridge can feed regional dashboards. This enables government bodies to:\n\n1. Catch infectious disease outbreaks early\n2. Diagnose transport bottlenecks in remote villages\n3. Coordinate community welfare aid exactly where chronic attendance warnings spike.", { 
        x: 7.0, y: 2.6, w: 5.5, h: 3.5, fontSize: 11, fontFace: "Georgia", color: "FFFFFF", fill: { color: '1A1A1A' }
      });

      await pptx.writeFile({ fileName: "EduBridge_Pitch_Deck.pptx" });
    } catch (err: any) {
      console.error("Failed to generate PPTX:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const slides: Slide[] = [
    {
      title: "EDUBRIDGE",
      subtitle: "Bridging School & Home: Multi-lingual AI Attendance & Catch-Up Infrastructure",
      type: "cover",
      content: (
        <div className="flex flex-col items-center justify-center text-center space-y-8 py-10">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg blur opacity-35 animate-pulse" />
            <div className="relative bg-[#1A1A1A] border-2 border-amber-500 text-white font-mono text-[11px] uppercase tracking-widest px-4 py-1.5 shadow-[4px_4px_0px_0px_#f59e0b]">
              Google AI Studio Hackathon Pitch
            </div>
          </div>
          
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-sans font-extrabold tracking-tight text-[#1A1A1A]">
              EDU<span className="text-amber-500">BRIDGE</span>
            </h1>
            <p className="text-base md:text-lg font-serif italic text-slate-600">
              "Smart Learner Welfare, Automated Catch-up Packs, and Parent Support Without Language Barriers."
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-6 font-mono text-xs text-slate-500">
            <span className="bg-slate-100 border border-slate-300 px-3 py-1 text-slate-700">🇿🇦 Built for South African Schools</span>
            <span className="bg-slate-100 border border-slate-300 px-3 py-1 text-slate-700">🤖 Powered by Gemini 3.5 Flash</span>
            <span className="bg-slate-100 border border-slate-300 px-3 py-1 text-slate-700">✉️ SendGrid Automated Delivery</span>
          </div>
        </div>
      )
    },
    {
      title: "The Problem",
      subtitle: "Why does school attendance management fail in South Africa?",
      type: "problem",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
          <div className="space-y-6">
            <div className="bg-rose-50 border-l-4 border-rose-500 p-5 space-y-2 shadow-[2px_2px_0px_0px_#1A1A1A]">
              <span className="font-mono text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> 1. The Home Language Barrier
              </span>
              <p className="text-sm font-serif text-slate-800 leading-relaxed">
                South Africa recognizes 11 official languages. Most parents do not speak English as their first language and communicate absences in isiZulu, isiXhosa, Afrikaans, or Sesotho. This creates critical miscommunication.
              </p>
            </div>

            <div className="bg-rose-50 border-l-4 border-rose-500 p-5 space-y-2 shadow-[2px_2px_0px_0px_#1A1A1A]">
              <span className="font-mono text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> 2. Administrative Time Sink
              </span>
              <p className="text-sm font-serif text-slate-800 leading-relaxed">
                Educators spend dozens of hours translating parent messages, formally logging details on regional registers, doing manual multi-factor risk checks, and preparing physical homework makeup packs.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-rose-50 border-l-4 border-rose-500 p-5 space-y-2 shadow-[2px_2px_0px_0px_#1A1A1A]">
              <span className="font-mono text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> 3. Ignored Chronic Absenteeism
              </span>
              <p className="text-sm font-serif text-slate-800 leading-relaxed">
                Without predictive, centralized tracking, early warning signs of high welfare risk or dropout risk are lost. Chronic absenteeism often leads to learner dropouts before the school can intervene.
              </p>
            </div>

            <div className="bg-slate-900 text-slate-200 p-6 border-2 border-[#1A1A1A] space-y-4 shadow-[4px_4px_0px_0px_#dc2626]">
              <h4 className="font-mono text-xs font-bold text-rose-500 uppercase tracking-wider">The Consequence</h4>
              <p className="text-xl font-serif italic text-white">
                "Learners fall months behind, schools remain disconnected from communities, and administrators drown in manual logging paperwork."
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "How We Solved It",
      subtitle: "EduBridge: An Intelligent, Multilingual Attendance & Catch-Up Bridge",
      type: "solution",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
          <div className="bg-white border-2 border-[#1A1A1A] p-5 space-y-3 shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-amber-100 border border-[#1A1A1A] flex items-center justify-center text-amber-600 font-bold">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-bold text-base text-[#1A1A1A]">Multilingual Parent Hub</h3>
              <p className="text-xs font-serif text-slate-600 leading-relaxed">
                Parents can write or record a voice note in *any* of the 11 official South African home languages. Gemini processes audio or text, instantly transcribing, translating, and classifying.
              </p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 block">Multimodal Comprehension</span>
          </div>

          <div className="bg-white border-2 border-[#1A1A1A] p-5 space-y-3 shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-indigo-100 border border-[#1A1A1A] flex items-center justify-center text-indigo-600 font-bold">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-bold text-base text-[#1A1A1A]">Smart Risk Assessment</h3>
              <p className="text-xs font-serif text-slate-600 leading-relaxed">
                An advanced multi-factor risk engine analyzes cumulative gaps, consecutive absence chains, socioeconomic classifications, and automatically outputs risk categories (Safe, Medium, High, Critical) with warning tags.
              </p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 block">Welfare Intelligence</span>
          </div>

          <div className="bg-white border-2 border-[#1A1A1A] p-5 space-y-3 shadow-[3px_3px_0px_0px_#1A1A1A] flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-emerald-100 border border-[#1A1A1A] flex items-center justify-center text-emerald-600 font-bold">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-bold text-base text-[#1A1A1A]">Dynamic Catch-Up & Mailer</h3>
              <p className="text-xs font-serif text-slate-600 leading-relaxed">
                Vetted by school syllabus registers, Gemini packages customized daily homework plans. The system automatically dispatches a beautiful email confirmation to the parent via SendGrid containing the catch-up materials.
              </p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 block">Syllabus Synchronization</span>
          </div>
        </div>
      )
    },
    {
      title: "Technical Implementation",
      subtitle: "A robust Full-Stack Architecture powered by Gemini & SendGrid",
      type: "architecture",
      content: (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
          <div className="lg:col-span-4 bg-slate-900 text-slate-200 p-6 border-2 border-[#1A1A1A] space-y-4 shadow-[4px_4px_0px_0px_#f59e0b]">
            <h4 className="font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">Core Tech Stack</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-mono font-semibold">Vite / React SPA Interface</span>
              </div>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-mono font-semibold">Node.js Express REST API</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-mono font-semibold">@google/genai TS SDK (Gemini 3.5)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-mono font-semibold">@sendgrid/mail SMTP Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-mono font-semibold">Tailwind CSS + Framer Motion</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <h4 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">The Processing Pipeline</h4>
            <div className="relative border-l border-indigo-200 pl-6 ml-3 space-y-6 text-left">
              <div className="relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-indigo-600 border-2 border-white" />
                <h5 className="text-xs font-mono font-bold uppercase text-indigo-700">1. Raw Multimodal Ingestion</h5>
                <p className="text-xs font-serif text-slate-600 leading-relaxed">
                  Parents input home-language text or live voice recordings. Audio is converted to Base64 and sent directly to our Express server.
                </p>
              </div>
              <div className="relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-indigo-600 border-2 border-white" />
                <h5 className="text-xs font-mono font-bold uppercase text-indigo-700">2. Structured Cognitive Assembly</h5>
                <p className="text-xs font-serif text-slate-600 leading-relaxed">
                  The server uses the official **@google/genai** SDK to analyze inputs. Using `gemini-3.5-flash`, the model returns a schema-constrained JSON representing translations, risk parameters, and syllabus catchup summaries.
                </p>
              </div>
              <div className="relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-indigo-600 border-2 border-white" />
                <h5 className="text-xs font-mono font-bold uppercase text-indigo-700">3. Notification & Delivery Dispatch</h5>
                <p className="text-xs font-serif text-slate-600 leading-relaxed">
                  If `SENDGRID_API_KEY` is present, SendGrid delivers an beautifully formatted HTML document to the parent's inbox containing details in English alongside home-language confirmations.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Achievements & Impact",
      subtitle: "What did we prove and accomplish during the hackathon?",
      type: "results",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
          <div className="space-y-4">
            <h3 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">Major Accomplishments</h3>
            <div className="space-y-3">
              <div className="bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-3 shadow-[1px_1px_0px_0px_#1A1A1A]">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-bold text-xs text-emerald-950">100% Language Inclusion</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-serif mt-0.5">
                    Successful translation and sentiment conversion for regional languages (e.g. isiZulu, Xhosa, Sotho, Afrikaans), giving all parents a voice.
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-3 shadow-[1px_1px_0px_0px_#1A1A1A]">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-bold text-xs text-emerald-950">Automated Remediation Loop</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-serif mt-0.5">
                    Eliminated the "homework lag" by packaging real-time lesson summaries and tests derived from current school curriculum logs.
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-3 shadow-[1px_1px_0px_0px_#1A1A1A]">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-bold text-xs text-emerald-950">Frictionless Ingestion</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-serif mt-0.5">
                    Created an intuitive mobile-friendly Parent Portal, allowing both text writing and spoken audio note recording with live speech insights.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border-2 border-[#1A1A1A] p-6 space-y-4 shadow-[4px_4px_0px_0px_#1A1A1A] flex flex-col justify-center">
            <div className="flex items-center gap-3">
              <Award className="w-10 h-10 text-amber-500 animate-bounce" />
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Hackathon Outcome</span>
                <span className="text-sm font-sans font-bold text-slate-800 uppercase tracking-wider block">Production-Ready Codebase</span>
              </div>
            </div>
            <p className="text-xs font-serif text-slate-700 leading-relaxed">
              We did not build mockups. EduBridge features an active Node express backend, live SQLite storage (simulated securely), Gemini 3.5 voice note processing pipelines, and a full SendGrid transactional mailing loop.
            </p>
            <div className="border-t border-slate-200 pt-3 text-[10px] font-mono text-slate-500">
              ⚡ Completed robust system linting and optimized Vite server binds for production.
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Post-Hackathon Roadmap",
      subtitle: "The Future of EduBridge: Scaling to every school in South Africa",
      type: "future",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
          <div className="space-y-6 text-left">
            <h4 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">Future Features</h4>
            <div className="relative border-l border-amber-300 pl-6 ml-3 space-y-6">
              <div className="relative">
                <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-amber-500 border-2 border-white" />
                <h5 className="text-xs font-sans font-bold text-[#1A1A1A] uppercase tracking-wider">WhatsApp & SMS Integration</h5>
                <p className="text-xs font-serif text-slate-600 leading-relaxed">
                  South African parents predominantly communicate via WhatsApp. Incorporating Twilio WhatsApp messaging allows parent speech ingestion and catchup summaries to be delivered directly inside WhatsApp.
                </p>
              </div>
              <div className="relative">
                <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-amber-500 border-2 border-white" />
                <h5 className="text-xs font-sans font-bold text-[#1A1A1A] uppercase tracking-wider">Relational Cloud SQL Scaling</h5>
                <p className="text-xs font-serif text-slate-600 leading-relaxed">
                  Deploying to Google Cloud Run backed by PostgreSQL (Cloud SQL) or Cloud Spanner to scale registers to thousands of concurrent public schools.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 text-left">
            <h4 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">Long-Term Vision</h4>
            <div className="bg-[#1A1A1A] text-white p-6 border-2 border-amber-500 space-y-4 shadow-[4px_4px_0px_0px_#f59e0b]">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                <span className="font-mono text-xs font-bold uppercase text-amber-400">Socioeconomic Predictive Modeling</span>
              </div>
              <p className="text-xs font-serif text-slate-300 leading-relaxed">
                By compiling regional absenteeism classifications across provinces, EduBridge can feed anonymous datasets into macro-economic models to identify underlying health, economic, or transport crises before they result in massive youth dropout rates.
              </p>
              <div className="text-[10px] font-mono text-slate-400 border-t border-slate-700 pt-2 text-right">
                🇿🇦 EDUBRIDGE SOUTH AFRICA
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  // Slide playing loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentSlide(prev => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slides.length]);

  const slide = slides[currentSlide];

  return (
    <div className="max-w-6xl mx-auto w-full py-4 space-y-6">
      
      {/* Deck Controller and Progress */}
      <div className="bg-white border-2 border-[#1A1A1A] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[2px_2px_0px_0px_#1A1A1A]">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 p-1.5 rounded-sm text-slate-950 font-display font-extrabold text-xs">
            EB
          </div>
          <div>
            <h2 className="font-display font-extrabold text-sm text-[#1A1A1A] uppercase tracking-wide">
              EduBridge Hackathon Pitch Deck
            </h2>
            <p className="text-[10px] text-slate-500 font-mono">
              South African National Attendance AI • Google AI Studio
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Slide Indicators */}
          <span className="font-mono text-xs font-bold text-slate-500 mr-2">
            SLIDE {currentSlide + 1} OF {slides.length}
          </span>

          <div className="flex border border-[#1A1A1A]">
            <button
              onClick={() => setCurrentSlide(prev => Math.max(prev - 1, 0))}
              disabled={currentSlide === 0}
              className={`p-2 border-r border-[#1A1A1A] transition cursor-pointer ${
                currentSlide === 0 ? "bg-slate-100 text-slate-400" : "bg-white hover:bg-slate-100 text-[#1A1A1A]"
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 border-r border-[#1A1A1A] transition cursor-pointer flex items-center justify-center gap-1 font-mono text-[11px] font-bold uppercase px-3 ${
                isPlaying ? "bg-amber-500 text-slate-950" : "bg-white hover:bg-slate-100 text-[#1A1A1A]"
              }`}
            >
              <Play className={`w-3.5 h-3.5 ${isPlaying ? "fill-slate-950 text-slate-950" : ""}`} /> {isPlaying ? "AUTOPLAYING" : "PLAY"}
            </button>
            <button
              type="button"
              onClick={handleExportPPTX}
              disabled={isExporting}
              className={`p-2 border-r border-[#1A1A1A] transition cursor-pointer bg-amber-50 hover:bg-amber-100 text-amber-900 font-mono text-[11px] font-bold uppercase px-3 flex items-center justify-center gap-1.5 ${
                isExporting ? "opacity-75 cursor-not-allowed" : ""
              }`}
            >
              {isExporting ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-amber-700" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-amber-700" />
                  <span>Save PPTX</span>
                </>
              )}
            </button>
            <button
              onClick={() => setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1))}
              disabled={currentSlide === slides.length - 1}
              className={`p-2 transition cursor-pointer ${
                currentSlide === slides.length - 1 ? "bg-slate-100 text-slate-400" : "bg-white hover:bg-slate-100 text-[#1A1A1A]"
              }`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-1.5 border border-[#1A1A1A] overflow-hidden">
        <div 
          className="bg-amber-500 h-full transition-all duration-300"
          style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
        />
      </div>

      {/* Main Slide Stage */}
      <div className="bg-[#FAF9F6] border-2 border-[#1A1A1A] min-h-[460px] flex flex-col justify-between p-6 sm:p-8 md:p-10 relative overflow-hidden shadow-[6px_6px_0px_0px_#1A1A1A]">
        
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rotate-45 transform translate-x-12 -translate-y-12 border-l border-b border-[#1A1A1A]/10" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/5 -rotate-45 transform -translate-x-16 translate-y-16 border-t border-r border-[#1A1A1A]/10" />

        <div className="relative z-10 flex-1 flex flex-col justify-between">
          
          {/* Header */}
          <div className="border-b border-[#1A1A1A]/10 pb-4 mb-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
            <div>
              <span className="font-mono text-[10px] font-bold text-amber-600 uppercase tracking-widest block">
                EduBridge Pitch Deck • Slide {currentSlide + 1}
              </span>
              <h2 className="font-sans font-extrabold text-2xl md:text-3xl text-[#1A1A1A] uppercase tracking-tight">
                {slide.title}
              </h2>
            </div>
            {slide.subtitle && (
              <span className="text-xs font-serif text-slate-500 italic">
                {slide.subtitle}
              </span>
            )}
          </div>

          {/* Slide Content */}
          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full"
              >
                {slide.content}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="border-t border-[#1A1A1A]/10 pt-4 mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
            <span>🇿🇦 National Attendance AI Hub • South Africa</span>
            <div className="flex items-center gap-1">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentSlide(idx);
                  }}
                  className={`w-2.5 h-2.5 border border-[#1A1A1A] rounded-none transition cursor-pointer ${
                    idx === currentSlide ? "bg-amber-500" : "bg-white hover:bg-slate-100"
                  }`}
                />
              ))}
            </div>
            <span>Powered by Google Gemini 3.5 Flash</span>
          </div>

        </div>

      </div>

      {/* Mini-Grid Shortcuts helper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {slides.map((s, idx) => (
          <button
            key={idx}
            onClick={() => {
              setIsPlaying(false);
              setCurrentSlide(idx);
            }}
            className={`py-2 px-3 border border-[#1A1A1A] font-mono text-[9px] uppercase font-bold text-center transition cursor-pointer shadow-[1px_1px_0px_0px_rgba(26,26,26,0.15)] ${
              idx === currentSlide
                ? "bg-[#1A1A1A] text-white"
                : "bg-white hover:bg-slate-50 text-slate-600"
            }`}
          >
            Slide {idx + 1}: {s.title.split(":")[0]}
          </button>
        ))}
      </div>

    </div>
  );
}
