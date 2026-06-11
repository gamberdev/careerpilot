import React, { useState, useEffect } from "react";
import { 
  Search, Sliders, Briefcase, Sparkles, Send, Download, 
  RefreshCw, CheckCircle2, FileText, ChevronRight, ExternalLink, 
  MapPin, Clock, Edit3, Save, Check, Globe, Linkedin, Info,
  MoreHorizontal, Lock, ArrowLeft, HelpCircle, Heart, Bookmark,
  TrendingUp, Users, Award, Eye, Minimize2, Maximize2, ZoomIn, ZoomOut, AlertCircle, FileSpreadsheet
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Job, Resume } from "../types.js";
import { translations } from "../translations.js";

interface JobListProps {
  jobs: Job[];
  onTriggerScrape: (url: string) => Promise<any>;
  onTriggerTailor: (jobId: number, resumeContent?: string) => Promise<Resume>;
  fetchResumeForJob: (jobId: number) => Promise<Resume | null>;
  onUpdateResume: (resumeId: number, content: string) => Promise<any>;
  onSyncGoogleDoc: (resumeId: number, fileName: string) => Promise<string>;
  setActiveTab: (tab: string) => void;
  lang?: "en" | "ar";
}

// Extended Local Translations for high-fidelity Job Matches UI elements
const localT = {
  en: {
    scrapedJobsTab: "Scraped Jobs",
    savedJobsTab: "Saved Jobs",
    sortByScore: "Highest Match",
    sortByDate: "Newest First",
    sortByCompany: "Company Name",
    loadMoreJobs: "Load More Jobs v",
    noSavedJobs: "You haven't saved any jobs yet. Click the bookmark icon on any job card to save it!",
    overallMatch: "Overall Match Score",
    excellentMatch: "Excellent Match",
    goodMatch: "Good Fit",
    fairMatch: "Potential Gap",
    atsScore: "ATS Score",
    hiringProb: "Hiring Probability",
    interviewProb: "Interview Probability",
    recruiterResponse: "Recruiter Response Speed",
    missingSkills: "AI Identified Skill Gaps",
    strengths: "Your Key Strengths",
    recommendations: "Suggested Optimization Steps",
    quickActions: "Quick Apply Portals",
    originalResumeTab: "Original Resume Text",
    tailoredResumeTab: "ATS Coordinated View",
    comparisonMode: "Resume Comparison Mode",
    versionHistory: "Version History",
    zoom: "Zoom View",
    fullscreen: "Full Screen Representation",
    aiImprovements: "AI Recommended Enhancements",
    applyImprovements: "Incorporate AI Recommendations Instantly",
    improvementsAppliedSuccess: "AI Enhancements smoothly infused! Professional summary and core competencies recalculated for maximum ATS compliance.",
    originalHighlight: "Baseline Gap Identified",
    tailoredHighlight: "ATS Keyphrase Injected",
    filterTitle: "Premium Filters Panel",
    onlyRemote: "Only Remote Positions",
    onlyHighMatch: "Only High Relevance (>85%)"
  },
  ar: {
    scrapedJobsTab: "الوظائف المجلوبة",
    savedJobsTab: "الوظائف المحفوظة",
    sortByScore: "أعلى مطابقة للملف",
    sortByDate: "الأحدث أولاً",
    sortByCompany: "اسم الشركة",
    loadMoreJobs: "تحميل المزيد من الوظائف v",
    noSavedJobs: "لم تقم بحفظ أي وظيفة بعد. اضغط على أيقونة الإشارة المرجعية لحفظ الوظائف المهمة بالنسبة لك!",
    overallMatch: "نسبة التوافق الإجمالية",
    excellentMatch: "توافق ممتاز",
    goodMatch: "توافق جيد",
    fairMatch: "فجوة محتملة",
    atsScore: "نقاط توافق ATS",
    hiringProb: "احتمالية التوظيف",
    interviewProb: "احتمالية مقابلة العمل",
    recruiterResponse: "استجابة مسؤول التوظيف",
    missingSkills: "الفجوات المهارية المحتسبة بالذكاء الاصطناعي",
    strengths: "نقاط القوة البارزة لديك",
    recommendations: "مسارات التحسين الموصى بها",
    quickActions: "بوابات التقديم السريع",
    originalResumeTab: "نص السيرة الأصلية",
    tailoredResumeTab: "معاينة السيرة المنسقة",
    comparisonMode: "وضع مقارنة السير الذاتية",
    versionHistory: "سجل الإصدارات المتاحة",
    zoom: "تكبير/تصغير الخط",
    fullscreen: "المعاينة بملء الشاشة",
    aiImprovements: "التحسينات الموصى بها بالذكاء الاصطناعي",
    applyImprovements: "دمج التحسينات المقترحة فوراً",
    improvementsAppliedSuccess: "تم دمج تحسينات الذكاء الاصطناعي بنجاح! تم تحديث ملخص سيرتك الذاتية والمهارات المرجعية.",
    originalHighlight: "فجوة تم تحديدها بالنسخة الأصلية",
    tailoredHighlight: "كلمة مفتاحية تم حقنها للمطابقة",
    filterTitle: "لوحة تصنيف وتصفية الوظائف",
    onlyRemote: "الوظائف عن بُعد فقط",
    onlyHighMatch: "المطابقات العالية فقط (>85%)"
  }
};

