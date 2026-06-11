export interface TranslationSet {
  // Navigation
  dashboard: string;
  jobMatches: string;
  reports: string;
  settings: string;
  pricing: string;
  adminPanel: string;
  signOut: string;
  
  // Header / Welcome
  welcomeBack: string;
  overviewSub: string;
  startScrape: string;
  resetMock: string;
  
  // Dashboard Metrics
  totalJobs: string;
  relevantMatches: string;
  resumesTailored: string;
  activeSubscription: string;
  proActive: string;
  freeLimited: string;
  
  // Sidebar info & Role Switcher
  loggedAs: string;
  roleNormal: string;
  roleAdmin: string;
  switchingRole: string;
  simulationControls: string;
  testNormalView: string;
  testAdminView: string;
  accessRestricted: string;
  accessRestrictedDesc: string;
  languageLabel: string;
  toggleLangBtn: string;

  // Checklist & Trends Page
  matchTrendTitle: string;
  matchTrendSub: string;
  active7Days: string;
  trendAlert: string;
  quickStartTitle: string;
  quickStartSub: string;
  step1Title: string;
  step1Desc: string;
  step1Btn: string;
  step2Title: string;
  step2Desc: string;
  step2Btn: string;
  step3Title: string;
  step3Desc: string;
  step3Btn: string;

  // JobList Translations
  jobListTitle: string;
  jobListSub: string;
  scrapeSectionTitle: string;
  scrapePlaceholder: string;
  scrapeBtn: string;
  scrapingLabel: string;
  filterSectionTitle: string;
  filterScoreLabel: string;
  searchPlaceholder: string;
  noMatchingJobs: string;
  scoreMatchLabel: string;
  locationLabel: string;
  companyLabel: string;
  detailsTitle: string;
  sourceUrlLabel: string;
  generateResumeBtn: string;
  regeneratingLabel: string;
  saveResumeBtn: string;
  syncDocBtn: string;
  syncingLabel: string;
  syncSuccessAlert: string;
  downloadPdfBtn: string;
  sheetRowMatched: string;
  tailoredResumeHeader: string;
  noResumeGenerated: string;

  // Settings Translations
  settingsTitle: string;
  settingsSub: string;
  apiConfigHeader: string;
  apiConfigDesc: string;
  apifyTokenLabel: string;
  apifyTokenTooltip: string;
  llmProviderLabel: string;
  llmApiKeyLabel: string;
  llmApiKeyTooltip: string;
  testConnectionBtn: string;
  testingLabel: string;
  saveCredentialsBtn: string;
  credentialsSaved: string;
  profileHeader: string;
  profileDesc: string;
  bgSummaryLabel: string;
  bgSummaryPlaceholder: string;
  masterResumeLabel: string;
  masterResumePlaceholder: string;
  saveProfileBtn: string;
  profileSaved: string;
  automationHeader: string;
  automationDesc: string;
  dailyScrapeLabel: string;
  dailyScrapeTimeLabel: string;
  saveAutomationBtn: string;
  automationSaved: string;

  // Pricing Translations
  pricingTitle: string;
  pricingSub: string;
  plansSlogan: string;
  billedMonthly: string;
  billedYearly: string;
  saveYearlyBadge: string;
  activePlanBadge: string;
  cancelSubBtn: string;
  downgradePlanBtn: string;
  upgradeBtnPrefix: string;
  compareTableTitle: string;
  compareTableSub: string;
  featureCol: string;
  freeCol: string;
  proCol: string;
  eliteCol: string;
  guaranteeHeader: string;
  guaranteeText: string;

  // Reports & Auditing Process
  reportsTitle: string;
  reportsSub: string;
  gmailDigestHeader: string;
  gmailDigestDesc: string;
  digestRecipientLabel: string;
  digestScheduleLabel: string;
  dispatchDigestBtn: string;
  dispatchingDigestLabel: string;
  digestSuccessAlert: string;
  statsHeader: string;
  statsConnectedHub: string;
  statsTrackingIndex: string;
  statsLastSynced: string;
  statsDeliveriesCount: string;
  statsCronWarning: string;
  cronLogsHeader: string;
  cronColTime: string;
  cronColTarget: string;
  cronColStatus: string;
  cronColOutcome: string;

  // Interactive Flow Audit
  interactiveAuditHeader: string;
  interactiveAuditSub: string;
  viewPlanFlowTitle: string;
  freeFlowBtn: string;
  paidFlowBtn: string;
  stepName1: string;
  stepName2: string;
  stepName3: string;
  stepName4: string;
}

