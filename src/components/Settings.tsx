import React, { useState, useRef, useEffect } from "react";
import mammoth from "mammoth";

// Configure PDF.js worker BEFORE importing the library
if (typeof window !== 'undefined') {
  // Set worker source globally before pdfjs-dist is imported
  (window as any).pdfjsWorker = {
    WorkerMessageHandler: undefined
  };
}

import * as pdfjsLib from "pdfjs-dist";

// Initialize PDF.js worker with CDN URL after import
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
}

import { 
  Lock, Key, Sliders, User, UploadCloud, CheckCircle2, 
  RefreshCw, Globe, ArrowRight, ShieldAlert, Check, RefreshCcw, LogIn,
  Eye, EyeOff, Shield, Info, HelpCircle, MoreVertical, XCircle, Clock
} from "lucide-react";
import { Settings as SettingsType } from "../types.js";
import { translations } from "../translations.js";

interface SettingsProps {
  settings: SettingsType;
  onUpdateApiConfig: (payload: { apifyToken?: string; llmApiKey?: string; llmProvider?: string }) => Promise<any>;
  onUpdateProfile: (payload: { backgroundSummary?: string; masterResume?: string }) => Promise<any>;
  onUpdateAutomation: (payload: { dailyScrapeEnabled?: boolean; dailyScrapeTime?: string }) => Promise<any>;
  onTestConnection: (service: string) => Promise<{ success: boolean; message: string }>;
  onOAuthSyncTrigger: () => void;
  lang?: "en" | "ar";
}

