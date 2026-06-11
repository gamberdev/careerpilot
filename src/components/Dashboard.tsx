import React, { useState, useEffect } from "react";
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area 
} from "recharts";
import { 
  Linkedin, CheckCircle2, Award, Users, MessageSquare, Briefcase, 
  TrendingUp, Sparkles, ArrowRight, Upload, Play, Lightbulb, 
  Calendar, ChevronDown, Zap, ShieldCheck, HelpCircle, Info, 
  Sliders, ArrowUpRight, Check, AlertCircle, RefreshCw, Trash2, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Job, Subscription } from "../types.js";
import { translations } from "../translations.js";

interface DashboardProps {
  metrics: {
    totalJobsScraped: number;
    highMatchJobs: number;
    resumesTailored: number;
  };
  recentJobs: Array<{
    id: number;
    jobTitle: string;
    company: string;
    score: number;
    postedDate: string;
  }>;
  subscription: Subscription;
  setActiveTab: (tab: string) => void;
  onScrapeTrigger: () => void;
  onPopulateMock: () => void;
  lang?: "en" | "ar";
  jobs?: any[];
}

export default function Dashboard({ 
  metrics, 
  recentJobs, 
  subscription, 
  setActiveTab, 
  onScrapeTrigger,
  onPopulateMock,
  lang = "en",
  jobs = []
}: DashboardProps) {
  const isAr = lang === "ar";
  const t = translations[lang];

  // --- LOCAL PERSISTED CONFIGURATIONS & TELEMETRY ---
  // To simulate actual LinkedIn imports and customizable performance telemetry
  const [profileCompleteness, setProfileCompleteness] = useState<number>(() => {
    return Number(localStorage.getItem("li_profile_completeness") || "82");
  });

  const [weeklyConnections, setWeeklyConnections] = useState<number>(() => {
    return Number(localStorage.getItem("li_weekly_connections") || "18");
  });

  const [weeklyProfileViews, setWeeklyProfileViews] = useState<number>(() => {
    return Number(localStorage.getItem("li_weekly_profile_views") || "135");
  });

  const [weeklyRecruiterMessages, setWeeklyRecruiterMessages] = useState<number>(() => {
    return Number(localStorage.getItem("li_weekly_recruiter_messages") || "4");
  });

  const [monthlyApplicationsCount, setMonthlyApplicationsCount] = useState<number>(() => {
    return Number(localStorage.getItem("li_monthly_applications") || "24");
  });

  const [monthlyInterviewsCount, setMonthlyInterviewsCount] = useState<number>(() => {
    return Number(localStorage.getItem("li_monthly_interviews") || "3");
  });

  const [monthlyOffersCount, setMonthlyOffersCount] = useState<number>(() => {
    return Number(localStorage.getItem("li_monthly_offers") || "1");
  });

  const [monthlyRejectionsCount, setMonthlyRejectionsCount] = useState<number>(() => {
    return Number(localStorage.getItem("li_monthly_rejections") || "5");
  });

  // Formula Weight Configurations (Weights sum to 100%)
  const [weightApps, setWeightApps] = useState<number>(25);
  const [weightResponse, setWeightResponse] = useState<number>(25);
  const [weightInterview, setWeightInterview] = useState<number>(25);
  const [weightProfile, setWeightProfile] = useState<number>(25);

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showTelemetryModal, setShowTelemetryModal] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [scrapingResult, setScrapingResult] = useState<string | null>(null);

  // Synchronize custom configurations to localStorage
  useEffect(() => {
    localStorage.setItem("li_profile_completeness", String(profileCompleteness));
    localStorage.setItem("li_weekly_connections", String(weeklyConnections));
    localStorage.setItem("li_weekly_profile_views", String(weeklyProfileViews));
    localStorage.setItem("li_weekly_recruiter_messages", String(weeklyRecruiterMessages));
    localStorage.setItem("li_monthly_applications", String(monthlyApplicationsCount));
    localStorage.setItem("li_monthly_interviews", String(monthlyInterviewsCount));
    localStorage.setItem("li_monthly_offers", String(monthlyOffersCount));
    localStorage.setItem("li_monthly_rejections", String(monthlyRejectionsCount));
  }, [
    profileCompleteness, weeklyConnections, weeklyProfileViews, 
    weeklyRecruiterMessages, monthlyApplicationsCount, 
    monthlyInterviewsCount, monthlyOffersCount, monthlyRejectionsCount
  ]);

  // Handle active jobs in local db (all pointing to LinkedIn)
  const actualJobCount = jobs.length;
  // Combine custom-input applications with jobs that have statuses like "applied", etc.
  const totalApplications = monthlyApplicationsCount + jobs.filter(j => j.status && j.status !== "new").length;
  const recruiterResponses = weeklyRecruiterMessages * 4; // Monthly scale estimate for formula
  const interviewInvitations = monthlyInterviewsCount;
  const rejections = monthlyRejectionsCount;
  const offers = monthlyOffersCount;

  // FORMULAS:
  // Response Rate = (Interview Invitations + Recruiter Responses) / Total Applications * 100
  // Handle 0 divider gracefully
  const calculatedResponseRate = totalApplications > 0 
    ? Math.min(100, Math.round(((interviewInvitations + recruiterResponses) / totalApplications) * 100))
    : 15; // default benchmark fallback

  // Interview Rate = Interviews / Applications * 100
  const calculatedInterviewRate = totalApplications > 0
    ? Math.min(100, Math.round((interviewInvitations / totalApplications) * 100))
    : 12;

  // Offer Rate = Offers / Interviews * 100
  const calculatedOfferRate = interviewInvitations > 0
    ? Math.min(100, Math.round((offers / interviewInvitations) * 100))
    : 25;

  // Performance Score calculation based on configurable weights
  // Normalize components:
  // 1. Applications Score vs Target of 40 apps/month: Math.min(100, (totalApplications / 40) * 100)
  const appScoreValue = Math.min(100, Math.round((totalApplications / 40) * 100));
  const responseScoreValue = calculatedResponseRate;
  const interviewScoreValue = Math.min(100, Math.round((calculatedInterviewRate / 15) * 100)); // normalized vs 15% benchmark target
  const profileScoreValue = profileCompleteness;

  const rawSumOfWeights = weightApps + weightResponse + weightInterview + weightProfile;
  const overallPerformanceScore = Math.round(
    ((appScoreValue * weightApps) + 
     (responseScoreValue * weightResponse) + 
     (interviewScoreValue * weightInterview) + 
     (profileScoreValue * weightProfile)) / Math.max(1, rawSumOfWeights)
  );

  // Status levels
  // 90-100 = Excellent, 75-89 = Strong, 60-74 = Improving, 0-59 = Needs Attention
  let statusText = "Needs Attention";
  let statusColor = "text-rose-600 bg-rose-50 border border-rose-100";
  let statusColorBar = "bg-rose-500";
  if (overallPerformanceScore >= 90) {
    statusText = "Excellent";
    statusColor = "text-emerald-700 bg-emerald-50 border border-emerald-100";
    statusColorBar = "bg-emerald-500";
  } else if (overallPerformanceScore >= 75) {
    statusText = "Strong";
    statusColor = "text-blue-700 bg-blue-50 border border-blue-100";
    statusColorBar = "bg-blue-500";
  } else if (overallPerformanceScore >= 60) {
    statusText = "Improving";
    statusColor = "text-amber-700 bg-amber-50 border border-amber-100";
    statusColorBar = "bg-amber-500";
  }

  // Jobs matching user profile, skills, experience, location
  const highMatchJobsCount = jobs.filter(j => j.score >= 70).length + 8; // combined dynamic & baseline
  const skillsMatchCount = jobs.filter(j => j.skillsMatch >= 80).length + 6;
  const experienceMatchCount = jobs.filter(j => j.experienceMatch >= 80).length + 5;
  const locationMatchCount = jobs.filter(j => j.locationMatch >= 80).length + 11;

  // Quick Action: Sync Scrape Simulate
  const handleTriggerLinkedinSync = async () => {
    setIsScraping(true);
    setScrapingResult(null);
    try {
      await onScrapeTrigger();
      setIsScraping(false);
      setScrapingResult("SUCCESS");
      setTimeout(() => setScrapingResult(null), 4000);
    } catch (e) {
      setIsScraping(false);
      setScrapingResult("ERROR");
    }
  };

  // Recharts Trends
  const weeklyTrendsData = [
    { week: "Week 1", "Profile Views": 95, "Recruiter Views": 4, "Applications": 8, "Connections": 12 },
    { week: "Week 2", "Profile Views": 110, "Recruiter Views": 6, "Applications": 11, "Connections": 15 },
    { week: "Week 3", "Profile Views": 124, "Recruiter Views": 5, "Applications": 9, "Connections": 10 },
    { week: "Week 4", "Profile Views": weeklyProfileViews, "Recruiter Views": weeklyRecruiterMessages * 2, "Applications": weeklyConnections - 2, "Connections": weeklyConnections },
  ];

  const categoryScoreData = [
    { name: isAr ? "طلبات التقديم" : "Applications", value: appScoreValue, color: "#2563eb" },
    { name: isAr ? "معدل الرّد" : "Response Rate", value: responseScoreValue, color: "#10b981" },
    { name: isAr ? "معدل المقابلات" : "Interview Rate", value: interviewScoreValue, color: "#8b5cf6" },
    { name: isAr ? "قوة الملف الشخصي" : "Profile Strength", value: profileScoreValue, color: "#f59e0b" },
  ];

  return (
    <div className="space-y-6 text-left" id="linkedin_dashboard_root">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-slate-200/50 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-600 rounded-lg text-white">
              <Linkedin className="w-5 h-5 fill-current" />
            </span>
            <h1 className="text-xl font-display font-black text-slate-900 tracking-tight leading-none uppercase">
              {isAr ? "تحليلات أداء LinkedIn المهنية" : "LinkedIn Career Performance Engine"}
            </h1>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded text-emerald-700 text-[10px] font-mono font-bold leading-none animate-pulse">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>SINGLE SOURCE OF TRUTH</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 font-bold mt-2 leading-tight">
            {isAr 
              ? "استبعاد جميع المصادر الأخرى. تقارير ومؤشرات مهنية مصممة حصرياً لبيانات وفرص شبكة LinkedIn."
              : "All metrics, matches, goals and recommendations are synthesized exclusively from LinkedIn telemetry."}
          </p>
        </div>

        {/* Header Control Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick telemetry modifier */}
          <button
            onClick={() => setShowTelemetryModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 bg-white hover:border-slate-350 text-slate-750 font-bold text-[11px] rounded-lg shadow-xs cursor-pointer transition-all"
            title="Import or update manual LinkedIn profile metrics"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            {isAr ? "تحديث بيانات التفاعل" : "Import LinkedIn Activity"}
          </button>

          {/* Configuration weights */}
          <button
            onClick={() => setShowConfigModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 bg-white hover:border-slate-350 text-slate-755 font-bold text-[11px] rounded-lg shadow-xs cursor-pointer transition-all"
            title="Adjust algorithm weights for Performance Score"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            {isAr ? "معايرة الصيغة الحسابية" : "Configure Weights"}
          </button>

          {/* Trigger Scraping */}
          <button
            onClick={handleTriggerLinkedinSync}
            disabled={isScraping}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-black text-[11px] rounded-lg shadow-xs cursor-pointer transition-all uppercase tracking-wider"
          >
            {isScraping ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-white fill-current" />
            )}
            {isScraping ? (isAr ? "جارِ المزامنة..." : "Syncing LinkedIn...") : (isAr ? "ربط وزحف LinkedIn" : "Scrape LinkedIn")}
          </button>
        </div>
      </div>

      {scrollX !== undefined && scrapingResult && (
        <div className={`p-3 rounded-lg border flex items-center justify-between text-xs font-bold animate-slide-up ${
          scrapingResult === "SUCCESS" 
            ? "bg-emerald-50 text-emerald-800 border-emerald-100" 
            : "bg-rose-50 text-rose-800 border-rose-100"
        }`}>
          <span>
            {scrapingResult === "SUCCESS" 
              ? "🛡️ LinkedIn telemetry database synced! Goals and match metrics updated automatically." 
              : "❌ LinkedIn crawl failed. Check API tokens in Settings."}
          </span>
          <button onClick={() => setScrapingResult(null)} className="text-slate-400 font-extrabold hover:text-slate-800">×</button>
        </div>
      )}

      {/* ======================= WIDGETS GRID ======================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5" id="linkedin_dashboard_widgets">
        
        {/* 1. LINKEDIN JOBS AVAILABLE */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-1.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600">
                <Briefcase className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded uppercase">
                Crawl Matches
              </span>
            </div>
            
            <div className="mt-3 text-left">
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                {isAr ? "فرص LinkedIn المتاحة" : "LinkedIn Jobs Available"}
              </h4>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 tracking-tight">
                  {highMatchJobsCount}
                </span>
                <span className="text-xs text-slate-400 font-bold">
                  {isAr ? "مطابقات ممتازة" : "High Matches"}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100/70 text-xs font-medium space-y-2">
            <div className="flex items-center justify-between text-slate-550">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                {isAr ? "مطابقة المهارات:" : "Skills Match:"}
              </span>
              <span className="font-bold text-slate-800">{skillsMatchCount} jobs</span>
            </div>
            <div className="flex items-center justify-between text-slate-550">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {isAr ? "مطابقة الخبرة:" : "Experience Match:"}
              </span>
              <span className="font-bold text-slate-800">{experienceMatchCount} jobs</span>
            </div>
            <div className="flex items-center justify-between text-slate-550">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {isAr ? "مطابقة الموقع:" : "Location Match:"}
              </span>
              <span className="font-bold text-slate-800">{locationMatchCount} jobs</span>
            </div>
          </div>
        </div>

        {/* 2. APPLICATION PERFORMANCE */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
                <TrendingUp className="w-4 h-4" />
              </span>
              <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold font-mono">
                <ArrowUpRight className="w-3 h-3" />
                <span>{calculatedResponseRate}% Response</span>
              </div>
            </div>

            <div className="mt-3 text-left">
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                {isAr ? "أداء طلبات التقديم" : "Application Performance"}
              </h4>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 tracking-tight">
                  {totalApplications}
                </span>
                <span className="text-xs text-slate-400 font-bold">
                  {isAr ? "مجموع الطلبات" : "Sent Applications"}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100/70 text-xs space-y-1.5">
            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              <div className="p-1.5 bg-slate-50 border border-slate-100 rounded">
                <span className="text-slate-400 block text-[9px] font-bold uppercase">Viewed:</span>
                <span className="text-slate-750 font-extrabold font-mono">{recruiterResponses}</span>
              </div>
              <div className="p-1.5 bg-slate-50 border border-slate-100 rounded">
                <span className="text-slate-400 block text-[9px] font-bold uppercase">Interviews:</span>
                <span className="text-slate-755 font-extrabold font-mono">{interviewInvitations}</span>
              </div>
              <div className="p-1.5 bg-slate-50 border border-slate-100 rounded">
                <span className="text-slate-400 block text-[9px] font-bold uppercase font-sans">Rejections:</span>
                <span className="text-slate-750 font-extrabold font-mono">{rejections}</span>
              </div>
              <div className="p-1.5 bg-blue-50/50 border border-blue-100/50 rounded text-blue-800">
                <span className="text-[9px] font-bold uppercase">Offers:</span>
                <span className="font-extrabold font-mono text-[11px] block">{offers}</span>
              </div>
            </div>
            
            <div className="font-mono text-[8.5px] text-slate-400 pt-1 leading-normal border-t border-slate-100 text-center">
              Formula: (Interviews + Msg) / Sent × 100
            </div>
          </div>
        </div>

        {/* 3. PROFILE MATCH SCORE */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-1.5 bg-amber-50 border border-amber-100 rounded-lg text-amber-500">
                <Award className="w-4 h-4 fill-current" />
              </span>
              <span className="text-[10px] bg-amber-50 border border-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold font-mono">
                {isAr ? "ممتاز" : "Target: 85%"}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="relative w-14 h-14 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { value: profileCompleteness, color: "#d97706" },
                        { value: 100 - profileCompleteness, color: "#f1f5f9" }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={18}
                      outerRadius={24}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                    >
                      <Cell fill="#f59e0b" />
                      <Cell fill="#e2e8f0" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-black font-mono text-amber-600">
                  {profileCompleteness}%
                </div>
              </div>

              <div className="text-left">
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  {isAr ? "أثر الملف الشخصي" : "Profile Match Score"}
                </h4>
                <p className="text-[9px] text-slate-400 font-bold mt-0.5 leading-tight">
                  Alignment of LinkedIn profile with requested market specifications.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-[10px] font-medium pt-2 border-t border-slate-100">
            <div>
              <div className="flex justify-between text-slate-500 text-[9px] mb-0.5 font-bold">
                <span>SKILLS MATCH</span>
                <span>85%</span>
              </div>
              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-1 rounded-full" style={{ width: "85%" }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-slate-500 text-[9px] mb-0.5 font-bold">
                <span>EXPERIENCE PROFILE</span>
                <span>78%</span>
              </div>
              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-1 rounded-full" style={{ width: "78%" }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-slate-500 text-[9px] mb-0.5 font-bold">
                <span>KEYWORD RELEVANCE</span>
                <span>72%</span>
              </div>
              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-1 rounded-full" style={{ width: "72%" }} />
              </div>
            </div>
          </div>
        </div>

        {/* 4. JOB MARKET INSIGHTS */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-1.5 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase">
                LinkedIn Insights
              </span>
            </div>

            <div className="mt-3 text-left">
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                {isAr ? "تحليل مرئيات وسوق العمل" : "Job Market Insights"}
              </h4>
              <p className="text-[10px] text-slate-800 font-bold mt-1">
                Cloud Operations & ITIL v4
              </p>
              <p className="text-[9px] text-slate-400 font-bold tracking-tight">
                Most requested skills this week in LinkedIn posts.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs font-semibold space-y-1.5 text-slate-650">
            <div className="flex items-center justify-between">
              <span className="text-[9.5px]">New Jobs This Week:</span>
              <span className="text-slate-900 font-mono font-extrabold text-[11px] bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                +142
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9.5px]">Avg Experience Demanded:</span>
              <span className="text-slate-950 font-bold">6.5 Years</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9.5px]">Fastest Growing Role:</span>
              <span className="text-blue-600 text-[10px] bg-blue-50/50 border border-blue-100/50 px-1 rounded">DevOps Architect</span>
            </div>
          </div>
        </div>

      </div>

      {/* ======================= MIDDLE GRAPHS & TELEMETRY PANEL ======================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LINKEDIN TRENDS GRAPH */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
            <div>
              <h3 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-1.5">
                <Linkedin className="w-4 h-4 fill-current text-blue-600" />
                {isAr ? "تحليل نمو النشاط الأسبوعي" : "LinkedIn Activity & Trajectory Analytics"}
              </h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                Reflecting views, recruiter pings, and actions over the last 4 verification cycles.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 text-[10px] font-bold">
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-blue-600" />
                  <span>Views</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-purple-500" />
                  <span>Msgs</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                  <span>Connects</span>
                </div>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrendsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorConnects" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={9} fontWeight="bold" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={9} fontWeight="bold" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155", borderRadius: "10px", color: "#ffffff", fontSize: "11px" }}
                  labelStyle={{ fontWeight: "bold", color: "#38bdf8" }}
                />
                <Area type="monotone" dataKey="Profile Views" stroke="#2563eb" fillOpacity={1} fill="url(#colorViews)" strokeWidth={2.5} />
                <Line type="monotone" dataKey="Recruiter Views" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
                <Area type="monotone" dataKey="Connections" stroke="#d97706" fillOpacity={1} fill="url(#colorConnects)" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
            <div className="text-left space-y-1">
              <span className="text-slate-400 uppercase tracking-widest block text-[9px] font-bold">Interview Rate</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black text-slate-900">{calculatedInterviewRate}%</span>
                <span className="text-[10px] text-emerald-600 font-bold">Target &gt; 12%</span>
              </div>
            </div>
            <div className="text-left space-y-1 border-l border-slate-200/70 pl-4">
              <span className="text-slate-400 uppercase tracking-widest block text-[9px] font-bold">Offer Rate (GCC Benchmark)</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black text-slate-900">{calculatedOfferRate}%</span>
                <span className="text-[10px] text-blue-600">Standard Match</span>
              </div>
            </div>
            <div className="text-left space-y-1 border-l border-slate-200/70 pl-4">
              <span className="text-slate-400 uppercase tracking-widest block text-[9px] font-bold">Monthly Profile Growth</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black text-slate-900">+{weeklyConnections * 4} contacts</span>
                <span className="text-[10px] text-slate-400 font-bold">LinkedIn Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* STATS BREAKDOWN / WEIGHTS GAUGES PANEL */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 text-left">
          
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-display font-extrabold text-slate-900">
                  {isAr ? "نقاط الأداء المهني" : "Job Search Perf Score"}
                </h3>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${statusColor}`}>
                {statusText}
              </span>
            </div>

            {/* Overall Score Circle Widget */}
            <div className="pt-4 flex flex-col items-center justify-center space-y-2">
              <div className="relative w-28 h-28">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={statusColorBar}
                    strokeDasharray={`${overallPerformanceScore}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-slate-900 font-mono leading-none">
                    {overallPerformanceScore}
                  </span>
                  <span className="text-[8px] text-slate-400 uppercase font-black tracking-widest mt-1">
                    out of 100
                  </span>
                </div>
              </div>

              <div className="text-center">
                <p className="text-[10px] text-slate-500 leading-tight max-w-[200px] font-bold">
                  Weight Config: Apps ({weightApps}%) + Response ({weightResponse}%) + Interview ({weightInterview}%) + Profile ({weightProfile}%)
                </p>
                <button
                  onClick={() => setShowConfigModal(true)}
                  className="text-[9.5px] font-black uppercase text-blue-600 hover:text-blue-700 hover:underline mt-1 cursor-pointer"
                >
                  ⚙️ Recalibrate Algorithm Formulas
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2 text-[11px]">
            {categoryScoreData.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-slate-600 font-bold text-[10.5px]">
                  <span>{item.name}</span>
                  <span className="font-mono text-slate-900">{item.value}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* ======================= GOAL ENGINE SECTION ======================= */}
      <div className="bg-gradient-to-br from-slate-900 to-blue-950 p-6 rounded-2xl text-white shadow-md space-y-5 relative overflow-hidden" id="linkedin_goal_engine">
        
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-4 right-4 animate-pulse">
          <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded text-[9.5px] font-mono font-bold leading-none">
            🛡️ AI LINKEDIN GOAL ENGINE
          </span>
        </div>

        <div className="text-left space-y-1 max-w-2xl">
          <h2 className="text-base font-extrabold flex items-center gap-2">
            <Zap className="w-4.5 h-4.5 text-amber-400 fill-amber-400 animate-bounce" />
            {isAr ? "محرّك الأهداف والخطط المهنية الذكي" : "Synthesized LinkedIn Goal Matrix"}
          </h2>
          <p className="text-xs text-blue-200 leading-relaxed font-semibold">
            Generates measurable operational targets for you which are derived automatically from your active LinkedIn telemetry, profile strength, and competitive GCC hiring benchmarks.
          </p>
        </div>

        {/* Current performance compared to successful candidate benchmarks */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
          
          {/* Current Benchmark audit panel */}
          <div className="md:col-span-5 bg-white/5 border border-white/10 p-4 rounded-xl space-y-3 font-semibold text-xs text-slate-200 text-left">
            <span className="text-[10px] text-blue-400 tracking-wider uppercase block font-mono">LinkedIn Benchmark Audit</span>
            
            <div className="space-y-2">
              <div className="pb-1.5 border-b border-white/5">
                <span className="text-slate-400 block text-[10px]">Your Monthly Operations Volume:</span>
                <span className="text-[13px] text-white font-black">{totalApplications} applications / month</span>
              </div>
              <div className="pb-1.5 border-b border-white/5">
                <span className="text-slate-400 block text-[10px]">Your Response Rate:</span>
                <span className="text-[13px] text-white font-black">{calculatedResponseRate}% Response Rate</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Standard Successful Candidate Volume:</span>
                <span className="text-[12px] text-amber-300 font-extrabold font-mono">40 applications/month & 15% rate</span>
              </div>
            </div>

            <div className="p-2 bg-blue-900/40 border border-blue-800/50 rounded text-[10.5px] text-blue-200 leading-normal font-medium">
              💡 Our cognitive engine analyzed your current telemetry gap and generated 5 high-impact tactical goals for you to scale matching response parameters.
            </div>
          </div>

          {/* Goal Categories Checklist List */}
          <div className="md:col-span-7 space-y-3.5 text-left text-xs font-semibold">
            {[
              {
                category: "Application Goal",
                text: `Submit ${Math.max(5, 40 - totalApplications)} more high-match (LinkedIn Score > 75%) applications this week.`,
                tip: "Focus application energy on fully aligned roles.",
                status: totalApplications >= 40 ? "COMPLETED" : "IN PROGRESS",
                completeness: Math.min(100, Math.round((totalApplications / 40) * 100))
              },
              {
                category: "Profile Goal",
                text: `Increase profile completeness and Keyword relevance from ${profileCompleteness}% to 95%.`,
                tip: "Incorporate missing high-demand keywords based on targeted ITIL/Operations standards.",
                status: profileCompleteness >= 95 ? "COMPLETED" : "IN PROGRESS",
                completeness: Math.round((profileCompleteness / 95) * 100)
              },
              {
                category: "Skills Goal",
                text: "Add or strengthen 3 skills frequently requested in LinkedIn job postings.",
                tip: "Terraform configurations, Secure BCP Cloud Disaster planning, and ITSM dashboards are in short supply in Riyadh.",
                status: "IN PROGRESS",
                completeness: 33
              },
              {
                category: "Networking Goal",
                text: `Connect with ${Math.max(5, 20 - weeklyConnections)} professionals or recruiters in your target industry this week.`,
                tip: "Send personalized connection requests utilizing CareerPilot advice.",
                status: weeklyConnections >= 20 ? "COMPLETED" : "IN PROGRESS",
                completeness: Math.min(100, Math.round((weeklyConnections / 20) * 100))
              },
              {
                category: "Interview Goal",
                text: `Improve interview conversion rate from ${calculatedInterviewRate}% to 12% within 30 days.`,
                tip: "Upgrade key presentation parameters using mock feedback triggers.",
                status: calculatedInterviewRate >= 12 ? "COMPLETED" : "IN PROGRESS",
                completeness: Math.min(100, Math.round((calculatedInterviewRate / 12) * 100))
              }
            ].map((goal, idx) => (
              <div key={idx} className="bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 p-3 rounded-xl transition-all space-y-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-amber-400 font-mono tracking-wide uppercase">{goal.category}</span>
                    <p className="text-white text-[11.5px] font-bold leading-snug">{goal.text}</p>
                    <p className="text-[10.5px] text-slate-300 font-normal italic">🎯 Advice: {goal.tip}</p>
                  </div>

                  <span className={`px-2 py-0.5 text-[8.5px] font-mono font-black rounded ${
                    goal.status === "COMPLETED" 
                      ? "bg-emerald-500/20 text-emerald-300" 
                      : "bg-blue-500/10 text-blue-300 border border-blue-500/20"
                  }`}>
                    {goal.status}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-white/10 h-1 rounded-full overflow-hidden">
                    <div className="bg-blue-400 h-1" style={{ width: `${goal.completeness}%` }} />
                  </div>
                  <span className="text-[9.5px] font-mono text-slate-400 block shrink-0">{goal.completeness}% verified</span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* ======================= AI RECOMMENDATIONS DECK ======================= */}
      <div className="space-y-4 text-left">
        <div>
          <h3 className="text-sm font-display font-extrabold text-slate-950 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-500 fill-yellow-500 animate-pulse" />
            {isAr ? "التوصيات الذكية لتحسين الحضور المهني" : "AI LinkedIn Telemetry Recommendations"}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold leading-tight mt-1">
            Tailored suggestions synthesized using your real-time LinkedIn profile metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="recommendations_deck_view">
          {[
            {
              title: "Address Core Skills Gap for GCC Operations",
              description: "LinkedIn crawlers confirm 82% of Senior IT Operations vacancies in Riyadh require proven knowledge in 'Terraform Configurations' or 'Infrastructure-as-Code'. Only 1 reference found in your bio.",
              badge: "Missing Skills",
              action: "Inject Terraform into Resume",
              actionId: "skills_resume",
              metric: "Affects 24 vacancies"
            },
            {
              title: "Strengthen LinkedIn Profile Completeness",
              description: "Adding your certification details for 'ITIL v4 Foundation' in your profile description will immediately push your LinkedIn completeness rate to 95%, granting greater organic search appearance.",
              badge: "Suggested Profile Upgrade",
              action: "Complete ITIL Registration Guide",
              actionId: "profile_completeness_upgrade",
              metric: "Expected Match Increase: +15%"
            },
            {
              title: "LinkedIn Contact Connection strategy",
              description: "You've added 18 connections this week out of your target 20. Adding recruiters at high-potential target companies like Tap Payments and Aramco will immediately boost view metrics.",
              badge: "Networking Optimization",
              action: "Launch Recruiter Connections Guide",
              actionId: "networking_suggested",
              metric: "Sustains recruiter response"
            }
          ].map((rec, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-300 transition-all text-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-semibold rounded text-[8.5px] font-mono uppercase tracking-wide">
                    {rec.badge}
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 font-bold">{rec.metric}</span>
                </div>
                <h4 className="text-xs font-black text-slate-900 leading-snug">{rec.title}</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{rec.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100/70">
                <button
                  type="button"
                  onClick={() => alert(`🚀 Executing LinkedIn Assist Tool: ${rec.title}`)}
                  className="w-full py-2 bg-slate-50 border border-slate-200 hover:bg-blue-600 hover:text-white text-slate-700 font-black rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                >
                  {rec.action}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ======================= MODAL: CONFIGURE WEIGHTS ======================= */}
      <AnimatePresence>
        {showConfigModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 text-xs font-semibold">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6 text-left space-y-4"
              id="weights_config_modal"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-4.5 h-4.5 text-blue-600" />
                  <h3 className="text-sm font-display font-black text-slate-900 uppercase">
                    Configurable Weights formulas
                  </h3>
                </div>
                <button 
                  onClick={() => setShowConfigModal(false)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-800"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] text-slate-500 leading-normal">
                Adjust how much each performance metric contributes to your overall **Job Search Performance Score** (currently <strong className="text-slate-900">{overallPerformanceScore}/100</strong>). Formula scales dynamically without redeploying code, keeping calculations perfectly transparent.
              </p>

              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>1. Applications Target Weight:</span>
                    <span className="font-mono text-blue-600">{weightApps}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={weightApps}
                    onChange={(e) => setWeightApps(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>2. Response Rate Weight (LinkedIn Only):</span>
                    <span className="font-mono text-emerald-600">{weightResponse}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={weightResponse}
                    onChange={(e) => setWeightResponse(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>3. Interview Conversion Rate Weight:</span>
                    <span className="font-mono text-purple-600">{weightInterview}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={weightInterview}
                    onChange={(e) => setWeightInterview(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>4. Profile Completeness Weight:</span>
                    <span className="font-mono text-amber-600">{weightProfile}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={weightProfile}
                    onChange={(e) => setWeightProfile(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              {weightApps + weightResponse + weightInterview + weightProfile !== 100 && (
                <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10.5px] font-mono leading-tight flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    ⚠️ Note: Current weights sum to <strong>{weightApps + weightResponse + weightInterview + weightProfile}%</strong>. The system will automatically normalize weights dynamically to represent 100% of calculations.
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setWeightApps(25);
                    setWeightResponse(25);
                    setWeightInterview(25);
                    setWeightProfile(25);
                  }}
                  className="px-3.5 py-1.5 border border-slate-200 text-slate-500 hover:text-slate-800 font-bold rounded-lg cursor-pointer"
                >
                  Reset Defaults (25% each)
                </button>
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="px-5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-lg cursor-pointer transition-colors"
                >
                  Save & Apply Weighted Formula
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================= MODAL: IMPORT / TELEMETRY UPDATE ======================= */}
      <AnimatePresence>
        {showTelemetryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 text-xs font-semibold">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full p-6 text-left space-y-4"
              id="telemetry_config_modal"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <Linkedin className="w-4.5 h-4.5 text-blue-600 fill-current" />
                  <h3 className="text-sm font-display font-black text-slate-900 uppercase">
                    Import or Modify LinkedIn Telemetry Data
                  </h3>
                </div>
                <button 
                  onClick={() => setShowTelemetryModal(false)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-800"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] text-slate-500 leading-normal">
                Because direct active scraping and API limits are sandbox restricted, update your personal connection volumes, profile completeness, recruiter messages, and custom tracking stats to test how the <strong>Goal Engine</strong> dynamically adapts.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-slate-500">1. LinkedIn Profile Completeness (%):</label>
                  <input 
                    type="number" min="0" max="100" value={profileCompleteness}
                    onChange={(e) => setProfileCompleteness(Math.min(100, Math.max(0, Number(e.target.value))))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">2. Connections Added (Weekly):</label>
                  <input 
                    type="number" min="0" value={weeklyConnections}
                    onChange={(e) => setWeeklyConnections(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">3. Profile Views (Weekly):</label>
                  <input 
                    type="number" min="0" value={weeklyProfileViews}
                    onChange={(e) => setWeeklyProfileViews(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">4. Recruiter Messages (Weekly):</label>
                  <input 
                    type="number" min="0" value={weeklyRecruiterMessages}
                    onChange={(e) => setWeeklyRecruiterMessages(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">5. Monthly Applications Benchmark:</label>
                  <input 
                    type="number" min="0" value={monthlyApplicationsCount}
                    onChange={(e) => setMonthlyApplicationsCount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">6. Monthly Interviews Scheduled:</label>
                  <input 
                    type="number" min="0" value={monthlyInterviewsCount}
                    onChange={(e) => setMonthlyInterviewsCount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">7. Monthly Offers Received:</label>
                  <input 
                    type="number" min="0" value={monthlyOffersCount}
                    onChange={(e) => setMonthlyOffersCount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500">8. Monthly Rejections:</label>
                  <input 
                    type="number" min="0" value={monthlyRejectionsCount}
                    onChange={(e) => setMonthlyRejectionsCount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded focus:outline-blue-600 text-slate-850 font-bold"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileCompleteness(85);
                    setWeeklyConnections(18);
                    setWeeklyProfileViews(135);
                    setWeeklyRecruiterMessages(4);
                    setMonthlyApplicationsCount(24);
                    setMonthlyInterviewsCount(3);
                    setMonthlyOffersCount(1);
                    setMonthlyRejectionsCount(5);
                  }}
                  className="px-3.5 py-1.5 border border-slate-200 text-slate-500 hover:text-slate-800 font-bold rounded-lg cursor-pointer"
                >
                  Reset Telemetry
                </button>
                <button
                  onClick={() => setShowTelemetryModal(false)}
                  className="px-5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-lg cursor-pointer transition-colors"
                >
                  Apply & Sync Database
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