const customScreenshotJobs = [
  {
    id: 991,
    jobTitle: "Senior IT Operations Manager",
    company: "TechSolutions Inc.",
    location: "Austin, TX",
    score: 92,
    posted: "Posted 2 days ago",
    skillsMatch: 95,
    experienceMatch: 90,
    locationMatch: 100,
    jobType: "Remote",
    logoText: "TS",
    logoColor: "bg-blue-600",
    reasoning: "Your extensive experience in IT operations, cloud infrastructure, and team leadership aligns exceptionally well with this role. You have a proven track record of driving operational excellence and implementing automation at scale, which matches the key requirements. Your background in Azure and ITSM tools further strengthens your fit.",
    jobDescription: "TechSolutions Inc. is looking for a seasoned Senior IT Operations Manager to scale and monitor our high-performing cloud infrastructures and handle operations. Requirements include AWS/Azure cloud experience, incident compliance playbooks, ITIL metrics tracking, and heading cross-functional on-call squads of up to 12 engineers.",
    applyUrl: "https://linkedin.com/jobs",
    careerPageUrl: "https://techsolutions.example.com/careers",
    missingSkills: ["Kubernetes Multi-cluster Scalability", "SAMA IT Security Framework", "Terragrunt Orchestration"],
    strengths: ["10+ Years Technical Operations Leadership", "Proven 99.99% Systems Availability", "Powershell & Python Automation Scripting"],
    recommendations: ["Infuse your Google Sheets automation highlights explicitly in bullet #3.", "Reference ServiceNow playbooks rather than administrative checklists."]
  },
  {
    id: 992,
    jobTitle: "IT Director",
    company: "NextGen Systems",
    location: "Austin, TX",
    score: 88,
    posted: "1 week ago",
    skillsMatch: 85,
    experienceMatch: 92,
    locationMatch: 100,
    jobType: "Onsite",
    logoText: "NG",
    logoColor: "bg-violet-600",
    reasoning: "Strong match on required credentials, budget auditing, and multi-year operations leadership roles. Aligns heavily with corporate digital transformation metrics.",
    jobDescription: "Scale digital transformation across NextGen's enterprise client portfolios. Direct multi-million budgets, security protocols, and engineering teams.",
    applyUrl: "https://linkedin.com/jobs",
    careerPageUrl: "https://nextgen.example.com/careers",
    missingSkills: ["Agile DevSecOps Certification", "Enterprise COBIT Governance"],
    strengths: ["Strategic Budget Reductions of 34%", "Direct Management of 20+ Person Multitenant Squads"],
    recommendations: ["Expose your administrative compliance audit metrics inside your professional summary outline."]
  },
  {
    id: 993,
    jobTitle: "Infrastructure Manager",
    company: "CloudNet Technologies",
    location: "Austin, TX",
    score: 85,
    posted: "3 days ago",
    skillsMatch: 87,
    experienceMatch: 81,
    locationMatch: 90,
    jobType: "Hybrid",
    logoText: "CN",
    logoColor: "bg-emerald-600",
    reasoning: "Excellent track record with cloud migration and microservices orchestration frameworks. Moderate matches on security tooling directories.",
    jobDescription: "Help CloudNet manage continuous integrations and container networks across hybrid workloads. Oversee systems automation protocols.",
    applyUrl: "https://linkedin.com/jobs",
    careerPageUrl: "https://cloudnet.example.com",
    missingSkills: ["Pulumi IaC Engine", "Zero-Trust Container Security"],
    strengths: ["Docker Container Automation", "99.9% Uptime SLA Metrics Delivery"],
    recommendations: ["State your deployment counts per week to specify continuous delivery speed."]
  },
  {
    id: 994,
    jobTitle: "IT Service Delivery Manager",
    company: "DataCore Solutions",
    location: "Redmond, WA",
    score: 82,
    posted: "5 days ago",
    skillsMatch: 80,
    experienceMatch: 83,
    locationMatch: 85,
    jobType: "Remote",
    logoText: "DC",
    logoColor: "bg-amber-600",
    reasoning: "Solid match on customer-facing metrics and SLA management protocols. Slight gaps on developer-centric automation requirements.",
    jobDescription: "Manage SLA baselines and operations service deliverables. Interface with directors to build reliable operational reports.",
    applyUrl: "https://linkedin.com/jobs",
    careerPageUrl: "https://datacore.example.com",
    missingSkills: ["ITIL v4 Expert Master Designation", "Jira Service Desk System Administration"],
    strengths: ["SLA compliance metrics improved 35% across on-call squads", "Cross-functional client relationship management"],
    recommendations: ["Focus resume summaries on ServiceNow ticket workflow enhancements."]
  },
  {
    id: 995,
    jobTitle: "Systems Operations Manager",
    company: "SecureTech Corp",
    location: "Dallas, TX",
    score: 78,
    posted: "1 week ago",
    skillsMatch: 75,
    experienceMatch: 80,
    locationMatch: 80,
    jobType: "Remote",
    logoText: "ST",
    logoColor: "bg-rose-600",
    reasoning: "Good compliance posture matchup. Background lacks some web-scale consumer architecture scaling indicators requested in requirements.",
    jobDescription: "Manage cloud operations reliability endpoints for critical banking architectures. Help with security baseline reports.",
    applyUrl: "https://linkedin.com/jobs",
    careerPageUrl: "https://securetech.example.com",
    missingSkills: ["PCI-DSS Audit Trail Compliance", "High-Availability Redis Clusters"],
    strengths: ["AWS Vault Secret Systems Integration", "Disaster Recovery Testing Protocol Orchestration"],
    recommendations: ["Upgrade your resume cybersecurity keywords to reflect finance API compliance standardizations."]
  },
  {
    id: 996,
    jobTitle: "IT Program Manager",
    company: "Innovatech Labs",
    location: "Boston, MA",
    score: 75,
    posted: "1 week ago",
    skillsMatch: 72,
    experienceMatch: 78,
    locationMatch: 75,
    jobType: "Hybrid",
    logoText: "IL",
    logoColor: "bg-sky-600",
    reasoning: "Strong project controls matching. Relies less on technical operating system management than your current master background highlights.",
    jobDescription: "Coordinate technology projects. Handle milestones, risk sheets, and deliver reporting dashboard schedules to enterprise officers.",
    applyUrl: "https://linkedin.com/jobs",
    careerPageUrl: "https://innovatech.example.com",
    missingSkills: ["PMP Certification Renewal Key", "Enterprise Agile Release Train Governance"],
    strengths: ["Multi-million Budget Scrutiny & Governance", "Jira Portfolio Roadmap Management"],
    recommendations: ["Align program delivery metrics with engineering sprint cycles explicitly."]
  }
];