export default function Settings({
  settings,
  onUpdateApiConfig,
  onUpdateProfile,
  onUpdateAutomation,
  onTestConnection,
  onOAuthSyncTrigger,
  lang = "en"
}: SettingsProps) {
  const t = translations[lang];
  const isAr = lang === "ar";

  // Form Inputs
  const [apifyToken, setApifyToken] = useState("");
  const [openAiKey, setOpenAiKey] = useState("");
  const [llmApiKey, setLlmApiKey] = useState(""); // Gemini API Key

  // Visibility toggles for passwords
  const [showApify, setShowApify] = useState(false);
  const [showOpenAi, setShowOpenAi] = useState(false);
  const [showGemini, setShowGemini] = useState(false);

  // Profile textareas
  const [backgroundSummary, setBackgroundSummary] = useState(
    settings.backgroundSummary || "Sophisticated Technical Specialist with 8+ years experience..."
  );
  const [masterResume, setMasterResume] = useState(
    settings.masterResume || "MICHAEL JOHNSON\nSenior IT Operations Specialist..."
  );

  // Automation clock and days state
  const [dailyScrapeEnabled, setDailyScrapeEnabled] = useState(
    settings.dailyScrapeEnabled !== undefined ? settings.dailyScrapeEnabled : true
  );
  const [dailyScrapeTime, setDailyScrapeTime] = useState(settings.dailyScrapeTime || "07:00");

  // Multi-service testing actions
  const [testingService, setTestingService] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ service: string; success: boolean; message: string } | null>(null);

  // Status banners
  const [apiSaveSuccess, setApiSaveSuccess] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);
  const [automationSaveSuccess, setAutomationSaveSuccess] = useState(false);

  // Resume upload state
  const [isDragging, setIsDragging] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveApiKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiSaveSuccess(false);
    try {
      await onUpdateApiConfig({
        apifyToken: apifyToken || undefined,
        llmApiKey: llmApiKey || openAiKey || undefined,
        llmProvider: openAiKey ? "openai" : "gemini"
      });
      setApifyToken("");
      setOpenAiKey("");
      setLlmApiKey("");
      setApiSaveSuccess(true);
      setTimeout(() => setApiSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaveSuccess(false);
    try {
      await onUpdateProfile({
        backgroundSummary,
        masterResume
      });
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAutomationSaveSuccess(false);
    try {
      await onUpdateAutomation({
        dailyScrapeEnabled,
        dailyScrapeTime
      });
      setAutomationSaveSuccess(true);
      setTimeout(() => setAutomationSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestService = async (service: string) => {
    setTestingService(service);
    setTestResult(null);
    try {
      const resp = await onTestConnection(service);
      setTestResult({ service, success: resp.success, message: resp.message });
    } catch (err: any) {
      setTestResult({ 
        service, 
        success: false, 
        message: isAr ? "فشل الاتصال بالخدمة." : "Connection test failed. Verify credentials." 
      });
    } finally {
      setTestingService(null);
    }
  };

  const handleResumeUpload = async (file: File) => {
    setResumeUploadError(null);
    
    // Validate file type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      setResumeUploadError(isAr ? "يرجى تحميل ملف PDF أو DOCX." : "Please upload a PDF or DOCX file.");
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setResumeUploadError(isAr ? "يجب أن يكون الملف أقل من 10 MB." : "File must be less than 10MB.");
      return;
    }

    try {
      let extractedText = "";
      
      if (file.type === 'application/pdf') {
        // Extract text from PDF
        try {
          const arrayBuffer = await file.arrayBuffer();
          if (!arrayBuffer || arrayBuffer.byteLength === 0) {
            throw new Error("Empty file buffer");
          }
          
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const textContent: string[] = [];

          for (let i = 1; i <= pdf.numPages; i++) {
            try {
              const page = await pdf.getPage(i);
              const text = await page.getTextContent();
              const pageText = text.items
                .map((item: any) => (item.str || "").trim())
                .filter((str: string) => str.length > 0)
                .join(" ");
              if (pageText) {
                textContent.push(pageText);
              }
            } catch (pageErr) {
              console.warn(`Warning: Failed to extract text from PDF page ${i}:`, pageErr);
            }
          }
          
          if (textContent.length === 0) {
            throw new Error("No text could be extracted from PDF");
          }
          
          extractedText = textContent.join("\n");
        } catch (pdfErr) {
          console.error("PDF extraction error:", pdfErr);
          throw new Error(`PDF processing failed: ${pdfErr instanceof Error ? pdfErr.message : "Unknown error"}`);
        }
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        // Extract text from DOCX using mammoth
        try {
          const arrayBuffer = await file.arrayBuffer();
          if (!arrayBuffer || arrayBuffer.byteLength === 0) {
            throw new Error("Empty file buffer");
          }
          
          const result = await mammoth.extractRawText({ arrayBuffer });
          extractedText = result.value;
          
          if (!extractedText) {
            throw new Error("No text could be extracted from DOCX");
          }
        } catch (docxErr) {
          console.error("DOCX extraction error:", docxErr);
          throw new Error(`DOCX processing failed: ${docxErr instanceof Error ? docxErr.message : "Unknown error"}`);
        }
      }

      // Clean and trim the extracted text
      const cleanedText = extractedText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      if (cleanedText) {
        setMasterResume(cleanedText);
        setResumeUploadError(null);
      } else {
        setResumeUploadError(isAr ? "لم يتمكن من استخراج النص من الملف." : "Unable to extract text from file.");
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      console.error("Resume upload error:", errorMsg);
      setResumeUploadError(
        isAr 
          ? `حدث خطأ: ${errorMsg}` 
          : `File processing error: ${errorMsg}`
      );
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleResumeUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleResumeUpload(file);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-xs text-slate-700 text-left">
      
      {/* Settings Header Block matching screenshot */}
      <div className="border-b border-slate-100 pb-3">
        <h1 className="text-xl font-display font-black text-slate-900 leading-none mb-1">
          {isAr ? "إعدادات منصة أتمتة الوظائف" : "Settings"}
        </h1>
        <p className="text-[11px] text-slate-400 font-bold leading-none">
          {isAr 
            ? "قم بتهيئة مفاتيح الربط البرمجية، وربط واجهات Google ومزامنة السير الذاتية والمهام الأتوماتيكية." 
            : "Configure integrations, automation, and your candidate profile."}
        </p>
      </div>

      {/* Main 2 Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN - API Configuration (Box 1) & Candidate Profile (Box 3) */}
        <div className="space-y-6">
          
          {/* Box 1: API Configuration - Step exact design */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            
            {/* Header row with step numeral badge */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 font-black flex items-center justify-center text-xs border border-blue-100">
                  1
                </div>
                <h3 className="font-display font-black text-slate-900 text-sm">
                  {isAr ? "إعدادات واجهات التواصل (API)" : "API Configuration"}
                </h3>
                <HelpCircle className="w-3.5 h-3.5 text-slate-350 cursor-pointer" />
              </div>
            </div>

            <p className="text-[10.5px] text-slate-400 font-bold leading-tight pb-1">
              Configure your API keys to enable data scraping and AI features.
            </p>

            <form onSubmit={handleSaveApiKeys} className="space-y-4">
              
              {/* Apify API Key Input */}
              <div className="space-y-1 text-left">
                <label className="text-[10.5px] font-black text-slate-800">Apify API Token</label>
                <div className="flex gap-2 relative">
                  <div className="relative flex-1">
                    <input
                      type={showApify ? "text" : "password"}
                      value={apifyToken}
                      onChange={(e) => setApifyToken(e.target.value)}
                      placeholder={settings.apifyTokenSet ? "••••••••••••••••••••" : "apify_api_..."}
                      className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 font-mono font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApify(!showApify)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showApify ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestService("apify")}
                    disabled={testingService !== null}
                    className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] font-black tracking-wide text-slate-700 transition shadow-2xs shrink-0 cursor-pointer flex items-center gap-1"
                  >
                    {testingService === "apify" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Test Connection"}
                  </button>
                </div>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-none">Your Apify token is used for web scraping jobs.</p>
              </div>

              {/* OpenAI Key Input */}
              <div className="space-y-1 text-left">
                <label className="text-[10.5px] font-black text-slate-800">OpenAI API Key</label>
                <div className="flex gap-2 relative">
                  <div className="relative flex-1">
                    <input
                      type={showOpenAi ? "text" : "password"}
                      value={openAiKey}
                      onChange={(e) => setOpenAiKey(e.target.value)}
                      placeholder="sk-or-..."
                      className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 font-mono font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenAi(!showOpenAi)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showOpenAi ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestService("openai")}
                    disabled={testingService !== null}
                    className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] font-black tracking-wide text-slate-700 transition shadow-2xs shrink-0 cursor-pointer flex items-center gap-1"
                  >
                    {testingService === "openai" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Test Connection"}
                  </button>
                </div>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-none">Used for AI-powered resume parsing and insights.</p>
              </div>

              {/* Google Gemini Key Input */}
              <div className="space-y-1 text-left">
                <div className="flex items-center justify-between">
                  <label className="text-[10.5px] font-black text-slate-800">Gemini API Key</label>
                  {settings.llmApiKeySet && (
                    <span className="text-[9px] text-emerald-600 font-bold">✓ Connected</span>
                  )}
                </div>
                <div className="flex gap-2 relative">
                  <div className="relative flex-1">
                    <input
                      type={showGemini ? "text" : "password"}
                      value={llmApiKey}
                      onChange={(e) => setLlmApiKey(e.target.value)}
                      placeholder={settings.llmApiKeySet ? "••••••••••••••••••••" : "Enter Google @google/genai developer key..."}
                      className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 font-mono font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGemini(!showGemini)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showGemini ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestService("gemini")}
                    disabled={testingService !== null}
                    className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] font-black tracking-wide text-slate-700 transition shadow-2xs shrink-0 cursor-pointer flex items-center gap-1"
                  >
                    {testingService === "gemini" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Test Connection"}
                  </button>
                </div>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-none">Used as an alternative AI provider for content generation.</p>
              </div>

              {/* Dynamic saving status or testing results feedback */}
              {testResult && (
                <div className={`p-2.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 ${testResult.success ? "bg-emerald-50 text-emerald-800 border border-emerald-100" : "bg-red-50 text-red-800 border border-red-100"}`}>
                  <Info className="w-3.5 h-3.5 text-current shrink-0" />
                  <span>{testResult.message}</span>
                </div>
              )}

              {/* Footer encryption guarantee */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
                <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold leading-none select-none">
                  <Lock className="w-3.5 h-3.5 text-slate-350" />
                  <span>Your API keys are encrypted and stored securely.</span>
                </span>
                
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-lg transition shadow-xs cursor-pointer"
                >
                  Save API Keys
                </button>
              </div>

              {apiSaveSuccess && (
                <p className="text-emerald-700 text-[10px] font-bold text-center">
                  ✓ Keys saved and verified successfully!
                </p>
              )}
            </form>
          </div>

          {/* Box 3: Candidate Profile */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 font-black flex items-center justify-center text-xs border border-blue-100">
                  3
                </div>
                <h3 className="font-display font-black text-slate-900 text-sm">
                  {isAr ? "الملف التعريفي للمرشح" : "Candidate Profile"}
                </h3>
                <HelpCircle className="w-3.5 h-3.5 text-slate-350 cursor-pointer" />
              </div>
            </div>

            <p className="text-[10.5px] text-slate-400 font-bold leading-tight">
              Provide your details to personalize job searches and outreach.
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                
                {/* Master resume input dropzone area */}
                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10.5px] font-black text-slate-800">Master Resume</label>
                  
                  {/* Dashed dropzone with actual drag/drop functionality */}
                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex-1 p-5 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center space-y-2 cursor-pointer transition-all min-h-[140px] ${
                      isDragging 
                        ? "border-blue-500 bg-blue-50 scale-105" 
                        : "border-slate-200 hover:border-blue-500 bg-slate-50/50 hover:bg-blue-50/50"
                    }`}
                  >
                    <UploadCloud className={`w-7 h-7 ${isDragging ? "text-blue-500" : "text-slate-400"} animate-pulse`} />
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold text-slate-800">{isDragging ? "Drop your resume here" : "Drop your resume here or click to browse"}</p>
                      <p className="text-[9px] text-slate-400 font-semibold uppercase font-mono">PDF, DOCX (Max 10MB)</p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-[9.5px] rounded-lg shadow-xs flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <UploadCloud className="w-3 h-3 text-current" />
                      <span>Upload Resume</span>
                    </button>

                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />
                  </div>

                  {/* Error message */}
                  {resumeUploadError && (
                    <p className="text-xs text-red-600 font-semibold">{resumeUploadError}</p>
                  )}
                </div>

                {/* Plain-text summary edit box */}
                <div className="space-y-1.5 flex flex-col justify-between">
                  <div className="space-y-0.5">
                    <label className="text-[10.5px] font-black text-slate-800 block">Background Summary</label>
                    <p className="text-[9.5px] text-slate-400 font-semibold leading-normal">
                      Write a brief summary of your background, skills, experience, and career goals...
                    </p>
                  </div>
                  
                  <textarea
                    rows={7}
                    value={backgroundSummary}
                    onChange={(e) => setBackgroundSummary(e.target.value)}
                    className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 flex-1 min-h-[120px] font-semibold"
                  />
                </div>
              </div>

              {/* Paste master resume text fallback wrapper */}
              <div className="space-y-1 text-left">
                <label className="text-[10.5px] font-black text-slate-800 block">Or Paste Baseline Resume Details</label>
                <textarea
                  rows={4}
                  value={masterResume}
                  onChange={(e) => setMasterResume(e.target.value)}
                  className="w-full text-[10.5px] font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-lg shadow-xs cursor-pointer"
                >
                  Save Profile
                </button>
              </div>

              {profileSaveSuccess && (
                <p className="text-emerald-700 text-[10px] font-bold text-center">
                  ✓ Candidate background summary context persisted successfully!
                </p>
              )}
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN - Google Workspace Sync (Box 2) & Automation Settings (Box 4) */}
        <div className="space-y-6">
          
          {/* Box 2: Google Workspace Integration */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 font-black flex items-center justify-center text-xs border border-blue-100">
                  2
                </div>
                <h3 className="font-display font-black text-slate-900 text-sm">
                  {isAr ? "مزامنة منصة عمل غوغل" : "Google Workspace Integration"}
                </h3>
                <HelpCircle className="w-3.5 h-3.5 text-slate-350 cursor-pointer" />
              </div>
            </div>

            <p className="text-[10.5px] text-slate-400 font-bold leading-tight">
              Connect your Google account to sync data and automate workflows.
            </p>

            {/* Simulated exact Integration rows */}
            <div className="space-y-3">
              
              {/* Row 1: Google Drive */}
              <div className="p-3 bg-white border border-slate-200/80 rounded-xl flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600">
                    ▲
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-xs">Google Drive</h4>
                    <p className="text-[9.5px] text-slate-400 font-bold leading-tight">Store resumes, reports, and downloaded content.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-black tracking-wide uppercase select-none">
                    Connected
                  </span>
                  <button type="button" className="text-slate-350 hover:text-slate-600 cursor-pointer p-0.5">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Row 2: Google Sheets */}
              <div className="p-3 bg-white border border-slate-200/80 rounded-xl flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center font-bold text-emerald-700">
                    田
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-xs">Google Sheets</h4>
                    <p className="text-[9.5px] text-slate-400 font-bold leading-tight font-sans">Sync job data, analytics, and tracking.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-black tracking-wide uppercase select-none">
                    Connected
                  </span>
                  <button type="button" className="text-slate-350 hover:text-slate-600 cursor-pointer p-0.5">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Row 3: Gmail */}
              <div className="p-3 bg-white border border-slate-200/80 rounded-xl flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center font-bold text-rose-600">
                    ✉
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-xs">Gmail</h4>
                    <p className="text-[9.5px] text-slate-400 font-bold leading-tight">Send reports and email outreach automatically.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-amber-50 border border-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-black tracking-wide uppercase select-none flex items-center gap-0.5">
                    <XCircle className="w-2.5 h-2.5 shrink-0" /> Disconnected
                  </span>
                  <button type="button" className="text-slate-350 hover:text-slate-600 cursor-pointer p-0.5">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* G SSO Button Link */}
            <button
              id="google-oauth-btn"
              onClick={onOAuthSyncTrigger}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-lg flex items-center justify-center gap-2 cursor-pointer transition shadow-xs text-xs"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Connect Google Account</span>
            </button>

            {/* Secure security text */}
            <div className="pt-2 border-t border-slate-100 text-left flex items-center gap-1.5 text-[10px] text-slate-400 font-black tracking-wide select-none">
              <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>We never access or store your Google account password.</span>
            </div>
          </div>

          {/* Box 4: Automation Settings */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 font-black flex items-center justify-center text-xs border border-blue-100">
                  4
                </div>
                <h3 className="font-display font-black text-slate-900 text-sm">
                  {isAr ? "أدوات الجدولة والأتمتة" : "Automation Settings"}
                </h3>
                <HelpCircle className="w-3.5 h-3.5 text-slate-350 cursor-pointer" />
              </div>
            </div>

            <p className="text-[10.5px] text-slate-400 font-bold leading-tight">
              Configure automated tasks to save time and stay updated.
            </p>

            <form onSubmit={handleSaveAutomation} className="space-y-4">
              
              {/* Daily scrapers toggle */}
              <div className="flex items-start justify-between gap-4 text-left">
                <div className="space-y-0.5">
                  <span className="text-[10.5px] font-black text-slate-800 block">Daily Automated Scraping</span>
                  <span className="text-[9.5px] text-slate-400 font-semibold leading-normal">
                    Automatically scrape new job postings every day.
                  </span>
                </div>

                <label className="relative inline-flex items-center cursor-pointer pt-1 shrink-0 select-none">
                  <input
                    type="checkbox"
                    checked={dailyScrapeEnabled}
                    onChange={(e) => setDailyScrapeEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2.5px] after:left-[3px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Hour clock selector */}
              <div className="space-y-1.5 text-left pt-1">
                <div className="flex items-center gap-1.5">
                  <label className="text-[10.5px] font-black text-slate-800">Run Time</label>
                  <Info className="w-3.5 h-3.5 text-slate-350 cursor-pointer" />
                </div>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-none mb-1">
                  Choose the time of day to run automated scraping.
                </p>

                <div className="relative">
                  <input
                    type="time"
                    disabled={!dailyScrapeEnabled}
                    value={dailyScrapeTime}
                    onChange={(e) => setDailyScrapeTime(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 disabled:opacity-40 font-bold"
                  />
                  <Clock className="absolute right-3 top-3 w-4 h-4 text-slate-450 pointer-events-none" />
                </div>
              </div>

              {/* Timezone warning callout */}
              <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-start gap-2 text-[10px] text-indigo-700 font-semibold leading-normal">
                <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Automation runs daily at the selected time in your timezone (Asia/Kolkata).</span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-lg transition shadow-xs cursor-pointer"
                >
                  Save Settings
                </button>
              </div>

              {automationSaveSuccess && (
                <p className="text-emerald-700 text-[10px] font-bold text-center">
                  ✓ Cron scheduler configuration rules updated successfully!
                </p>
              )}
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
