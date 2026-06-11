import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, Briefcase, FileText, Settings as SettingsIcon, 
  DollarSign, LogOut, Lock, ShieldCheck, Sparkles, RefreshCw, Menu, X, ArrowRight, User as UserIcon, Send, ClipboardList
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { Job, Settings, Resume, Subscription, User } from "./types.js";
import DashboardComponent from "./components/Dashboard.js";
import JobListComponent from "./components/JobList.js";
import ReportsComponent from "./components/Reports.js";
import SettingsComponent from "./components/Settings.js";
import PricingComponent from "./components/Pricing.js";
import PaymentModal from "./components/PaymentModal.js";
import AdminPanel from "./components/AdminPanel.js";
import CandidateRecords from "./components/CandidateRecords.js";
import ErrorBoundary from "./components/ErrorBoundary.js";
import { translations } from "./translations.js";

export default function App() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem("theme") === "dark");
  
  // Multilingual configuration
  const [lang, setLang] = useState<"en" | "ar">("en");
  const t = translations[lang];

  // Sync theme
  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);
  
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Auth Form parameters state
  const [authFormTab, setAuthFormTab] = useState<"login" | "register" | "forgot_password" | "reset_confirm">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authConsent, setAuthConsent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");
  const [authResetToken, setAuthResetToken] = useState("");
  const [authNewPassword, setAuthNewPassword] = useState("");
  const [simulatedEmails, setSimulatedEmails] = useState<any[]>([]);
  const [showPolicies, setShowPolicies] = useState(false);

  const loadSimulatedEmails = async () => {
    try {
      const res = await fetch("/api/auth/simulated-emails");
      const data = await res.json();
      // Limit to last 50 emails to prevent memory bloat
      const limitedEmails = Array.isArray(data) ? data.slice(-50) : [];
      setSimulatedEmails(limitedEmails);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    // Only poll for emails when on login/auth screen (not authenticated)
    if (isAuthenticated) {
      return;
    }
    
    loadSimulatedEmails();
    // Increased polling interval to 5 seconds to reduce server load during development
    const interval = setInterval(loadSimulatedEmails, 5000);
    
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Secure API fetch wrapper
  const authFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("authToken");
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    } as Record<string, string>;
    
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      // Session expired or invalid - force logout on UI
      localStorage.removeItem("authToken");
      setIsAuthenticated(false);
      setSessionUser(null);
    }
    return res;
  };

  const handleToggleRoleSwitch = async () => {
    if (!sessionUser) return;
    const newRole = sessionUser.role === "admin" ? "user" : "admin";
    try {
      const res = await authFetch("/api/auth/update-role", {
        method: "POST",
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (data.success) {
        setSessionUser(data.user);
        // Re-validate authentication state from server to prevent desynchronization
        await checkAuthentication();
        if (newRole === "user" && activeTab === "Admin Panel") {
          setActiveTab("Dashboard");
        }
        loadApplicationData();
      }
    } catch (err) {
      console.error("Failed to switch simulation role", err);
    }
  };

  // Sync data models
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dashboardMetrics, setDashboardMetrics] = useState({
    totalJobsScraped: 2487,
    highMatchJobs: 642,
    resumesTailored: 128
  });
  const [settings, setSettings] = useState<Settings | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  // Payment overlays
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [upgradeTier, setUpgradeTier] = useState<"pro" | "elite" | null>(null);
  const [planPrice, setPlanPrice] = useState(0);

  // Initial Boot loader
  useEffect(() => {
    checkAuthentication();
  }, []);

  // Reload models when authentication state succeeds
  useEffect(() => {
    if (isAuthenticated) {
      loadApplicationData();
    }
  }, [isAuthenticated]);

  // Read interactive simulated email callback triggers in the URL query parameters
  useEffect(() => {
    if (isAuthenticated) {
      const params = new URLSearchParams(window.location.search);
      const action = params.get("action");
      if (action === "renew") {
        const tier = params.get("tier") || "pro";
        alert(`🔔 Recalling checkout route from Email Notification!\nSetting account subscription to: ${tier.toUpperCase()}`);
        setActiveTab("Admin Panel");
        window.history.replaceState({}, document.title, "/");
      }
    }
  }, [isAuthenticated]);

  const checkAuthentication = async () => {
    setAuthLoading(true);
    try {
      const response = await authFetch("/api/auth/me");
      const data = await response.json();
      if (data.authenticated && data.user) {
        setIsAuthenticated(true);
        setSessionUser(data.user);
      } else {
        setIsAuthenticated(false);
        setSessionUser(null);
      }
    } catch (e) {
      console.error("Auth check failed", e);
    } finally {
      setAuthLoading(false);
    }
  };

  const loadApplicationData = async () => {
    try {
      // 1. Load subscription tier
      const subRes = await authFetch("/api/trpc/billing.getSubscription", {
        method: "POST",
        body: JSON.stringify({})
      });
      const subData = await subRes.json();
      setSubscription(subData);

      // 2. Load API settings
      const settingsRes = await authFetch("/api/trpc/settings.get", {
        method: "POST",
        body: JSON.stringify({})
      });
      const settingsData = await settingsRes.json();
      setSettings(settingsData);

      // 3. Load Jobs collections
      const jobsRes = await authFetch("/api/trpc/jobs.list", {
        method: "POST",
        body: JSON.stringify({ limit: 100 })
      });
      const jobsData = await jobsRes.json();
      setJobs(jobsData.jobs || []);

      // 4. Load Scraped dashboard metrics
      const metricsRes = await authFetch("/api/trpc/jobs.getDashboardMetrics", {
        method: "POST",
        body: JSON.stringify({})
      });
      const metricsData = await metricsRes.json();
      setDashboardMetrics({
        totalJobsScraped: metricsData.totalJobsScraped,
        highMatchJobs: metricsData.highMatchJobs,
        resumesTailored: metricsData.resumesTailored
      });

    } catch (err) {
      console.error("Failed to load application dataset", err);
    }
  };

  // Actions
  const handleTriggerScrape = async (url: string): Promise<any> => {
    const res = await authFetch("/api/sandbox/scrape", {
      method: "POST",
      body: JSON.stringify({ url })
    });
    const body = await res.json();
    if (res.status === 200 && body.success) {
      loadApplicationData();
    }
    return body;
  };

  const handleTriggerTailorResume = async (jobId: number, resumeContent?: string): Promise<Resume> => {
    const res = await authFetch("/api/trpc/resumes.generate", {
      method: "POST",
      body: JSON.stringify({ jobId, masterResume: resumeContent })
    });
    
    // Check if subscription check returned an error or limit lock
    if (res.status === 403) {
      const errBody = await res.json();
      throw new Error(errBody.error?.details || errBody.error?.message || "Feature Restricted on Free tier");
    }

    const body = await res.json();
    loadApplicationData();
    return body;
  };

  const fetchResumeForJob = async (jobId: number): Promise<Resume | null> => {
    const res = await authFetch("/api/trpc/resumes.getForJob", {
      method: "POST",
      body: JSON.stringify({ jobId })
    });
    if (res.status === 404) return null;
    return await res.json();
  };

  const handleUpdateResume = async (resumeId: number, content: string): Promise<any> => {
    const res = await authFetch("/api/trpc/resumes.update", {
      method: "POST",
      body: JSON.stringify({ resumeId, content })
    });
    return await res.json();
  };

  const handleSyncGoogleDoc = async (resumeId: number, fileName: string): Promise<string> => {
    const res = await authFetch("/api/trpc/resumes.syncToGoogleDocs", {
      method: "POST",
      body: JSON.stringify({ resumeId, fileName })
    });
    const body = await res.json();
    return body.googleDocsUrl;
  };

  const handleUpdateApiConfig = async (payload: { apifyToken?: string; llmApiKey?: string; llmProvider?: string }): Promise<any> => {
    const res = await authFetch("/api/trpc/settings.updateApiConfig", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    const body = await res.json();
    loadApplicationData();
    return body;
  };

  const handleUpdateProfile = async (payload: { backgroundSummary?: string; masterResume?: string }): Promise<any> => {
    const res = await authFetch("/api/trpc/settings.updateProfile", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    const body = await res.json();
    loadApplicationData();
    return body;
  };

  const handleUpdateAutomation = async (payload: { dailyScrapeEnabled?: boolean; dailyScrapeTime?: string }): Promise<any> => {
    const res = await authFetch("/api/trpc/settings.updateAutomation", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    const body = await res.json();
    loadApplicationData();
    return body;
  };

  const handleTestConnection = async (service: string): Promise<{ success: boolean; message: string }> => {
    const res = await authFetch("/api/trpc/settings.testConnection", {
      method: "POST",
      body: JSON.stringify({ service })
    });
    return await res.json();
  };

  const handleRequestOAuthSync = () => {
    window.location.href = `/api/oauth/authorize?redirect_uri=${encodeURIComponent(window.location.origin)}`;
  };

  const handleSignOut = async () => {
    try {
      await authFetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem("authToken");
    setIsAuthenticated(false);
    setSessionUser(null);
  };

  const handleSignOutAllDevices = async () => {
    try {
      await authFetch("/api/auth/logout-all", { method: "POST" });
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem("authToken");
    setIsAuthenticated(false);
    setSessionUser(null);
  };

  const handleResetSandboxMockData = async () => {
    const res = await authFetch("/api/sandbox/populate-mock", { method: "POST" });
    const body = await res.json();
    if (body.success) {
      loadApplicationData();
    }
  };

  const triggerSearchCrawlScraper = async () => {
    const res = await authFetch("/api/sandbox/scrape", {
      method: "POST",
      body: JSON.stringify({ url: "https://www.linkedin.com/jobs/search?keywords=Operations" })
    });
    
    if (res.status === 403) {
      const errBody = await res.json();
      alert(`⚠️ ${errBody.message || "Limit Reached"}`);
      return;
    }

    const body = await res.json();
    if (body.success) {
      loadApplicationData();
      setActiveTab("Job Matches");
    }
  };

  const handleCheckoutSelectedPlan = (tier: "pro" | "elite", price: number) => {
    setUpgradeTier(tier);
    setPlanPrice(price);
    setPaymentModalOpen(true);
  };

  const handleConfirmCapturedUpgrade = async (chargeId: string, tier: "pro" | "elite") => {
    const res = await authFetch("/api/trpc/billing.confirmPayment", {
      method: "POST",
      body: JSON.stringify({ chargeId, tier })
    });
    const body = await res.json();
    if (body.success) {
      loadApplicationData();
    }
  };

  const handleDowngrade = async () => {
    const status = confirm("Confirm you want to downgrade? Your premium tools will be scaled back.");
    if (status) {
      const res = await authFetch("/api/trpc/billing.downgradeToFree", {
        method: "POST",
        body: JSON.stringify({})
      });
      const body = await res.json();
      if (body.success) {
        loadApplicationData();
      }
    }
  };

  // Render Spinner during app wide boot checks
  if (authLoading) {
    return (
      <div className={`h-screen w-screen flex flex-col items-center justify-center transition-colors duration-300 ${darkMode ? "bg-[#0b0f19] text-slate-200" : "bg-[#F8FAFC] text-slate-800"}`}>
        <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <p className="text-xs font-sans text-slate-500">Booting CareerPilot systems...</p>
      </div>
    );
  }

  // Render visual Login Page if unauthorized
  if (!isAuthenticated) {
    const isAr = lang === "ar";
    
    const handleAuthSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError("");
      setAuthSuccessMsg("");

      if (authFormTab === "login") {
        if (!authEmail || !authPassword) {
          setAuthError(isAr ? "الرجاء إدخال البريد الإلكتروني وكلمة المرور." : "Please enter both your email address and password.");
          return;
        }
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: authEmail, password: authPassword })
          });
          const body = await res.json();
          if (res.status === 200 && body.success) {
            localStorage.setItem("authToken", body.token);
            setIsAuthenticated(true);
            setSessionUser(body.user);
          } else if (res.status === 403 && body.error === "UNVERIFIED_EMAIL") {
            setAuthError(isAr ? "بريدك الإلكتروني غير مؤكد. يرجى تأكيده بالضغط على زر تأكيد الحساب في صندوق الوارد المحاكي بالأسفل." : "Your email address is unverified. Please confirm it using the 'Verify Address' trigger inside simulated outbox logs below.");
          } else {
            setAuthError(body.error || (isAr ? "فشل تسجيل الدخول. أوراق الاعتماد غير صالحة." : "Authentication failed. Invalid login credentials."));
          }
        } catch (err) {
          setAuthError(isAr ? "فشل الاتصال بالخادم." : "Unable to reach the server workspace.");
        }
      } else if (authFormTab === "register") {
        if (!authName || !authEmail || !authPassword) {
          setAuthError(isAr ? "الرجاء تعبئة جميع الحقول المطلوبة." : "All registration parameters are required.");
          return;
        }
        if (!authConsent) {
          setAuthError(isAr ? "يجب عليك الموافقة صراحةً على سياسة الخصوصية وشروط الخدمة." : "You must explicitly accept the Privacy Policy and Terms of Service of CareerPilot Workspace.");
          return;
        }
        if (authPassword.length < 8) {
          setAuthError(isAr ? "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل." : "Password must be at least 8 characters long for corporate compliance.");
          return;
        }
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: authName, email: authEmail, password: authPassword, consentGiven: authConsent })
          });
          const body = await res.json();
          if (res.status === 200 && body.success) {
            setAuthSuccessMsg(isAr ? "تم إنشاء الحساب! تم إرسال رسالة تفعيل محاكاة بالأسفل." : "Account created successfully! A simulated verification email is populated in the sandbox below.");
            setAuthFormTab("login");
            setAuthPassword("");
          } else {
            setAuthError(body.error || (isAr ? "فشل التسجيل." : "Registration failed."));
          }
        } catch (err) {
          setAuthError(isAr ? "فشل الاتصال بالخادم." : "Server connection failure.");
        }
      } else if (authFormTab === "forgot_password") {
        if (!authEmail) {
          setAuthError(isAr ? "برجاء إدخال البريد الإلكتروني." : "Please input your email address.");
          return;
        }
        try {
          const res = await fetch("/api/auth/reset-password-request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: authEmail })
          });
          const body = await res.json();
          if (res.status === 200 && body.success) {
            setAuthSuccessMsg(isAr ? "إذا كان حسابك مسجلاً، فقد تم إرسال رابط استعادة محاكي أدناه." : "If matching, a simulated secure reset connection token is logged inside sandbox below.");
          } else {
            setAuthError(body.error || "Request failed.");
          }
        } catch (err) {
          setAuthError("Server communication error.");
        }
      } else if (authFormTab === "reset_confirm") {
        if (!authResetToken || !authNewPassword) {
          setAuthError(isAr ? "الرمز وكلمة المرور الجديدة مطلوبان." : "Token and new password parameters are required.");
          return;
        }
        if (authNewPassword.length < 8) {
          setAuthError(isAr ? "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل." : "New password must be at least 8 characters long.");
          return;
        }
        try {
          const res = await fetch("/api/auth/reset-password-confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: authResetToken, newPassword: authNewPassword })
          });
          const body = await res.json();
          if (res.status === 200 && body.success) {
            setAuthSuccessMsg(isAr ? "تم إعادة تعيين كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول." : "Password reset successful! You can now log in.");
            setAuthFormTab("login");
            setAuthPassword("");
            setAuthNewPassword("");
            setAuthResetToken("");
          } else {
            setAuthError(body.error || "Reset failed.");
          }
        } catch (err) {
          setAuthError("Server communication error.");
        }
      }
    };

    const handleSimulatedVerifyInApp = async (token: string) => {
      try {
        await fetch(`/api/auth/verify-email?token=${token}`);
        setAuthSuccessMsg(isAr ? "تم تأكيد البريد الإلكتروني بنجاح في الخلفية! يمكنك الدخول الآن." : "Simulated Email verified successfully in this workspace sandbox. You can now login!");
        setAuthFormTab("login");
        setAuthError("");
        loadSimulatedEmails();
      } catch (e) {
        console.error(e);
      }
    };

    const handleSimulatedResetInApp = (token: string) => {
      setAuthResetToken(token);
      setAuthFormTab("reset_confirm");
      setAuthSuccessMsg(isAr ? "تم التقاط رمز الاستعادة تلقائياً! يرجى إدخال كلمة المرور الجديدة بالأسفل." : "Security password reset token intercepted automatically! Set your new password below.");
      setAuthError("");
    };

    return (
      <div className={`min-h-screen ${darkMode ? "bg-[#0b0f19] text-white" : "bg-[#F8FAFC] text-slate-800"} flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white transition-colors duration-300`} dir={isAr ? "rtl" : "ltr"}>
        
        {/* TOP COMPACT LANGUAGE & THEME BAR */}
        <div className="w-full max-w-md flex justify-between items-center mb-4 px-1">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-[11px] font-extrabold">CP</div>
            <span className="font-display font-black text-sm tracking-tight text-indigo-600">CareerPilot</span>
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              className={`py-1 px-2.5 border rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                darkMode ? "bg-[#1f2937] border-[#374151] text-slate-200 hover:text-indigo-400" : "bg-white border-slate-200 text-slate-700 hover:text-indigo-600"
              }`}
            >
              <span>🌐</span> {isAr ? "English" : "العربية"}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`py-1 px-2 border rounded text-[10px] font-bold transition-all cursor-pointer ${
                darkMode ? "bg-[#1f2937] border-[#374151] text-slate-200 hover:text-indigo-400" : "bg-white border-slate-200 text-slate-700 hover:text-indigo-600"
              }`}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>

        {/* MAIN AUTHENTICATION CARD */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`border p-8 rounded-2xl max-w-md w-full shadow-lg relative overflow-hidden transition-colors duration-300 ${
            darkMode ? "bg-[#111827] border-[#1f2937]" : "bg-white border-slate-200"
          }`}
        >
          {/* Ambient blur backdrops */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl pointer-events-none rounded-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/5 blur-3xl pointer-events-none rounded-full" />

          {/* HEADINGS */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-display font-black tracking-tight">
              {authFormTab === "login" && (isAr ? "تسجيل الدخول" : "Sign In")}
              {authFormTab === "register" && (isAr ? "إنشاء حساب الجديد" : "Create Career Account")}
              {authFormTab === "forgot_password" && (isAr ? "نسيت كلمة المرور" : "Forgot Password")}
              {authFormTab === "reset_confirm" && (isAr ? "تعيين كلمة جديدة" : "Confirm Password Reset")}
            </h1>
            <p className={`text-xs mt-1.5 max-w-xs mx-auto ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              {isAr 
                ? "إدارة طلباتك المهنية والربط مع شبكة لينكد إن والذكاء الاصطناعي بنقرة واحدة."
                : "Continuous AI match-score audits, tailored resume builders, and automated GCC scraping metrics."}
            </p>
          </div>

          {/* ALERTS AND MESSAGES */}
          {authError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-lg font-medium flex gap-2">
              <span className="shrink-0">⚠️</span> 
              <span>{authError}</span>
            </div>
          )}

          {authSuccessMsg && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs rounded-lg font-medium flex gap-2">
              <span className="shrink-0">✓</span> 
              <span>{authSuccessMsg}</span>
            </div>
          )}

          {/* FORM VIEW CONTROLLER */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            
            {/* NAME INPUT (Registration only) */}
            {authFormTab === "register" && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">{isAr ? "الاسم الكامل" : "Full Name"}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">👤</span>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder={isAr ? "أحمد بن سلمان" : "Ahmed Al-Sudairy"}
                    className={`w-full py-2.5 pl-9 pr-3 text-xs rounded-lg border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-colors ${
                      darkMode ? "bg-[#1f2937] border-[#374151] text-white placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* EMAIL INPUT (Login, Register & Forgot Password workflows) */}
            {authFormTab !== "reset_confirm" && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">{isAr ? "البريد الإلكتروني" : "Email Address"}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">✉️</span>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="candidate@example.com"
                    className={`w-full py-2.5 pl-9 pr-3 text-xs rounded-lg border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-colors ${
                      darkMode ? "bg-[#1f2937] border-[#374151] text-white placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* PASSWORD INPUT (Login and Register only) */}
            {(authFormTab === "login" || authFormTab === "register") && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">{isAr ? "كلمة المرور" : "Password"}</label>
                  {authFormTab === "login" && (
                    <button
                      type="button"
                      onClick={() => { setAuthFormTab("forgot_password"); setAuthError(""); setAuthSuccessMsg(""); }}
                      className="text-[10px] font-semibold text-indigo-500 hover:text-indigo-400 cursor-pointer"
                    >
                      {isAr ? "نسيت كلمة المرور؟" : "Forgot Password?"}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">🔑</span>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={`w-full py-2.5 pl-9 pr-3 text-xs rounded-lg border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-colors ${
                      darkMode ? "bg-[#1f2937] border-[#374151] text-white placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* PASSWORD RESET CONFIRM INPUTS */}
            {authFormTab === "reset_confirm" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">{isAr ? "رمز استعادة الأمن" : "Security Reset Token"}</label>
                  <input
                    type="text"
                    required
                    value={authResetToken}
                    onChange={(e) => setAuthResetToken(e.target.value)}
                    placeholder="reset_..."
                    className={`w-full py-2.5 px-3 text-xs rounded-lg border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-colors ${
                      darkMode ? "bg-[#1f2937] border-[#374151] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">{isAr ? "كلمة المرور الجديدة" : "New Secure Password"}</label>
                  <input
                    type="password"
                    required
                    value={authNewPassword}
                    onChange={(e) => setAuthNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={`w-full py-2.5 px-3 text-xs rounded-lg border focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-colors ${
                      darkMode ? "bg-[#1f2937] border-[#374151] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* TERMS & PRIVACY EXPLICIT CONSENT (GDPR compliant checkbox) */}
            {authFormTab === "register" && (
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer mt-3">
                  <input
                    type="checkbox"
                    checked={authConsent}
                    onChange={(e) => setAuthConsent(e.target.checked)}
                    className="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className={`text-[11px] leading-relaxed select-none ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                    {isAr 
                      ? "أوافق صراحةً وعلى علم كامل بشروط الخدمة وسياسة الخصوصية الخاصة ببرنامج CareerPilot GCC."
                      : "I explicitly accept and consent to the GDPR Privacy Policy & Terms of Service for automated career profile handling."}
                  </span>
                </label>

                {/* Policy Expander */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowPolicies(!showPolicies)}
                    className="text-[10px] text-indigo-500 font-bold hover:underline cursor-pointer flex items-center gap-1"
                  >
                    📝 {showPolicies ? (isAr ? "إخفاء التفاصيل القانونية" : "Hide Privacy Policies") : (isAr ? "عرض الشروط وسياسة الخصوصية" : "Read Terms & Privacy Policy Details")}
                  </button>

                  {showPolicies && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className={`mt-2 p-3 rounded-lg text-[9px] leading-relaxed max-h-36 overflow-y-auto ${
                        darkMode ? "bg-[#1f2937] text-slate-400 border border-[#374151]" : "bg-slate-50 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <p className="font-bold mb-1">1. User Explicit Consent & Policy</p>
                      <p className="mb-2">Pursuant to standard safety and GDPR requirements, we collect explicit consent. Your details (including resumes, hashed data representations and matching statistics) are stored locally inside the sandbox in an encrypted database using secure AES-256 blocks. We trace your IP address and capture consent timestamps during registration.</p>
                      <p className="font-bold mb-1">2. GCC Legal Data Compliance</p>
                      <p className="mb-2 font-mono">Timestamp: {new Date().toISOString()} | Active Client Host: Local Sandbox</p>
                      <p className="font-bold mb-1">3. Privacy Rights</p>
                      <p>You reserve the right to revoke consent, purge and reset mock files, or logout of connect sessions across all devices completely from current database contexts.</p>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-lg text-white font-sans text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-indigo-500/15"
            >
              {authFormTab === "login" && (isAr ? "تم تسجيل الدخول" : "Sign In & Connect")}
              {authFormTab === "register" && (isAr ? "تأكيد التسجيل والموافقة" : "Verify & Complete Registration")}
              {authFormTab === "forgot_password" && (isAr ? "إرسال رابط الاستعادة" : "Request Reset Instructions")}
              {authFormTab === "reset_confirm" && (isAr ? "تأييد وحفظ كلمة المرور" : "Save Secure New Password")}
            </button>
          </form>

          {/* CHOOSE ROUTE LINK FOOTER */}
          <div className="mt-5 pt-4 border-t border-slate-100/10 text-center text-[11px] text-slate-500 flex justify-between">
            {authFormTab === "login" ? (
              <>
                <span>{isAr ? "ليس لديك حساب؟" : "New candidate?"}</span>
                <button
                  onClick={() => { setAuthFormTab("register"); setAuthError(""); setAuthSuccessMsg(""); }}
                  className="font-bold text-indigo-500 hover:text-indigo-400 cursor-pointer"
                >
                  {isAr ? "سجل حساباً صريحاً" : "Create GCC Account"}
                </button>
              </>
            ) : (
              <>
                <span>{isAr ? "لديك حساب بالفعل؟" : "Existing candidate?"}</span>
                <button
                  onClick={() => { setAuthFormTab("login"); setAuthError(""); setAuthSuccessMsg(""); }}
                  className="font-bold text-indigo-500 hover:text-indigo-400 cursor-pointer"
                >
                  {isAr ? "تسجيل الدخول هنا" : "Sign In"}
                </button>
              </>
            )}
          </div>
        </motion.div>

        {/* MOCK EMAIL OUTBOX AUDIT CONTAINER - BRILIANT TESTING GATEWAY */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-6 p-5 border rounded-2xl max-w-md w-full shadow-md transition-colors ${
            darkMode ? "bg-[#111827] border-[#1f2937]" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm">📬</span>
            <span className="text-xs font-bold tracking-tight uppercase text-indigo-500">
              {isAr ? "سجل تتبع الحسابات المحاكي" : "Simulated Outbox Audit Logs (MOCK)"}
            </span>
          </div>
          <p className={`text-[10px] leading-relaxed mb-4 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            {isAr
              ? "تفحص جميع رسائل تأكيد البريد واستعادة الكلمات الصادرة من الخادم محلياً. استخدمها لتخطي نظام الإرسال الخارجي وتأكيد حسابك أو تعديل كلمة المرور فوراً!"
              : "This container captures and intercept server-generated verification e-mails & tokens. Test workflows instantly by clicking the corresponding bypass triggers below!"}
          </p>

          {(simulatedEmails || []).length === 0 ? (
            <div className={`p-3 text-center text-[10px] rounded-lg border border-dashed ${darkMode ? "border-[#374151] text-slate-500" : "border-slate-200 text-slate-400"}`}>
              {isAr ? "لا توجد رسائل مسجلة حالياً. قم بإنشاء حساب أو طلب استعادة الكلمة للمشاهدة." : "No simulated emails found. Register a new account to trigger logs."}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto">
              {[...simulatedEmails].reverse().map((email, idx) => {
                const isVerify = email.subject.includes("Verify");
                const tokenMatch = email.actionUrl?.split("token=")[1];

                return (
                  <div key={idx} className={`p-3 rounded-lg border text-[10px] flex flex-col gap-1.5 ${
                    darkMode ? "bg-[#1f2937] border-[#374151]" : "bg-slate-50 border-slate-200"
                  }`}>
                    <div className="flex justify-between font-mono font-medium">
                      <span className="text-slate-400">To: {email.recipientEmail}</span>
                      <span className="text-indigo-400 text-[8px]">{new Date(email.sentAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 font-sans">{email.subject}</div>
                    
                    <div className="mt-1 flex gap-2 justify-end">
                      {isVerify && tokenMatch && (
                        <button
                          type="button"
                          onClick={() => handleSimulatedVerifyInApp(tokenMatch)}
                          className="py-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[9px] cursor-pointer shadow-sm transition-all"
                        >
                          ⚡ {isAr ? "تأكيد بريد الحساب" : "Click to Verify Address"}
                        </button>
                      )}
                      {!isVerify && tokenMatch && (
                        <button
                          type="button"
                          onClick={() => handleSimulatedResetInApp(tokenMatch)}
                          className="py-1 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded text-[9px] cursor-pointer shadow-sm transition-all"
                        >
                          ⚡ {isAr ? "تحديث الكلمة فوراً" : "Click to Reset Password"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col md:flex-row font-sans selection:bg-blue-500 selection:text-white transition-colors duration-300 ${
      darkMode ? "bg-[#0b0f19] text-slate-100" : "bg-[#F8FAFC] text-slate-800"
    }`} dir={lang === "ar" ? "rtl" : "ltr"}>
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className="w-full md:w-64 bg-gradient-to-b from-[#0B1229] to-[#12224A] bg-[#0B1229] text-white border-r border-slate-800/50 flex flex-col justify-between shrink-0 transition-colors duration-300 md:h-screen sticky top-0">
        
        {/* Top items */}
        <div className="space-y-5">
          <div className="p-5 border-b border-slate-800/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-display font-extrabold text-white text-sm shadow-xs">
                <Send className="w-4 h-4 text-white rotate-45 transform -translate-x-0.5" />
              </div>
              <span className="font-display font-black text-base tracking-tight text-white">CareerPilot</span>
            </div>
            
            {/* Mobile menu icon */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="p-1.5 border border-slate-700 bg-slate-800/50 text-slate-350 rounded-lg md:hidden focus:outline-none transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links switcher */}
          <nav className={`px-3 space-y-1 md:block ${mobileMenuOpen ? "block" : "hidden"}`}>
            {[
              { name: "Dashboard", label: t.dashboard, icon: LayoutDashboard },
              { name: "Workspace Records", label: lang === "ar" ? "السجلات والمهام" : "Workspace Records", icon: ClipboardList },
              { name: "Job Matches", label: t.jobMatches, icon: Briefcase, badge: jobs.filter(j => j.score >= 70).length },
              { name: "Reports", label: t.reports, icon: FileText },
              { name: "Settings", label: t.settings, icon: SettingsIcon },
              { name: "Plans & Pricing", label: t.pricing, icon: DollarSign },
              ...((["admin", "super admin", "manager"].includes((sessionUser?.role || "").toLowerCase())) ? [{ name: "Admin Panel", label: t.adminPanel, icon: ShieldCheck }] : [])
            ].map((tab, idx) => {
              const active = activeTab === tab.name;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    active 
                      ? "bg-blue-600 text-white font-extrabold border-l-2 border-blue-450 shadow-sm" 
                      : "text-slate-400 hover:bg-slate-800/30 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <tab.icon className={`w-4 h-4 ${active ? "text-white" : "text-slate-400"}`} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && tab.badge > 0 && (
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold px-1.5 py-0.5 rounded text-[9.5px] font-mono leading-none">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Upgrade to Pro Sidebar Card exactly like screenshot 1 */}
          {(!subscription || subscription.tier === "free") && (
            <div className={`mx-3 p-4 bg-slate-800/40 border border-slate-700/60 rounded-xl space-y-3 text-slate-300 md:block ${mobileMenuOpen ? "block" : "hidden"}`}>
              <div className="space-y-0.5 text-left">
                <h4 className="text-[10.5px] font-black text-white uppercase tracking-wider font-display">Upgrade to Pro</h4>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-normal">
                  Unlock automated scraping, workspace backups & reports.
                </p>
              </div>
              <button
                onClick={() => setActiveTab("Plans & Pricing")}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] rounded-lg shadow-xs transition-colors cursor-pointer uppercase tracking-wider"
              >
                Upgrade to Pro
              </button>
            </div>
          )}
        </div>

        {/* Security Audit Switchers & Bilingual Selector Block */}
        <div className={`p-4 border-t border-slate-800/50 bg-[#070b18] space-y-3 shrink-0 md:block ${mobileMenuOpen ? "block" : "hidden"}`}>
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block font-mono text-left">
              {t.simulationControls}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setLang(lang === "en" ? "ar" : "en")}
                className="flex-1 py-1.5 px-2 bg-slate-800/50 hover:bg-slate-800 text-slate-300 border border-slate-700/60 rounded text-[9.5px] font-black tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1"
                title={t.toggleLangBtn}
              >
                <span>🌐</span> {lang === "en" ? "العربية" : "English"}
              </button>
              <button
                onClick={handleToggleRoleSwitch}
                className={`flex-1 py-1.5 px-2 border rounded text-[9.5px] font-black tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  sessionUser?.role === "admin" 
                    ? "bg-blue-900/40 border-blue-800/70 text-blue-400 hover:bg-blue-900/60" 
                    : "bg-amber-900/30 border-amber-800/50 text-amber-400 hover:bg-amber-900/50"
                }`}
                title={sessionUser?.role === "admin" ? t.roleAdmin : t.roleNormal}
              >
                <span>👤</span> {sessionUser?.role === "admin" ? "Admin" : "User"}
              </button>
            </div>
          </div>

          {/* User profile details context card & Sign out */}
          <div className="pt-2.5 border-t border-slate-800/60 space-y-3">
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-full border border-blue-800/50 bg-blue-950 text-blue-400 flex items-center justify-center font-bold font-display shadow-inner">
                {sessionUser?.name ? sessionUser.name.split(" ").map(w => w[0]).join("").slice(0, 2) : "RS"}
              </div>
              <div className="min-w-0 flex-1 text-left">
                <span className="text-xs font-black text-white block truncate">{sessionUser?.name || "Rohit Sharma"}</span>
                <span className="text-[10px] text-slate-400 font-bold block truncate capitalize">
                  {subscription?.tier === "pro" || subscription?.tier === "elite" ? "Premium Plan" : "Free Plan"}
                </span>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="w-full py-2 border border-slate-800 hover:bg-[#ef4444]/10 text-slate-400 hover:text-red-400 rounded-lg flex items-center justify-center gap-2 font-black text-[10.5px] transition-all cursor-pointer shadow-2xs"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" /> {t.signOut}
            </button>
          </div>
        </div>

      </aside>

      {/* CORE WORKSPACE CONTENT AND SWITCH PANEL */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-screen custom-scrollbar">
        
        <AnimatePresence mode="wait">
          {activeTab === "Dashboard" && (
            <motion.div 
              key="Dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <DashboardComponent
                metrics={dashboardMetrics}
                recentJobs={jobs.slice(0, 5).map(j => ({ id: j.id, jobTitle: j.jobTitle, company: j.company, score: j.score, postedDate: j.postedDate }))}
                subscription={subscription || { id: 1, userId: 1, tier: "free", status: "active", currentPeriodStart: "", currentPeriodEnd: "", tapChargeId: "", createdAt: "" }}
                setActiveTab={setActiveTab}
                onScrapeTrigger={triggerSearchCrawlScraper}
                onPopulateMock={handleResetSandboxMockData}
                lang={lang}
                jobs={jobs}
              />
            </motion.div>
          )}

          {activeTab === "Job Matches" && (
            <motion.div 
              key="JobMatches"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full"
            >
              <JobListComponent
                jobs={jobs}
                onTriggerScrape={handleTriggerScrape}
                onTriggerTailor={handleTriggerTailorResume}
                fetchResumeForJob={fetchResumeForJob}
                onUpdateResume={handleUpdateResume}
                onSyncGoogleDoc={handleSyncGoogleDoc}
                setActiveTab={setActiveTab}
                lang={lang}
              />
            </motion.div>
          )}

          {activeTab === "Reports" && (
            <motion.div 
              key="Reports"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <ReportsComponent lang={lang} />
            </motion.div>
          )}

          {activeTab === "Settings" && settings && (
            <motion.div 
              key="Settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SettingsComponent
                settings={settings}
                onUpdateApiConfig={handleUpdateApiConfig}
                onUpdateProfile={handleUpdateProfile}
                onUpdateAutomation={handleUpdateAutomation}
                onTestConnection={handleTestConnection}
                onOAuthSyncTrigger={handleRequestOAuthSync}
                lang={lang}
              />
            </motion.div>
          )}

          {activeTab === "Plans & Pricing" && subscription && (
            <motion.div 
              key="Pricing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <PricingComponent
                subscription={subscription}
                onSelectPlan={handleCheckoutSelectedPlan}
                onDowngrade={handleDowngrade}
                lang={lang}
              />
            </motion.div>
          )}

          {activeTab === "Workspace Records" && (
            <motion.div 
              key="CandidateRecords"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <CandidateRecords 
                token={localStorage.getItem("authToken") || ""} 
                lang={lang} 
              />
            </motion.div>
          )}

          {activeTab === "Admin Panel" && ["admin", "super admin", "manager"].includes((sessionUser?.role || "").toLowerCase()) && (
            <motion.div 
              key="AdminPanel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <AdminPanel 
                currentSubscription={subscription || { tier: "free", status: "inactive", currentPeriodEnd: "" }} 
                onRefreshParent={loadApplicationData} 
                lang={lang}
                token={localStorage.getItem("authToken") || ""}
                currentUserRole={sessionUser?.role || "User"}
              />
            </motion.div>
          )}

          {activeTab === "Admin Panel" && !["admin", "super admin", "manager"].includes((sessionUser?.role || "").toLowerCase()) && (
            <motion.div 
              key="AccessDenied"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto text-center p-8 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4 my-12"
            >
              <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-full text-rose-600 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="font-display font-extrabold text-slate-900 text-sm">{t.accessRestricted}</h2>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">{t.accessRestrictedDesc}</p>
              <button 
                onClick={() => setActiveTab("Dashboard")}
                className="py-2 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg cursor-pointer transition-colors"
              >
                {t.dashboard}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* PCI DSS SECURE TAP CHECKOUT MODAL OVERLAY */}
      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        tier={upgradeTier}
        price={planPrice}
        onConfirmCallback={handleConfirmCapturedUpgrade}
      />

    </div>
  );
}