export const translations: Record<"en" | "ar", TranslationSet> = {
  en: {
    dashboard: "Dashboard",
    jobMatches: "Job Matches",
    reports: "Reports",
    settings: "Settings",
    pricing: "Plans & Pricing",
    adminPanel: "Admin Panel",
    signOut: "Sign Out",
    welcomeBack: "Welcome back, Ahmed! 👋",
    overviewSub: "Here's your career automation and LinkedIn job auditing overview.",
    startScrape: "Start Active Scrape",
    resetMock: "Reset Mock Data",
    totalJobs: "Total Jobs Scraped",
    relevantMatches: "Relevant Matches Found",
    resumesTailored: "Resumes Tailored",
    activeSubscription: "Active Subscription",
    proActive: "Standard Premium Active",
    freeLimited: "Free Plan (Limited feature access)",
    loggedAs: "Logged in as",
    roleNormal: "Normal User Mode",
    roleAdmin: "Administrator Mode",
    switchingRole: "Switching mock session role...",
    simulationControls: "Simulation & Testing Controls",
    testNormalView: "Verify as Normal User",
    testAdminView: "Verify as Administrator",
    accessRestricted: "Security Audit: Access Restricted",
    accessRestrictedDesc: "Your active account profile is logged as a normal user. The Admin Control Panel is strictly shielded. Toggle the Administrator profile in the sidebar to view.",
    languageLabel: "Language",
    toggleLangBtn: "العربية (Arabic)",

    // Checklist & Trend
    matchTrendTitle: "Match Score Trends",
    matchTrendSub: "Average Match Score (%) metrics across top daily audited jobs.",
    active7Days: "7 Days Active",
    trendAlert: "Your average resume match score improved by 20 points this week. Excellent profile alignment!",
    quickStartTitle: "Quick Start Pipeline",
    quickStartSub: "Get up and running in 3 simple steps to coordinate career growth.",
    step1Title: "Connect APIs & Search Key",
    step1Desc: "Integrate your job board scraper credentials in settings to start sync pipelines.",
    step1Btn: "Connect APIs",
    step2Title: "Upload & Verify Base Resume",
    step2Desc: "Paste or drop your professional details so AI filters relevant job listings.",
    step2Btn: "Upload Resume",
    step3Title: "Start First Live Scrape",
    step3Desc: "Specify search query thresholds and review your tailored results instantly.",
    step3Btn: "Start Auditing",

    // JobList Translations
    jobListTitle: "AI Job Auditing & Matching",
    jobListSub: "Scan active job listings, verify similarity matching indexes, and tailor your resumes dynamically using @google/genai orchestration.",
    scrapeSectionTitle: "Active Search Query and LinkedIn Scraper Route",
    scrapePlaceholder: "Specify LinkedIn Scrape URL to audit (e.g. linkedin.com/jobs/view/... or leave fallback simulation)...",
    scrapeBtn: "Audit Scrape Target",
    scrapingLabel: "Running Web Crawlers...",
    filterSectionTitle: "Dynamic Match Filters",
    filterScoreLabel: "Filter by Match Score greater than",
    searchPlaceholder: "Search Company, Title or Location ...",
    noMatchingJobs: "No jobs match your search parameters. Launch a custom scrape above to begin.",
    scoreMatchLabel: "Match Score",
    locationLabel: "Location",
    companyLabel: "Company",
    detailsTitle: "Selected Job Specifications",
    sourceUrlLabel: "Source URL Link",
    generateResumeBtn: "Tailor Resume via Gemini AI",
    regeneratingLabel: "Instructing Gemini API Model...",
    saveResumeBtn: "Persist Document Text",
    syncDocBtn: "Sync with Google Doc",
    syncingLabel: "Syncing & Backing Up...",
    syncSuccessAlert: "Google Docs row synced! Connected spreadsheet row: ",
    downloadPdfBtn: "Export PDF",
    sheetRowMatched: "Row index",
    tailoredResumeHeader: "Gemini High-Match Coordinated Resume",
    noResumeGenerated: "Instruct Gemini to tailor a resume. The generated profile matches S Sama criteria.",

    // Settings Translations
    settingsTitle: "CareerPilot Settings",
    settingsSub: "Configure API credentials, link Google Workspace databases, upload schemas, and edit automated scrapers.",
    apiConfigHeader: "API Configuration",
    apiConfigDesc: "Enter Apify and LLM provider credentials to enable automated web crawling and AI candidate matching.",
    apifyTokenLabel: "Apify API Token",
    apifyTokenTooltip: "Enables real-time LinkedIn job board crawling pipelines",
    llmProviderLabel: "LLM Provider Selection",
    llmApiKeyLabel: "Gemini API Secret Key",
    llmApiKeyTooltip: "Private secret key used to run backend matching analysis",
    testConnectionBtn: "Test Connection",
    testingLabel: "Verifying response...",
    saveCredentialsBtn: "Save API Parameters",
    credentialsSaved: "✓ API credentials saved and validated securely!",
    profileHeader: "Candidate Profile & Baseline Context",
    profileDesc: "Upload your professional baseline experience. Gemini utilizes this summary to calculate match ratings for scraped jobs.",
    bgSummaryLabel: "Candidate Professional Intent Summary",
    bgSummaryPlaceholder: "E.g., Senior Systems Leader with experience in Cloud computing, fintech APIs, and SAMA compliance standards.",
    masterResumeLabel: "Master Resume Plaintext",
    masterResumePlaceholder: "Paste your raw copyable master resume experience here...",
    saveProfileBtn: "Update Professional Baseline",
    profileSaved: "✓ Professional baseline context persisted!",
    automationHeader: "Background Automation & Orchestration",
    automationDesc: "Schedule automated background tasks like daily LinkedIn scraping and Google Workspace sheet updates.",
    dailyScrapeLabel: "Enable automated background daily scraping crontabs",
    dailyScrapeTimeLabel: "Scheduled Scraping Execution AST Time",
    saveAutomationBtn: "Save Automation Cycle",
    automationSaved: "✓ Background automation scheduler rules updated!",

    // Pricing Translations
    pricingTitle: "Careers Upgrade Center",
    pricingSub: "Choose the perfect automation level for your active career search. Cancel anytime.",
    plansSlogan: "Simple, Transparent Calibration",
    billedMonthly: "Billed Monthly",
    billedYearly: "Billed Yearly",
    saveYearlyBadge: "Save 20%",
    activePlanBadge: "Active Plan",
    cancelSubBtn: "Downgrade back to Free Plan",
    downgradePlanBtn: "Downgrade Plan",
    upgradeBtnPrefix: "Upgrade to",
    compareTableTitle: "Compare Plan Capabilities",
    compareTableSub: "Audit detailed metrics to choose the perfect integration level.",
    featureCol: "Automation Capabilities",
    freeCol: "Free Sandbox",
    proCol: "Pro Plan ($29 SAR)",
    eliteCol: "Elite Plan ($79 SAR)",
    guaranteeHeader: "14-Day Risk-Free Satisfaction Guarantee",
    guaranteeText: "If CareerPilot's LinkedIn auditing automated crons and tailored templates do not elevate your workflow, drop an email to support within 14 days and we will refund Tap Payments charges in full immediately.",

    // Reports & Auditing Process
    reportsTitle: "Automation & Integration Reports",
    reportsSub: "Review background automated crontabs, schedule Gmail report metrics, and audit system pipelines.",
    gmailDigestHeader: "Gmail Summary Digest",
    gmailDigestDesc: "Configure CareerPilot to dispatch a summary of all new high-matching audited jobs found day-by-day directly utilizing the connected Gmail API token.",
    digestRecipientLabel: "Recipient Email Inbox Address",
    digestScheduleLabel: "Deliver email reports daily at 10:00 AM AST",
    dispatchDigestBtn: "Dispatch Test Digest Now",
    dispatchingDigestLabel: "Distributing summary digest...",
    digestSuccessAlert: "Summary report successfully dispatched via Gmail API to ",
    statsHeader: "Integration Stats",
    statsConnectedHub: "Connected Hub Status",
    statsTrackingIndex: "Tracking Row Index",
    statsLastSynced: "Last Synced Doc",
    statsDeliveriesCount: "Deliveries Count",
    statsCronWarning: "Background automated tasks are powered server-side via cron listeners inside our container framework.",
    cronLogsHeader: "Background Cron Executions",
    cronColTime: "Execution UTC AST",
    cronColTarget: "Service Target",
    cronColStatus: "Status",
    cronColOutcome: "Description Outcome",

    // Interactive Flow Audit
    interactiveAuditHeader: "Interactive Integration & Auditing Pipeline Visualizer",
    interactiveAuditSub: "Observe the architectural transition path for each pricing tier from Sign-Up initialization through Checkout to Automation Reporting! Toggle the active plan mode to view:",
    viewPlanFlowTitle: "Auditing Flow Path:",
    freeFlowBtn: "Audit Free plan path (Simulated Web Scraping & Simple tailoring)",
    paidFlowBtn: "Audit Paid plan path (Tap Payments + Automated Crons + Drive Webhook Sync)",
    stepName1: "1. Account Provisioning (التسجيل)",
    stepName2: "2. Plan Activation & Validation (تأكيد الاشتراك)",
    stepName3: "3. Crawling & AI Analytics (الزحف والذكاء الاصطناعي)",
    stepName4: "4. Distribution & Backups (التوزيع والمزامنة)"
  },
  ar: {
    dashboard: "لوحة التحكم",
    jobMatches: "الوظائف المطابقة",
    reports: "التقارير",
    settings: "الإعدادات",
    pricing: "الخطط والأسعار",
    adminPanel: "لوحة المسؤولين",
    signOut: "تسجيل الخروج",
    welcomeBack: "مرحباً بعودتك، أحمد! 👋",
    overviewSub: "إليك نظرة عامة على أتمتة مسارك المهني والتدقيق التلقائي لوظائف LinkedIn.",
    startScrape: "بدأ الزحف التلقائي",
    resetMock: "إعادة تعيين البيانات",
    totalJobs: "إجمالي الوظائف الممسوحة",
    relevantMatches: "المطابقات الملائمة المكتشفة",
    resumesTailored: "السير الذاتية المصممة",
    activeSubscription: "الاشتراك الحالي",
    proActive: "العضوية الاحترافية نشطة",
    freeLimited: "العضوية المجانية (محدودة النفاذ)",
    loggedAs: "تم تسجيل الدخول بصفتك",
    roleNormal: "حساب مستخدم عادي",
    roleAdmin: "حساب المسؤول العام",
    switchingRole: "جاري تبديل الصلاحيات...",
    simulationControls: "أدوات التدقيق والمحاكاة",
    testNormalView: "معاينة كـ مستخدم عادي",
    testAdminView: "معاينة كـ مسؤول النظام",
    accessRestricted: "تدقيق الأمان: تم حظر الدخول",
    accessRestrictedDesc: "ملفك الشخصي النشط مسجل كمستخدم عادي. لوحة تحكم الإدارة محجوبة بدقة تامة طبقاً لبروتوكول الأمان. الرجاء تفعيل حساب مسؤول النظام في القائمة الجانبية للمعاينة.",
    languageLabel: "اللغة",
    toggleLangBtn: "English (الإنجليزية)",

    // Checklist & Trend
    matchTrendTitle: "اتجاهات نقاط المطابقة",
    matchTrendSub: "متوسط ​​نقاط مطابقة السيرة الذاتية (%) عبر أفضل الوظائف المدققة يومياً.",
    active7Days: "نشط منذ 7 أيام",
    trendAlert: "تحسن متوسط ​​درجة مطابقة سيرتك الذاتية بمقدار 20 نقطة هذا الأسبوع. توافق ممتاز لملفك المهني!",
    quickStartTitle: "مسار البدء السريع",
    quickStartSub: "ابدأ العمل بنجاح في 3 خطوات بسيطة لتنسيق نموك المهني وتدقيق الفرص.",
    step1Title: "ربط مفاتيح الواجهات (APIs)",
    step1Desc: "قم بدمج بيانات اعتماد زاحف الوظائف في الإعدادات لبدء خطوط المزامنة التلقائية.",
    step1Btn: "ربط الواجهات",
    step2Title: "رفع وتأكيد السيرة الذاتية الرئيسية",
    step2Desc: "ألصق تفاصيلك المهنية الأساسية ليقوم الذكاء الاصطناعي بتصفية منشورات الوظائف الملائمة.",
    step2Btn: "رفع السيرة الذاتية",
    step3Title: "بدء أول عملية زحف وتنقيب",
    step3Desc: "حدد عتبة نقاط المطابقة المطلوبة واستعرض نتائجك المصممة فورياً.",
    step3Btn: "بدأ التدقيق",

    // JobList Translations
    jobListTitle: "التدقيق والمطابقة بالذكاء الاصطناعي",
    jobListSub: "افحص وازحف منشورات الوظائف النشطة، وتحقق من مؤشرات التوافق المهني، ثم صمم سيرتك الذاتية ديناميكياً بتوجيه نماذج @google/genai.",
    scrapeSectionTitle: "استعلام البحث النشط ومسار زاحف LinkedIn",
    scrapePlaceholder: "حدد رابط وظائف لتدقيقه (مثل linkedin.com/jobs/view/... أو اتركه فارغاً للمحاكاة)...",
    scrapeBtn: "تدقيق الهدف المزحوف",
    scrapingLabel: "جاري مراجعة صفحات الويب وجلب الفرص...",
    filterSectionTitle: "مرشحات المطابقة الديناميكية",
    filterScoreLabel: "تصفية حسب درجة المطابقة أكبر من",
    searchPlaceholder: "ابحث بالشركة، المسمى الوظيفي أو الموقع المهني...",
    noMatchingJobs: "لم نجد أي وظائف تطابق محددات البحث الخاصة بك. ابدأ زحفاً جديداً في الأعلى للبدء.",
    scoreMatchLabel: "درجة المطابقة",
    locationLabel: "الموقع",
    companyLabel: "الشركة",
    detailsTitle: "مواصفات وتفاصيل الوظيفة المختارة",
    sourceUrlLabel: "رابط مصدر الوظيفة",
    generateResumeBtn: "تصميم السيرة الذاتية بواسطة Gemini AI",
    regeneratingLabel: "جاري استدعاء ومعالجة نموذج Gemini API...",
    saveResumeBtn: "حفظ نصوص المستند وتحديثها",
    syncDocBtn: "مزامنة ورفع إلى Google Docs",
    syncingLabel: "جاري المزامنة والحفظ السحابي...",
    syncSuccessAlert: "تمت مزامنة الملف مع Google Docs بنجاح! السطر المحدث في الجدول: ",
    downloadPdfBtn: "تصدير كملف PDF",
    sheetRowMatched: "رقم السطر المحدث",
    tailoredResumeHeader: "سيرة ذاتية منسقة ومتوافقة عبر Gemini AI",
    noResumeGenerated: "يرجى توجيه Gemini لتصميم سيرة ذاتية للوظيفة المختارة للحصول على أعلى توافق مهني متوافق مع معايير S Sama.",

    // Settings Translations
    settingsTitle: "إعدادات المهام والنظام",
    settingsSub: "قم بتهيئة مفاتيح الربط البرمجية وتكاملات سحابة Google والتحقق من القنوات المؤتمتة.",
    apiConfigHeader: "واجهات الربط البرمجي (APIs)",
    apiConfigDesc: "ادخل مفاتيح Apify وتفاصيل نماذج LLM المساعدة لتفعيل الزاحف الآلي للمواقع وحساب نقاط التوافق.",
    apifyTokenLabel: "رمز وصول منصة Apify Token",
    apifyTokenTooltip: "يفعل الزحف المباشر لقوائم وظائف LinkedIn تلقائياً",
    llmProviderLabel: "نموذج معالجة اللغة (LLM)",
    llmApiKeyLabel: "مفتاح Gemini API السري",
    llmApiKeyTooltip: "مفتاح سري خاص لتشغيل تحليلات ومعايير المطابقة خلف الكواليس",
    testConnectionBtn: "اختبار الاتصال بالخادم",
    testingLabel: "جاري التحقق من الرد...",
    saveCredentialsBtn: "حفظ مفاتيح الربط البرمجي",
    credentialsSaved: "✓ تم حفظ وتأمين مفاتيح تواصل الخادم بنجاح تام!",
    profileHeader: "الملف المهني الأساسي للمرشح",
    profileDesc: "أدخل ملخص خبراتك ونصوص سيرتك الذاتية ليعتمد عليها نموذج Gemini ومقارنتها بالوظائف المزحوفة.",
    bgSummaryLabel: "ملخص الأهداف السيرة والتوجهات المهنية",
    bgSummaryPlaceholder: "مثال: قيادي تقني أول ذو خبرة في هندسة الملف السحابي وحلول الفنتك البنكية طبقاً لمعايير مؤسسة النقد SAMA.",
    masterResumeLabel: "نصوص السيرة الذاتية الرئيسية (Plaintext)",
    masterResumePlaceholder: "قم بنسخ ولصق تفاصيل سيرتك الذاتية الكاملة هنا كمرجع للذكاء الاصطناعي...",
    saveProfileBtn: "تحديث السيرة المرجعية",
    profileSaved: "✓ تم حفظ وتحديث الخلفية المهنية للمرشح بنجاح!",
    automationHeader: "الأتمتة والجدول الآلي للمهام",
    automationDesc: "قم بجدولة المهام المتكررة اليومية مثل زحف LinkedIn الآلي وإرسال تقارير المزامنة السحابية.",
    dailyScrapeLabel: "تفعيل مهام الزحف والتدقيق التلقائي اليومي",
    dailyScrapeTimeLabel: "وقت تفعيل الزاحف التلقائي اليومي (بوقيت السعودية AST)",
    saveAutomationBtn: "حفظ قوانين الجدول الآلي",
    automationSaved: "✓ تم حفظ وتطبيق وقت المهام والترددات المطلوبة!",

    // Pricing Translations
    pricingTitle: "مركز ترقيات وخطط CareerPilot",
    pricingSub: "اختر مستوى الأتمتة والخصائص المناسب لرحلة بحثك المهني بنطاقات مرنة وإمكانية إلغاء في أي وقت.",
    plansSlogan: "خطط تسعير واضحة وخيارات مرنة",
    billedMonthly: "فاتورة شهرية",
    billedYearly: "اشتراك سنوي",
    saveYearlyBadge: "توفير 20%",
    activePlanBadge: "خطتك النشطة حالياً",
    cancelSubBtn: "إلغاء الترقية والعودة للباقة المجانية",
    downgradePlanBtn: "تغيير وتخفيض الباقة",
    upgradeBtnPrefix: "الترقية إلى باقة",
    compareTableTitle: "جدول مقارنة خصائص الخطط",
    compareTableSub: "تحقق وقارن بين خصائص كل مستوى لتحديد النطاق الأنسب لك.",
    featureCol: "قدرات الأتمتة المتاحة",
    freeCol: "الباقة المجانية",
    proCol: "الباقة الاحترافية ($29 ر.س)",
    eliteCol: "الباقة الفاخرة ($79 ر.س)",
    guaranteeHeader: "ضمان استرداد الأموال بنسبة 100% خلال 14 يوماً",
    guaranteeText: "إذا لم ترتقِ أدوات وجدولة زحف وظائف LinkedIn وبقايا النماذج التلقائية بمسارك المهني، راسل فريق الدعم في غضون 14 يوماً وسنقوم بإعادة مدفوعاتك وتكاليف بوابة Tap Payments بمرونة فورية.",

    // Reports & Auditing Process
    reportsTitle: "تقارير الأتمتة والتكاملات المجدولة",
    reportsSub: "راجع تنفيذ عمليات الـ Cron الخلفية اليومية، وجدول تحليلات التقارير لبريدك، ودقق سلامة العمليات.",
    gmailDigestHeader: "ملخص هضم البريد الإلكتروني عبر Gmail",
    gmailDigestDesc: "قم بتهيئة التطبيق لإرسال نشرة بريدية دورية ملخصة بكافة الوظائف المتطابقة المكتشفة يومياً لبريدك باستخدام Gmail API مباشرة.",
    digestRecipientLabel: "البريد الإلكتروني المستلم للنشرة",
    digestScheduleLabel: "تسليم النشرات البريدية يومياً الساعة 10:00 صباحاً بتوقيت السعودية (AST)",
    dispatchDigestBtn: "إرسال نشرة اختبارية فورية الآن",
    dispatchingDigestLabel: "جاري توليد وإرسال النشرة...",
    digestSuccessAlert: "تم إرسال وهضم التقرير الاختباري بنجاح عبر Gmail API إلى: ",
    statsHeader: "إحصاءات التكامل السحابي",
    statsConnectedHub: "حالة توافق موصل Google",
    statsTrackingIndex: "مؤشر سطر جدول الحفظ",
    statsLastSynced: "آخر مستند تم مزامنته",
    statsDeliveriesCount: "مرات التوزيع المنجزة",
    statsCronWarning: "تنبيه: تُدار المهام الخلفية المجدولة تلقائياً على مستوى الخادم بواسطة مستمعي cron داخل حاوية التشغيل الآمنة لدينا.",
    cronLogsHeader: "أصل تفاعلات الـ Cron الخلفي",
    cronColTime: "وقت وتاريخ التنفيذ (UTC AST)",
    cronColTarget: "الخدمة المستهدفة",
    cronColStatus: "الحالة والموثوقية",
    cronColOutcome: "تفاصيل ووصف المخرجات",

    // Interactive Flow Audit
    interactiveAuditHeader: "المستكشف التفاعلي لمسارات الاشتراك والأتمتة",
    interactiveAuditSub: "تتبع بشكل تفاعلي البنية الهيكلية ومسارات التحديث لكل باقة، بدءاً من إنشاء الحساب وتفعيله، مروراً ببوابات الدفع وصولاً للأتمتة وإرسال التقارير البريدية! اضغط على نوع الباقة بالأسفل لمعاينة مسار تدفقها التلقائي:",
    viewPlanFlowTitle: "عرض تدفق:",
    freeFlowBtn: "مسار الباقة المجانية (جلب محدود وتصميم سير ذاتية تقليدي مبسط)",
    paidFlowBtn: "مسار العضوية الاحترافية والفاخرة (دفع آمن + جدولة cron تلقائية + مزامنة سحابية)",
    stepName1: "1. Account Provisioning (التسجيل)",
    stepName2: "2. Plan Activation & Validation (تأكيد الاشتراك)",
    stepName3: "3. Crawling & AI Analytics (الزحف والذكاء الاصطناعي)",
    stepName4: "4. Distribution & Backups (التوزيع والمزامنة)"
  }
};
