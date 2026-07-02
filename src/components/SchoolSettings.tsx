import React, { useState, useEffect } from "react";
import { api } from "../api";
import { SchoolSettings as SettingsType } from "../types";
import { 
  Sliders, 
  Save, 
  ToggleLeft, 
  ToggleRight, 
  Bell, 
  Calendar, 
  Signature, 
  ShieldAlert, 
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SchoolSettingsProps {
  onSettingsChanged?: () => void;
}

export const SchoolSettings: React.FC<SchoolSettingsProps> = ({ onSettingsChanged }) => {
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await api.getSettings();
      setSettings(data);
    } catch (err: any) {
      setError(err.message || "Failed to load school settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      setSaving(true);
      setError(null);
      setSuccess(false);
      
      const updated = await api.updateSettings({
        criticalThreshold: Number(settings.criticalThreshold),
        notificationsEnabled: settings.notificationsEnabled,
        currentTerm: settings.currentTerm,
        emailSignature: settings.emailSignature
      });

      setSettings(updated);
      setSuccess(true);
      if (onSettingsChanged) {
        onSettingsChanged();
      }
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 w-1/4 mx-auto rounded-none"></div>
          <div className="h-40 bg-slate-100 rounded-none border border-[#1A1A1A]/10"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 text-left">
      <div className="border-b border-[#1A1A1A]/10 pb-6 mb-8">
        <h1 className="text-3xl font-display font-semibold text-[#1A1A1A] tracking-tight">School Configurations</h1>
        <p className="text-xs font-serif italic text-slate-500 mt-1">Fine-tune the EduBridge autonomous guardrails and signatures</p>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 bg-emerald-50 border border-emerald-500 flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-emerald-900 font-sans uppercase tracking-wider">System Settings Synchronized</p>
              <p className="text-xs text-emerald-700 font-serif mt-0.5">The modifications have been committed to the secure ledger.</p>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-500 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-red-900 font-sans uppercase tracking-wider">Configuration Conflict</p>
              <p className="text-xs text-red-700 font-serif mt-0.5">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {settings && (
        <form onSubmit={handleSave} className="space-y-8">
          
          {/* Card 1: Threshold & Safeguard Rules */}
          <div className="bg-white p-6 rounded-none border border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] space-y-6">
            <div className="flex items-center gap-2 border-b border-[#1A1A1A]/10 pb-3">
              <ShieldAlert className="w-4.5 h-4.5 text-[#1A1A1A]" />
              <h3 className="font-display font-semibold text-[#1A1A1A] text-sm sm:text-base">Attendance Guardrails</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
                  Critical Absence Threshold
                </label>
                <div className="flex items-center gap-3">
                  <input 
                    type="number"
                    min="1"
                    max="10"
                    value={settings.criticalThreshold}
                    onChange={(e) => setSettings({ ...settings, criticalThreshold: Math.max(1, Number(e.target.value)) })}
                    className="w-20 bg-[#FAF9F6] border border-[#1A1A1A] text-center font-mono font-bold py-2 text-sm rounded-none focus:outline-hidden focus:bg-white"
                  />
                  <span className="text-xs font-serif italic text-slate-500">
                    Absences before triggering "Needs Follow-Up" alarm (Default: 4).
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
                  Autonomous Notifications
                </label>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
                  className="flex items-center gap-3 group text-left"
                >
                  {settings.notificationsEnabled ? (
                    <ToggleRight className="w-10 h-10 text-emerald-600 cursor-pointer" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-400 cursor-pointer" />
                  )}
                  <div>
                    <span className="text-xs font-bold text-[#1A1A1A] block">
                      {settings.notificationsEnabled ? "Enabled" : "Disabled"}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-serif">
                      Auto-notify parent in their home language.
                    </span>
                  </div>
                </button>
              </div>

            </div>
          </div>

          {/* Card 2: Academic & Signatures */}
          <div className="bg-white p-6 rounded-none border border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] space-y-6">
            <div className="flex items-center gap-2 border-b border-[#1A1A1A]/10 pb-3">
              <Signature className="w-4.5 h-4.5 text-[#1A1A1A]" />
              <h3 className="font-display font-semibold text-[#1A1A1A] text-sm sm:text-base">Academic Term & Signatures</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
                  Active Academic Term
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input 
                    type="text"
                    value={settings.currentTerm}
                    onChange={(e) => setSettings({ ...settings, currentTerm: e.target.value })}
                    className="w-full bg-[#FAF9F6] border border-[#1A1A1A] text-xs py-2.5 px-3 pl-9 rounded-none focus:outline-hidden focus:bg-white"
                    placeholder="e.g. Term 3, 2026"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A]">
                  Automated Correspondence Signature
                </label>
                <textarea 
                  rows={4}
                  value={settings.emailSignature}
                  onChange={(e) => setSettings({ ...settings, emailSignature: e.target.value })}
                  className="w-full bg-[#FAF9F6] border border-[#1A1A1A] text-xs p-3 font-mono rounded-none focus:outline-hidden focus:bg-white"
                  placeholder="e.g. Warm regards, EduBridge Team"
                  required
                />
                <p className="text-[10px] text-slate-400 font-serif italic">
                  This signature block is automatically appended to multilingual parent feedback summaries.
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-amber-500 hover:text-slate-950 text-white text-xs font-mono uppercase tracking-wider py-3 px-6 rounded-none font-bold transition duration-150 cursor-pointer shadow-[3px_3px_0px_0px_rgba(26,26,26,0.3)] disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving Changes..." : "Synchronize System"}
            </button>
          </div>

        </form>
      )}
    </div>
  );
};