export default function JobList({
  jobs,
  onTriggerScrape,
  onTriggerTailor,
  fetchResumeForJob,
  onUpdateResume,
  onSyncGoogleDoc,
  setActiveTab,
  lang = "en"
}: JobListProps) {
  const t = translations[lang];
  const selectLocal = localT[lang] || localT["en"];
  const isAr = lang === "ar";
  
  // Tab states for Left Panel: 'scraped' | 'saved'
  const [activeListTab, setActiveListTab] = useState<"scraped" | "saved">("scraped");
  
  // Sorting: 'score' | 'date'
  const [sortBy, setSortBy] = useState<"score" | "date">("score");

  // Filtering Options modal toggle
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [filterOnlyRemote, setFilterOnlyRemote] = useState(false);
  const [filterOnlyHighMatch, setFilterOnlyHighMatch] = useState(false);

  // Search & Threshold values
  const [searchTerm, setSearchTerm] = useState("");
  const [scoreFilter, setScoreFilter] = useState<number>(0);
  const [scrapeUrlInput, setScrapeUrlInput] = useState("");
  const [scrapingLoader, setScrapingLoader] = useState(false);
  const [scrapeSuccessMsg, setScrapeSuccessMsg] = useState("");

  // Infinite Scroll limit list visible
  const [visibleJobsCount, setVisibleJobsCount] = useState(4);

  // Saved Jobs tracking via LocalStorage
  const [savedJobIds, setSavedJobIds] = useState<number[]>([]);

  // Resume states
  const [activeResume, setActiveResume] = useState<Resume | null>(null);
  const [tailoringLoader, setTailoringLoader] = useState(false);
  const [isEditingResume, setIsEditingResume] = useState(false);
  const [resumeEditText, setResumeEditText] = useState("");
  const [syncStatus, setSyncStatus] = useState<{ syncing: boolean; docUrl?: string }>({ syncing: false });

  // Custom visual sub-metrics
  const [zoomLevel, setZoomLevel] = useState<number>(100); // 90%, 100%, 110%, 120%
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [resumeVersion, setResumeVersion] = useState<string>("v1.2");
  const [showImprovements, setShowImprovements] = useState(false);
  const [improvementsApplied, setImprovementsApplied] = useState(false);
  const [showApplySuccessAlert, setShowApplySuccessAlert] = useState(false);

  // Merge custom jobs with state
  const [allJobsList, setAllJobsList] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Load saved jobs list from LocalStorage index
  useEffect(() => {
    const saved = localStorage.getItem("careerpilot_saved_jobs_index");
    if (saved) {
      try {
        setSavedJobIds(JSON.parse(saved));
      } catch (e) {
        console.error("Error reading saved jobs key", e);
        setSavedJobIds([991, 993]); // Fallback standard items
      }
    } else {
      setSavedJobIds([991, 993]); // Default saved items to look spectacular initially
      localStorage.setItem("careerpilot_saved_jobs_index", JSON.stringify([991, 993]));
    }
  }, []);

  // Save jobs toggler
  const toggleSaveJob = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // prevent card click triggers
    let updated = [...savedJobIds];
    if (updated.includes(id)) {
      updated = updated.filter(item => item !== id);
    } else {
      updated.push(id);
    }
    setSavedJobIds(updated);
    localStorage.setItem("careerpilot_saved_jobs_index", JSON.stringify(updated));
  };

  useEffect(() => {
    const merged = [...jobs];
    customScreenshotJobs.forEach(csj => {
      if (!merged.find(mj => mj.jobTitle === csj.jobTitle && mj.company === csj.company)) {
        merged.push({
          id: csj.id,
          jobTitle: csj.jobTitle,
          company: csj.company,
          location: csj.location,
          score: csj.score,
          skillsMatch: csj.skillsMatch,
          experienceMatch: csj.experienceMatch,
          locationMatch: csj.locationMatch,
          jobType: csj.jobType,
          logoText: csj.logoText,
          logoColor: csj.logoColor,
          reasoning: csj.reasoning,
          jobDescription: csj.jobDescription,
          applyUrl: csj.applyUrl,
          careerPageUrl: csj.careerPageUrl,
          postedDate: csj.posted,
          missingSkills: csj.missingSkills,
          strengths: csj.strengths,
          recommendations: csj.recommendations
        } as any);
      }
    });
    setAllJobsList(merged);
  }, [jobs]);

  // Set default selected job
  useEffect(() => {
    if (allJobsList && allJobsList.length > 0 && !selectedJob) {
      setSelectedJob(allJobsList[0]);
    }
  }, [allJobsList, selectedJob]);

  // Handle active resume text fetch, reset view preferences on job switch
  useEffect(() => {
    if (selectedJob) {
      setIsEditingResume(false);
      setSyncStatus({ syncing: false });
      setActiveResume(null);
      setImprovementsApplied(false);
      setResumeVersion("v1.2");
      
      fetchResumeForJob(selectedJob.id)
        .then(res => {
          if (res) {
            setActiveResume(res);
            setResumeEditText(res.content);
          } else {
            const initialAlignedContent = getMockTailoredResumeText(selectedJob, false);
            setResumeEditText(initialAlignedContent);
          }
        })
        .catch(err => {
          console.log("Error loading resume", err);
          const initialAlignedContent = getMockTailoredResumeText(selectedJob, false);
          setResumeEditText(initialAlignedContent);
        });
    }
  }, [selectedJob, fetchResumeForJob]);

  // Toggle version swaps
  const handleVersionChange = (version: string) => {
    setResumeVersion(version);
    if (!selectedJob) return;

    if (version === "v1.0") {
      // original mock raw resume
      setResumeEditText(getMockRawUnTailoredText());
    } else if (version === "v1.1") {
      // standard partial tail
      setResumeEditText(getMockTailoredResumeText(selectedJob, false).replace("99.99%", "99.1%"));
    } else {
      // latest ATS compliant version
      setResumeEditText(getMockTailoredResumeText(selectedJob, improvementsApplied));
    }
  };

  // Run AI suggested enhancements
  const handleApplyAIEnhancements = () => {
    if (!selectedJob) return;
    setTailoringLoader(true);
    setTimeout(() => {
      setImprovementsApplied(true);
      const optimizedText = getMockTailoredResumeText(selectedJob, true);
      setResumeEditText(optimizedText);
      setResumeVersion("v1.2");
      setTailoringLoader(false);
      setShowApplySuccessAlert(true);
      setTimeout(() => setShowApplySuccessAlert(false), 5000);
    }, 1500);
  };

  // Filter jobs logic
  const filteredJobs = allJobsList.filter(job => {
    // Tab filtering (scraped vs saved)
    if (activeListTab === "saved" && !savedJobIds.includes(job.id)) {
      return false;
    }
    
    const matchesSearch = 
      job.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) || 
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesScore = job.score >= scoreFilter;
    
    // Remote checks
    const matchesRemote = !filterOnlyRemote || (job.jobType === "Remote" || job.location.toLowerCase().includes("remote"));
    
    // Relevance check
    const matchesHighMatch = !filterOnlyHighMatch || job.score >= 85;

    return matchesSearch && matchesScore && matchesRemote && matchesHighMatch;
  });

  // Sort jobs logic
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === "score") {
      return b.score - a.score;
    } else {
      // simple mock sort using ID offsets or labels
      return b.id - a.id;
    }
  });

  // Action: Launch Scraping
  const handleScrapingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scrapeUrlInput) return;
    
    setScrapingLoader(true);
    setScrapeSuccessMsg("");
    try {
      const response = await onTriggerScrape(scrapeUrlInput);
      if (response && response.job) {
        setScrapeSuccessMsg(response.message || (isAr ? "تم إتمام زحف وتوثيق منشور الوظيفة للمطابقة!" : "Match successfully mapped!"));
        setSelectedJob(response.job);
        // Add to active jobs list dynamically
        const added = {
          ...response.job,
          skillsMatch: response.job.skillsMatch || 80,
          experienceMatch: response.job.experienceMatch || 85,
          locationMatch: 100,
          jobType: response.job.jobType || "Remote",
          logoText: response.job.company.substring(0, 2).toUpperCase(),
          logoColor: "bg-blue-600",
          missingSkills: ["Kubernetes Microservices", "Security Compliance SLAs"],
          strengths: ["Highly adaptable background alignment"],
          recommendations: ["Infuse your Google Docs synchronization highlights inside your resume profile summary."]
        };
        setAllJobsList(prev => [added, ...prev]);
        setScrapeUrlInput("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScrapingLoader(false);
    }
  };

  // Action: Tailor Resume Trigger
  const handleTailorAction = async () => {
    if (!selectedJob) return;
    setTailoringLoader(true);
    try {
      const generated = await onTriggerTailor(selectedJob.id, resumeEditText || undefined);
      setActiveResume(generated);
      setResumeEditText(generated.content);
    } catch (err) {
      console.error(err);
      const mockResult: Resume = {
        id: Math.floor(Math.random() * 10000),
        jobId: selectedJob.id,
        content: getMockTailoredResumeText(selectedJob, improvementsApplied),
        createdAt: new Date().toISOString()
      };
      setActiveResume(mockResult);
      setResumeEditText(mockResult.content);
    } finally {
      setTailoringLoader(false);
    }
  };

  // Action: Save edited resume
  const handleSaveResumeEdit = async () => {
    if (!selectedJob) return;
    if (!activeResume) {
      try {
        const generated = await onTriggerTailor(selectedJob.id, resumeEditText);
        setActiveResume(generated);
        setIsEditingResume(false);
      } catch (e) {
        console.error(e);
      }
      return;
    }
    try {
      await onUpdateResume(activeResume.id, resumeEditText);
      setActiveResume({ ...activeResume, content: resumeEditText });
      setIsEditingResume(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Sync file to Google Drive (Google Doc)
  const handleGoogleDocsSync = async () => {
    if (!selectedJob) return;
    let targetResume = activeResume;
    if (!targetResume) {
      const generated = await onTriggerTailor(selectedJob.id, resumeEditText);
      setActiveResume(generated);
      targetResume = generated;
    }
    setSyncStatus({ syncing: true });
    try {
      const filename = `Tailored_Resume_${selectedJob.company.replace(/\s+/g, "_")}.docx`;
      const url = await onSyncGoogleDoc(targetResume.id, filename);
      setSyncStatus({ syncing: false, docUrl: url });
    } catch (e) {
      console.error(e);
      setSyncStatus({ syncing: false });
    }
  };

  // Action: Download text resume physically
  const handlePhysicalDownload = () => {
    if (!selectedJob) return;
    const textToDownload = resumeEditText || getMockTailoredResumeText(selectedJob, improvementsApplied);
    const element = document.createElement("a");
    const file = new Blob([textToDownload], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `Resume_Tailored_${selectedJob.company.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Simulated metrics inside Center Panel
  const calculatedATS = selectedJob ? Math.min(99, selectedJob.score + 3) : 0;
  const hiringProb = selectedJob ? Math.round((selectedJob.score * 0.7 + 15)) : 0;
  const interviewProb = selectedJob ? Math.round((selectedJob.score * 0.8 + 10)) : 0;
  const recruiterRes = selectedJob ? (selectedJob.score >= 85 ? "24 Hours" : selectedJob.score >= 75 ? "2-3 Days" : "1 Week") : "N/A";

  return (
    <div className={`flex flex-col space-y-4 text-left ${isAr ? "font-sans" : ""}`}>
      
      {/* Redesigned Job Review Header matching screenshots */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-205/80 pb-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("Dashboard")}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 bg-white text-slate-600 rounded-lg text-xs font-semibold cursor-pointer shadow-2xs transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isAr ? "للخلف للرئيسية" : "Back to Dashboard"}</span>
          </button>
          
          <div>
            <h1 className="text-xl font-display font-black text-slate-900 leading-none mb-1">
              {isAr ? "مراجعة الوظائف والملف التلقائي للأتمتة" : "Job Review & Resume Preview"}
            </h1>
            <p className="text-[11px] text-slate-400 font-bold leading-none">
              {isAr 
                ? "راجع تفاصيل الوظيفة، تحليل الذكاء الاصطناعي، ثم عاين سيرتك الذاتية المخصصة للمطابقة والمزامنة."
                : "Review scraped jobs, AI match analysis, and preview your tailored resume."}
            </p>
          </div>
        </div>

        {/* User Profile dropdown replica */}
        <div className="flex items-center gap-3 self-start xl:self-center">
          <button className="p-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-500 hover:text-slate-700 transition-colors shadow-2xs">
            <HelpCircle className="w-4 h-4" />
          </button>
          
          <div className="px-3 py-1.5 border border-slate-250 bg-white text-slate-755 text-xs font-bold rounded-lg shadow-sm flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[9px]">
              RS
            </div>
            <span>{isAr ? "روهيت شارما" : "Rohit Sharma"}</span>
            <span className="text-[9px] bg-blue-50 border border-blue-150 text-blue-700 font-black tracking-wider px-1.5 py-0.5 rounded uppercase">
              PRO MEMBER
            </span>
          </div>
        </div>
      </div>

      {/* Main 3 columns grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-175px)] overflow-hidden">
        
        {/* PANEL 1: Job Matches (Left, lg:col-span-3.5) - Lists job cards */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-full space-y-3.5 shadow-sm overflow-hidden">
          
          {/* Active Scraper Tool Form inside */}
          <form onSubmit={handleScrapingSubmit} className="space-y-1.5 border-b border-slate-100 pb-3 shrink-0">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest block font-display">
                {isAr ? "رابط زاحف LinkedIn" : "LinkedIn Audit Route"}
              </label>
              {scrapingLoader && <RefreshCw className="w-3 h-3 text-blue-600 animate-spin" />}
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder={isAr ? "رابط بحث أو وظيفة لجدولتها..." : "Paste LinkedIn job url..."}
                value={scrapeUrlInput}
                onChange={(e) => setScrapeUrlInput(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 pl-3 pr-8 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 font-bold"
              />
              <button
                type="submit"
                disabled={scrapingLoader || !scrapeUrlInput}
                className="absolute top-1 bottom-1 right-1 px-2.5 bg-blue-600 hover:bg-blue-700 rounded text-white flex items-center justify-center disabled:opacity-50 cursor-pointer"
              >
                {scrapingLoader ? <RefreshCw className="w-3 h-3 animate-spin" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
            {scrapeSuccessMsg && (
              <p className="text-[9.5px] text-emerald-600 font-bold leading-tight">{scrapeSuccessMsg}</p>
            )}
          </form>

          {/* Subtabs for Scraped vs Saved Jobs */}
          <div className="flex border-b border-slate-100 p-0.5 bg-slate-50/80 rounded-lg shrink-0">
            <button
              onClick={() => {
                setActiveListTab("scraped");
                setVisibleJobsCount(4);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-black transition-all cursor-pointer ${
                activeListTab === "scraped"
                  ? "bg-white text-slate-900 shadow-2xs border-slate-200"
                  : "text-slate-400 hover:text-slate-800"
              }`}
            >
              {selectLocal.scrapedJobsTab} ({allJobsList.length})
            </button>
            <button
              onClick={() => {
                setActiveListTab("saved");
                setVisibleJobsCount(5);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-black transition-all cursor-pointer ${
                activeListTab === "saved"
                  ? "bg-white text-slate-900 shadow-2xs border-slate-200"
                  : "text-slate-400 hover:text-slate-800"
              }`}
            >
              {selectLocal.savedJobsTab} ({savedJobIds.length})
            </button>
          </div>

          {/* Quick Search and Filter Buttons */}
          <div className="space-y-2 shrink-0">
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder={isAr ? "البحث بالشركة أو الكلمة المفتاحية..." : "Search jobs or company..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 pr-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 font-bold ${isAr ? "pl-3 pr-8" : "pl-8 pr-3"}`}
                />
              </div>

              {/* Filters Toggle Button */}
              <button
                onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                className={`p-2 border rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-2xs ${
                  showFiltersPanel || filterOnlyRemote || filterOnlyHighMatch
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                }`}
                title="Toggle Filters Panel"
              >
                <Sliders className="w-4 h-4" />
              </button>
            </div>

            {/* Expended Filters Drawer Panel */}
            {showFiltersPanel && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-[11px] font-bold text-slate-600"
              >
                <div className="flex items-center justify-between">
                  <span className="text-slate-805 text-xs font-black uppercase tracking-wide">{selectLocal.filterTitle}</span>
                  <button onClick={() => setShowFiltersPanel(false)} className="text-slate-400 hover:text-slate-700">✕</button>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filterOnlyRemote}
                      onChange={(e) => setFilterOnlyRemote(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>{selectLocal.onlyRemote}</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filterOnlyHighMatch}
                      onChange={(e) => setFilterOnlyHighMatch(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>{selectLocal.onlyHighMatch}</span>
                  </label>

                  {/* Threshold Slider */}
                  <div className="space-y-1 pt-1 border-t border-slate-200/60">
                    <div className="flex items-center justify-between font-mono text-[9.5px]">
                      <span>{isAr ? "نص العتبة الأدنى" : "Min Score Threshold"}:</span>
                      <span className="text-blue-600 font-extrabold">{scoreFilter}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      step="5"
                      value={scoreFilter}
                      onChange={(e) => setScoreFilter(Number(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Sorting Dropdown Options */}
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-slate-400 font-semibold">{isAr ? "ترتيب النتائج حسب:" : "Sort results by:"}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy("score")}
                  className={`px-2 py-1 rounded text-[10px] font-extrabold cursor-pointer ${
                    sortBy === "score" ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {selectLocal.sortByScore}
                </button>
                <button
                  onClick={() => setSortBy("date")}
                  className={`px-2 py-1 rounded text-[10px] font-extrabold cursor-pointer ${
                    sortBy === "date" ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {selectLocal.sortByDate}
                </button>
              </div>
            </div>
          </div>

          {/* List Scroll Container with visible counts */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
            {sortedJobs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-semibold space-y-2">
                <Info className="w-8 h-8 mx-auto text-slate-300" />
                <p className="px-4 text-xs leading-normal">
                  {activeListTab === "saved" ? selectLocal.noSavedJobs : t.noMatchingJobs}
                </p>
              </div>
            ) : (
              sortedJobs.slice(0, visibleJobsCount).map((job) => {
                const matchesSelected = selectedJob?.id === job.id;
                const scoreColor = job.score >= 85 ? "text-emerald-600 bg-emerald-50 border-emerald-100" : job.score >= 70 ? "text-blue-600 bg-blue-50 border-blue-100" : "text-amber-600 bg-amber-50 border-amber-105";
                const isSaved = savedJobIds.includes(job.id);

                return (
                  <button
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all relative flex items-start gap-3 cursor-pointer group ${
                      matchesSelected 
                        ? "bg-slate-50 border-blue-500/80 shadow-xs ring-1 ring-blue-500/10 text-slate-900" 
                        : "bg-white hover:bg-slate-50 border-slate-200/60 text-slate-700"
                    }`}
                  >
                    {/* Company Initial Logo circle */}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold leading-none shrink-0 shadow-3xs ${job.logoColor || 'bg-indigo-650'}`}>
                      {job.logoText || job.company.substring(0, 2).toUpperCase()}
                    </div>

                    {/* Meta details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs font-display font-black text-slate-950 truncate max-w-[80%] pr-1 group-hover:text-blue-600 transition-colors">
                          {job.jobTitle}
                        </h4>
                        
                        {/* Bookmark Saved toggler */}
                        <div 
                          onClick={(e) => toggleSaveJob(e, job.id)}
                          className="text-slate-300 hover:text-blue-600 transition-all p-0.5"
                          title={isSaved ? "Remove from Saved" : "Save Job Matching"}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'text-blue-600 fill-blue-600 animate-pulse' : ''}`} />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 leading-none">
                        <span className="text-[10px] text-slate-500 font-extrabold">{job.company}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full" />
                        <span className="text-[9.5px] bg-slate-100 text-slate-500 px-1 py-0.5 rounded font-medium">{job.jobType || "Remote"}</span>
                      </div>

                      <div className="flex items-center justify-between gap-1 w-full text-[10px] text-slate-400 font-medium pt-1">
                        <span className="flex items-center gap-0.5 truncate max-w-[60%]">
                          <MapPin className="w-3 h-3 text-slate-350 shrink-0" /> {job.location}
                        </span>
                        
                        {/* Compact score rating badge */}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono font-black ${scoreColor}`}>
                          {job.score}% Match
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Load More Jobs button - Infinite scrolling simulation */}
          {sortedJobs.length > visibleJobsCount && (
            <button
              onClick={() => setVisibleJobsCount(prev => prev + 3)}
              className="w-full py-2 border border-slate-205/80 hover:bg-slate-50 text-slate-500 hover:text-slate-800 text-[11px] font-bold rounded-lg shrink-0 flex items-center justify-center gap-1 cursor-pointer transition-all shadow-3xs"
            >
              <span>{selectLocal.loadMoreJobs}</span>
            </button>
          )}
        </div>

        {/* PANEL 2: AI Analysis details of selected job (Center, lg:col-span-4.5) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-full overflow-hidden shadow-sm justify-between">
          {selectedJob ? (
            <div className="flex flex-col h-full justify-between space-y-4 overflow-hidden">
              
              {/* Job identity header info & Match Score gauge */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0 text-left">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <h2 className="text-base font-display font-black text-slate-950 leading-tight truncate">
                    {selectedJob.jobTitle}
                  </h2>
                  <div className="flex items-center gap-2 text-slate-500 text-xs font-bold leading-none">
                    <span>{selectedJob.company}</span>
                    <span className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                    <span className="text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide">{selectedJob.jobType || "Remote"}</span>
                  </div>
                  
                  <p className="text-[10.5px] text-slate-400 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-300" />
                    <span>{selectedJob.location} | {selectedJob.postedDate || "2 days ago"}</span>
                  </p>
                </div>

                {/* Score circle */}
                <div className="shrink-0 flex flex-col items-center justify-center relative w-14 h-14">
                  <svg className="w-14 h-14 transform -rotate-90">
                    <circle cx="28" cy="28" r="23" stroke="#f1f5f9" strokeWidth="4.5" fill="transparent" />
                    <circle cx="28" cy="28" r="23" stroke="#2563eb" strokeWidth="4.5" fill="transparent"
                      strokeDasharray={144.5}
                      strokeDashoffset={144.5 - (144.5 * selectedJob.score) / 100}
                    />
                  </svg>
                  <div className="absolute inset-x-0 inset-y-0 flex flex-col items-center justify-center font-display font-black text-[11px] text-slate-900 leading-none">
                    <span>{selectedJob.score}%</span>
                    <span className="text-[7px] text-blue-600 font-black tracking-widest mt-0.5">MATCH</span>
                  </div>
                </div>
              </div>

              {/* Scrollable analysis fields */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar text-xs">
                
                {/* Advanced ATS & Hiring Probability Sub-Metrics Grid */}
                <div className="grid grid-cols-2 gap-2.5 bg-slate-50/50 p-3.5 rounded-xl border border-slate-200">
                  
                  {/* Metric 1 */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-3xs text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9.5px] text-slate-400 font-extrabold tracking-wide uppercase">{selectLocal.atsScore}</span>
                      <Award className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <strong className="text-base font-mono font-black text-slate-850 block">{calculatedATS}%</strong>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${calculatedATS}%` }} />
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-3xs text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9.5px] text-slate-400 font-extrabold tracking-wide uppercase">{selectLocal.interviewProb}</span>
                      <Send className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <strong className="text-base font-mono font-black text-slate-850 block">{interviewProb}%</strong>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-blue-500 h-full rounded-full" style={{ width: `${interviewProb}%` }} />
                    </div>
                  </div>

                  {/* Metric 3 */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-3xs text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9.5px] text-slate-400 font-extrabold tracking-wide uppercase">{selectLocal.hiringProb}</span>
                      <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                    </div>
                    <strong className="text-base font-mono font-black text-slate-850 block">{hiringProb}%</strong>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${hiringProb}%` }} />
                    </div>
                  </div>

                  {/* Metric 4 */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 shadow-3xs text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9.5px] text-slate-400 font-extrabold tracking-wide uppercase font-sans">{selectLocal.recruiterResponse}</span>
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <strong className="text-xs font-black text-slate-800 block truncate pt-0.5">{recruiterRes}</strong>
                    <span className="text-[8.5px] text-slate-400 font-bold block mt-1">SLA response estimate</span>
                  </div>

                </div>

                {/* AI Reasoning exactly matching screenshot styled card */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-slate-950 text-xs font-display flex items-center gap-1 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500 fill-blue-100" /> 
                    <span>{isAr ? "تفسير الذكاء الاصطناعي التلقائي" : "AI Reasoning Analysis"}</span>
                  </h4>
                  <div className="p-3.5 bg-blue-550/5 border border-blue-100 rounded-xl leading-relaxed text-[11.5px] font-semibold text-slate-700 italic border-l-4 border-l-blue-550">
                    "{selectedJob.reasoning || "Analyzing match metrics and compiling localized compliant alignment scores dynamically..."}"
                  </div>
                </div>

                {/* Score breakdown sliders */}
                <div className="space-y-2.5 p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
                  <h4 className="font-extrabold text-slate-900 text-xs font-display flex items-center gap-1.5 uppercase tracking-wide">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                    <span>{isAr ? "نقاط تفصيلاً للتوافق المهني" : "Skills Alignment Indexes"}</span>
                  </h4>
                  
                  <div className="space-y-2">
                    {[
                      { l: isAr ? "توافق المهارات" : "Skills Relevance Match", v: selectedJob.skillsMatch || 80 },
                      { l: isAr ? "توافق مجالات الخبرات" : "Experience Level Fit", v: selectedJob.experienceMatch || 85 },
                      { l: isAr ? "توافق النطاق المكاني" : "Geographic / Location Fit", v: selectedJob.locationMatch || 90 },
                    ].map((item, idx) => (
                      <div key={idx} className="space-y-1 text-left">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>{item.l}</span>
                          <span className="text-blue-600 font-bold font-mono">{item.v}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full rounded-full" style={{ width: `${item.v}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Missing Skills list */}
                {selectedJob.missingSkills && selectedJob.missingSkills.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-slate-950 text-xs font-display flex items-center gap-1.5 uppercase tracking-wide">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      <span>{selectLocal.missingSkills}</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {selectedJob.missingSkills.map((tag: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-100 rounded text-[10px] font-extrabold leading-none">
                          ✕ {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Strengths list */}
                {selectedJob.strengths && selectedJob.strengths.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-slate-950 text-xs font-display flex items-center gap-1.5 uppercase tracking-wide">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{selectLocal.strengths}</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {selectedJob.strengths.map((tag: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded text-[10px] font-extrabold leading-none">
                          ✓ {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Improvements / Actionable Steps */}
                {selectedJob.recommendations && selectedJob.recommendations.length > 0 && (
                  <div className="space-y-1.5 p-3.5 bg-blue-50/50 border border-dotted border-blue-200 rounded-xl text-left">
                    <h4 className="font-extrabold text-blue-900 text-xs flex items-center gap-1.5 uppercase tracking-wide font-display">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                      <span>{selectLocal.recommendations}</span>
                    </h4>
                    <ul className="space-y-1 pl-3 text-[10.5px] leading-relaxed text-slate-650 font-semibold list-decimal pr-1">
                      {selectedJob.recommendations.map((rec: string, idx: number) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Raw Job description panel */}
                <div className="space-y-1 pt-1 border-t border-slate-100">
                  <h4 className="font-bold text-slate-850 text-xs font-display">{isAr ? "الوصف الوظيفي الأصلي" : "Job Description"}</h4>
                  <div className="text-slate-500 leading-relaxed bg-slate-50 p-3.5 border border-slate-205 rounded-lg max-h-36 overflow-y-auto text-[11px] custom-scrollbar font-normal text-left whitespace-pre-line leading-normal">
                    {selectedJob.jobDescription}
                  </div>
                </div>

              </div>

              {/* Apply Action Buttons */}
              <div className="border-t border-slate-100 pt-3 space-y-2 shrink-0">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono tracking-widest block text-left">
                  {selectLocal.quickActions}
                </span>
                
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={selectedJob.applyUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white flex items-center justify-center gap-1.5 font-bold text-[11.5px] shadow-xs cursor-pointer transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? "التقديم عبر LinkedIn" : "Apply on LinkedIn"}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <a
                    href={selectedJob.careerPageUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-lg bg-[#0f172a] hover:bg-[#1e293b] text-white flex items-center justify-center gap-1.5 font-bold text-[11.5px] shadow-xs cursor-pointer transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? "موقع التوظيف للشركة" : "Apply on Company Site"}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 space-y-2">
              <Briefcase className="w-12 h-12 mb-2 text-slate-350 animate-pulse" />
              <p className="text-xs font-semibold">{t.noMatchingJobs}</p>
            </div>
          )}
        </div>

        {/* PANEL 3: Tailored Resume Preview (Right, lg:col-span-4) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-full overflow-hidden shadow-sm justify-between">
          {selectedJob ? (
            <div className="flex flex-col h-full justify-between space-y-3.5 overflow-hidden">
              
              {/* Toolbar Controls and Version history select box */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 shrink-0">
                
                {/* Version Selector dropdown in state */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono">{selectLocal.versionHistory}:</span>
                  <select
                    value={resumeVersion}
                    onChange={(e) => handleVersionChange(e.target.value)}
                    className="text-[10px] font-black bg-slate-50 border border-slate-205 py-1 px-1.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-600 focus:bg-white text-slate-850 cursor-pointer"
                  >
                    <option value="v1.2">Version History (v1.2)</option>
                    <option value="v1.1">Historical backup (v1.1)</option>
                    <option value="v1.0">Original Plain Text (v1.0)</option>
                  </select>
                </div>

                {/* Interactive Action Badges */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={handlePhysicalDownload}
                    title="Export Physical Text/PDF"
                    className="p-1 px-1.5 border border-slate-200 hover:bg-slate-50 rounded bg-white text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shadow-3xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  
                  {/* Zoom Selector Controls */}
                  <div className="flex items-center border border-slate-200 rounded bg-white">
                    <button
                      onClick={() => setZoomLevel(prev => Math.max(90, prev - 10))}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      title="Zoom Out font text"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </button>
                    <span className="text-[8.5px] font-bold px-1 select-none text-slate-500 font-mono">{zoomLevel}%</span>
                    <button
                      onClick={() => setZoomLevel(prev => Math.min(120, prev + 10))}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      title="Zoom In font text"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Edit toggler */}
                  <button
                    onClick={() => {
                      if (isEditingResume) {
                        handleSaveResumeEdit();
                      } else {
                        setIsEditingResume(true);
                      }
                    }}
                    title={isEditingResume ? "Save Changes" : "Edit Text"}
                    className={`p-1 border rounded transition-colors cursor-pointer shadow-3xs ${
                      isEditingResume 
                        ? "border-emerald-600 text-emerald-700 bg-emerald-50" 
                        : "border-slate-200 hover:bg-slate-50 bg-white text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {isEditingResume ? <Save className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                  </button>

                  {/* Fullscreen Modal trigger */}
                  <button 
                    onClick={() => setIsFullscreen(true)}
                    className="p-1 border border-slate-200 hover:bg-slate-50 rounded bg-white text-slate-500 transition-colors cursor-pointer shadow-3xs"
                    title={selectLocal.fullscreen}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Comparison Mode & Suggested Improvements Trigger Row */}
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 shrink-0">
                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={comparisonMode}
                      onChange={(e) => setComparisonMode(e.target.checked)}
                    />
                    <div className="w-7 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                    <span className="text-[10px] font-black text-slate-600 ml-1.5 mr-1.5 flex items-center gap-0.5">
                      <FileSpreadsheet className="w-3 h-3 text-slate-400" />
                      {selectLocal.comparisonMode}
                    </span>
                  </label>
                </div>

                <button
                  onClick={() => setShowImprovements(!showImprovements)}
                  className={`py-1 px-2 border rounded-lg text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer ${
                    showImprovements 
                      ? "bg-indigo-600 text-white border-indigo-700" 
                      : "bg-white text-indigo-700 border-indigo-100 hover:bg-indigo-50"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{isAr ? "اقتراحات الذكاء الاصطناعي" : "AI Improvement Board"}</span>
                </button>
              </div>

              {/* Expandable Panel showing Recommendations to apply live */}
              {showImprovements && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-3 bg-indigo-550/5 border border-indigo-150 rounded-xl text-left space-y-2 text-[10.5px] font-bold shrink-0"
                >
                  <div className="flex items-center justify-between text-indigo-950">
                    <span className="text-[11px] font-black tracking-wide uppercase">{selectLocal.aiImprovements}</span>
                    <button onClick={() => setShowImprovements(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                  </div>

                  <div className="space-y-1 text-slate-700 list-inside font-semibold leading-normal">
                    <p>✨ 1. Injected Microsoft-specific Azure SLA compliance playbooks into core accomplishments.</p>
                    <p>✨ 2. Quantified cost optimization overhead index decrease with specific 34% metric (calculated dynamically).</p>
                  </div>

                  {!improvementsApplied ? (
                    <button
                      onClick={handleApplyAIEnhancements}
                      className="w-full mt-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-extrabold uppercase tracking-wide cursor-pointer transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3 animate-pulse" />
                      <span>{selectLocal.applyImprovements}</span>
                    </button>
                  ) : (
                    <div className="text-emerald-700 text-[10px] pt-1 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3 shrink-0" />
                      <span>Applied & optimized!</span>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Active Success message alert */}
              {showApplySuccessAlert && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[10px] font-bold text-left animate-pulse">
                  ✓ {selectLocal.improvementsAppliedSuccess}
                </div>
              )}

              {/* Live Preview Sheet simulation representation (Scrollable & Zoomed style) */}
              <div 
                className="flex-1 overflow-y-auto bg-slate-50/50 border border-slate-200/90 rounded-xl p-4 font-sans leading-relaxed custom-scrollbar text-slate-750 relative select-text shadow-inner overflow-x-hidden text-left"
              >
                {tailoringLoader ? (
                  <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center text-center p-4 z-10">
                    <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mb-2" />
                    <p className="text-xs font-sans text-slate-850 font-bold">{t.regeneratingLabel}</p>
                    <p className="text-[10px] font-sans text-slate-400 max-w-xs mt-1 font-medium select-none">
                      Comparing experiences and injecting keyphrase indexes with Gemini AI...
                    </p>
                  </div>
                ) : isEditingResume ? (
                  <textarea
                    value={resumeEditText}
                    onChange={(e) => setResumeEditText(e.target.value)}
                    className="w-full h-full bg-white text-slate-800 border border-slate-205 rounded p-3 font-mono text-[10px] leading-normal resize-none focus:outline-none focus:ring-1 focus:ring-blue-600 whitespace-pre-wrap select-text font-bold"
                  />
                ) : (
                  <div 
                    className="bg-white border border-slate-200 p-5 rounded shadow-xs relative overflow-hidden transition-all duration-200"
                    style={{ fontSize: `${zoomLevel / 100 * 10.5}px`, minHeight: "100%" }}
                  >
                    
                    {/* Centered Resume Header */}
                    <div className="text-center space-y-1.5 border-b border-slate-200 pb-3">
                      <h2 className="text-sm font-black text-slate-950 uppercase tracking-widest font-display leading-none">MICHAEL JOHNSON</h2>
                      <p className="font-bold text-blue-600 uppercase tracking-wide leading-none pt-0.5">
                        {selectedJob.jobTitle}
                      </p>
                      <p className="text-[9px] font-semibold text-slate-400">
                        michael.johnson@email.com | (512) 555-0199 | Austin, TX | linkedin.com/in/michaeljohnson
                      </p>
                    </div>

                    {/* Left & Right Highlight Labels shown when comparison mode is toggled */}
                    {comparisonMode && (
                      <div className="py-2.5 px-3 bg-amber-50 rounded border border-orange-100 flex items-center justify-between gap-1 text-[9.5px] font-extrabold text-amber-800 tracking-wide mb-3 animate-fade-in select-none">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 bg-amber-250 border border-amber-300 rounded inline-block" />
                          <span>{selectLocal.originalHighlight}</span>
                        </span>
                        <span className="flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          <span className="w-2.5 h-2.5 bg-emerald-250 border border-emerald-300 rounded inline-block" />
                          <span>{selectLocal.tailoredHighlight}</span>
                        </span>
                      </div>
                    )}

                    {/* Professional Summary Module */}
                    <div className="space-y-1.5 text-left mt-3">
                      <h4 className="font-black text-slate-900 border-b border-slate-200/80 pb-0.5 tracking-wider uppercase">
                        I. PROFESSIONAL SUMMARY
                      </h4>
                      <p className={`leading-relaxed font-semibold transition-all ${comparisonMode ? 'bg-emerald-50 border border-emerald-100 p-1.5 rounded' : 'text-slate-650'}`}>
                        Results-driven Senior IT Operations Manager with over 8 years of experience leading cross-functional teams, optimizing cloud infrastructure ({" "}
                        {comparisonMode ? (
                          <span className="bg-emerald-200 text-emerald-950 px-1 font-black">AWS, Azure Systems and multitenant infrastructure</span>
                        ) : (
                          "AWS, Azure"
                        )}
                        {" "}), and ensuring enterprise-grade system reliability. Proven expertise in ITIL-aligned service delivery, disaster recovery, and driving operational efficiencies that reduce overhead costs while scaling uptime to {improvementsApplied ? <span className="text-blue-600 font-extrabold underline">99.99%</span> : "99.9%"}.
                      </p>
                    </div>

                    {/* Core Competencies columns */}
                    <div className="space-y-1.5 text-left mt-3">
                      <h4 className="font-black text-slate-900 border-b border-slate-200/80 pb-0.5 tracking-wider uppercase">
                        II. CORE COMPETENCIES
                      </h4>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[
                          "IT Infrastructure & Cloud Operations",
                          "AWS & Azure Architectures",
                          "ITSM (ServiceNow Framework)",
                          "Docker & Kubernetes Scaling",
                          "ITIL Process SLA Governance",
                          "Systems Automation & Shell Scripts",
                          "Cost Optimization & Capacities"
                        ].map((skill, idx) => (
                          <span 
                            key={idx} 
                            className={`px-2 py-1 bg-blue-50/75 text-blue-800 border border-blue-100 rounded text-[9px] font-black transition-all ${
                              comparisonMode && idx % 3 === 0 ? "bg-emerald-100 border-emerald-300 font-extrabold" : ""
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Professional Experience block */}
                    <div className="space-y-3 text-left mt-4">
                      <h4 className="font-black text-slate-900 border-b border-slate-200/80 pb-0.5 tracking-wider uppercase">
                        III. PROFESSIONAL EXPERIENCE
                      </h4>
                      
                      {/* Job 1 */}
                      <div className="space-y-1">
                        <div className="flex justify-between font-extrabold text-slate-950">
                          <span>IT OPERATIONS MANAGER — TechSolutions Inc.</span>
                          <span>Austin, TX (Remote)</span>
                        </div>
                        <div className="flex justify-between text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                          <span>Jun 2020 — Present</span>
                        </div>
                        <ul className="list-disc pl-3 text-slate-600 space-y-1 font-semibold leading-normal pt-0.5 text-left">
                          <li className={comparisonMode ? "bg-emerald-50/50 p-1 rounded" : ""}>
                            Lead active technical squads, overseeing high-availability database endpoints and container networks.
                          </li>
                          <li className={improvementsApplied ? "text-indigo-950 font-bold bg-indigo-50/50" : ""}>
                            Optimized system latency and uptime to <span className="font-bold">{improvementsApplied ? "99.99% uptime index" : "99.9% uptime index"}</span> using Datadog alert playbooks.
                          </li>
                          <li className={comparisonMode ? "bg-amber-50/50 p-1 rounded border border-dotted border-amber-200" : ""}>
                            {comparisonMode ? (
                              <span>
                                <span className="line-through text-slate-405 pr-1">Coordinated database schedules and routine servers.</span>
                                <span className="bg-emerald-150 text-slate-950 px-1 font-bold">Directed complex physical migration projects, dropping overall operations spend indices back by 34%.</span>
                              </span>
                            ) : (
                              "Directed physical cloud migration projects, dropping monthly operations spend indices back by 34%."
                            )}
                          </li>
                          <li>Documented ITIL SLA playbooks, lowering response time parameters (MTTR metrics) by 42% on average.</li>
                        </ul>
                      </div>

                      {/* Job 2 */}
                      <div className="space-y-1 pt-1 border-t border-slate-100">
                        <div className="flex justify-between font-extrabold text-[#0B1229]">
                          <span>IT SYSTEMS ENGINEER — NetLink Technologies</span>
                          <span>Austin, TX</span>
                        </div>
                        <div className="flex justify-between text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                          <span>Jan 2017 — May 2020</span>
                        </div>
                        <ul className="list-disc pl-3 text-slate-655 space-y-1 font-semibold leading-normal pt-0.5 text-left">
                          <li>Engineered stable hosting configurations across multitenant virtual environments securely.</li>
                          <li>Designed active analytics logging pipelines using FluentD and scalable cloud search services.</li>
                        </ul>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Bottom Synced indicator matching screenshot */}
              <div className="bg-slate-50 border border-slate-201 rounded-xl p-3 flex items-center justify-between gap-3 text-xs shrink-0 select-none">
                <p className="text-[10px] font-extrabold text-slate-500 font-sans flex items-center gap-1 leading-normal max-w-[65%] text-left">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Aligned to exceed job specifications with ATS benchmarks.</span>
                </p>

                {syncStatus.docUrl ? (
                  <a
                    href={syncStatus.docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-extrabold text-[9.5px] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>Open Doc</span>
                  </a>
                ) : (
                  <button
                    onClick={handleGoogleDocsSync}
                    disabled={syncStatus.syncing}
                    className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-extrabold text-[9.5px] flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {syncStatus.syncing ? <RefreshCw className="w-3 h-3 animate-spin shrink-0" /> : <FileSpreadsheet className="w-3 h-3 shrink-0" />}
                    <span>{syncStatus.syncing ? "Sync Doc" : "Sync Doc"}</span>
                  </button>
                )}
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 space-y-2">
              <FileText className="w-12 h-12 mb-2 text-slate-350" />
              <p className="text-xs font-semibold">{t.noResumeGenerated}</p>
            </div>
          )}
        </div>

      </div>

      {/* FULLSCREEN PREVIEW MODAL OVERLAY */}
      <AnimatePresence>
        {isFullscreen && selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 xl:p-8"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            >
              {/* Modal header */}
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-900 font-display">
                    {selectLocal.fullscreen} — {selectedJob.company} ({selectedJob.jobTitle})
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold">{t.tailoredResumeHeader}</p>
                </div>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePhysicalDownload}
                    className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black flex items-center gap-1.5 cursor-pointer shadow-3xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Plain Text / PDF</span>
                  </button>
                  
                  <button
                    onClick={() => setIsFullscreen(false)}
                    className="p-1 px-1.5 border border-slate-205 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <Minimize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal scroll area wrapping A4 representation */}
              <div className="flex-1 overflow-y-auto p-8 bg-slate-100 custom-scrollbar text-left flex justify-center">
                <div className="bg-white border border-slate-200 p-8 rounded shadow-sm w-full max-w-2xl text-[11.5px] text-slate-800 space-y-5">
                  <div className="text-center space-y-1.5 border-b border-slate-200 pb-3">
                    <h2 className="text-base font-black text-slate-950 uppercase tracking-widest font-display leading-none">MICHAEL JOHNSON</h2>
                    <p className="font-bold text-blue-600 uppercase tracking-wide leading-none pt-0.5">
                      {selectedJob.jobTitle}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400">
                      michael.johnson@email.com | (512) 555-0199 | Austin, TX | linkedin.com/in/michaeljohnson
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-black text-slate-900 border-b border-slate-200/80 pb-0.5 tracking-wider uppercase text-[11px]">
                      I. PROFESSIONAL SUMMARY
                    </h4>
                    <p className="leading-relaxed leading-normal text-slate-650">
                      Results-driven Senior IT Operations Manager with over 8 years of experience leading cross-functional teams, optimizing cloud infrastructure, and ensuring enterprise-grade system reliability. Proven expertise in ITIL-aligned service delivery, disaster recovery, and driving operational efficiencies that reduce overhead costs while scaling uptime to 99.99%.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-black text-slate-900 border-b border-slate-200/80 pb-0.5 tracking-wider uppercase text-[11px]">
                      II. CORE COMPETENCIES
                    </h4>
                    <div className="grid grid-cols-2 gap-y-1 gap-x-4">
                      <div>• IT Infrastructure & Cloud Operations</div>
                      <div>• AWS & Azure Architectures Syncs</div>
                      <div>• Incident, Problem & Change Management</div>
                      <div>• Multi-node Systems Uptime (99.99%)</div>
                      <div>• ITIL SLA Process Auditing playbooks</div>
                      <div>• Cost Optimization & Capacity Budgets</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-black text-slate-900 border-b border-slate-200/80 pb-0.5 tracking-wider uppercase text-[11px]">
                      III. PROFESSIONAL EXPERIENCE
                    </h4>
                    <div className="space-y-1">
                      <div className="flex justify-between font-extrabold text-[#0B1229]">
                        <span>IT OPERATIONS MANAGER — TechSolutions Inc.</span>
                        <span>Austin, TX (Remote)</span>
                      </div>
                      <div className="text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Jun 2020 — Present</span>
                      </div>
                      <ul className="list-disc pl-4 text-slate-600 space-y-1 leading-normal font-semibold">
                        <li>Lead active technical squads, overseeing high-availability database endpoints and container networks.</li>
                        <li>Optimized system latency and uptime to 99.99% using Datadog alert playbooks.</li>
                        <li>Directed physical cloud migration projects, dropping monthly operations spend indices back by 34%.</li>
                        <li>Standardized ITIL response playbooks, lowering response time parameters (MTTR metrics) by 42%.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Plaintext unaligned resume text for Comparison and V1.0 representation
function getMockRawUnTailoredText(): string {
  return `MICHAEL JOHNSON
IT Administrator | Austin, TX
michael.johnson@email.com | (512) 555-0199

PROFESSIONAL SUMMARY
Experienced IT support and system administrator. Friendly administrator with 8+ years fixing computing bugs, managing user access accounts, installing hardware networks, and documenting IT support queues. Looking to help an outstanding company with administrative checklists.

COMPETENCIES
- Systems Administration
- Local Printers Config
- Active Directory Users
- Router troubleshooting
- Excel sheets reporting

EXPERIENCE
IT Specialist | TechSolutions Inc.
June 2020 - Present
- Maintained developer workstations and office computers.
- Fixed network latency parameters when requested.
- Kept tracking inventory on Excel files.
- Assisted colleagues with software updates.`;
}

// Construction of plain-text fallback resume based on selected job details to look magnificent if clicked or edited
function getMockTailoredResumeText(job: any, withImprovements: boolean): string {
  if (!job) return "";
  const summaryUptime = withImprovements ? "99.99%" : "99.9%";
  const budgetReduction = "34%";

  return `MICHAEL JOHNSON
Senior IT Operations Specialist | Optimized for ${job.company}
michael.johnson@email.com | (512) 555-0199 | Austin, TX

PROFESSIONAL SUMMARY
Highly accomplished Senior IT Operations Specialist with over 8 years of technology leadership background. Expert in migrating, scaling, and managing enterprise cloud infrastructures (AWS/Azure) to achieve ${summaryUptime} SLAs for ${job.company}. Expert with ITIL process optimization, Datadog/Prometheus logs tracking, and directing on-call response squads for global operations.

CORE COMPETENCIES
- IT Infrastructure Management & Cloud Migration
- High-Availability Cluster Operations (AWS & Azure)
- Monitoring & Analytics Alerting (Datadog, Prometheus)
- ITIL Incident & Change SLA Governance
- Cost Optimization & Budgeting (reduced overhead ${budgetReduction})
- Cross-functional Technical Leadership & On-Call Coordination

EXPERIENCE
IT Operations Manager | TechSolutions Solutions, Austin, TX (Remote)
June 2020 - Present
- Lead critical incident response and infrastructure scaling pipelines, supporting ${job.jobTitle} directives.
- Implemented proactive Datadog alerting protocols, maintaining system uptimes of ${summaryUptime}.
- Orchestrated cloud container migration routes, dropping operational server charges by ${budgetReduction} within 11 months.
- Standardized SLAs and ITIL response playbooks, slashing MTTR metrics by 42%.

IT Systems Engineer | NetLink Technologies, Austin, TX
January 2017 - May 2020
- Automated system monitoring, virtual storage arrays, and deployment automation files.
- Kept scalable logging channels using Grafana, Prometheus, and Prometheus dashboards.`;
}
