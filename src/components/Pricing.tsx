import React, { useState } from "react";
import { 
  Check, X, ShieldCheck, HelpCircle, Star, Sparkles, Sliders, Zap, Award 
} from "lucide-react";
import { Subscription } from "../types.js";
import { translations } from "../translations.js";

interface PricingProps {
  subscription: Subscription;
  onSelectPlan: (tier: "pro" | "elite", price: number) => void;
  onDowngrade: () => Promise<any>;
  lang?: "en" | "ar";
}

export default function Pricing({
  subscription,
  onSelectPlan,
  onDowngrade,
  lang = "en"
}: PricingProps) {
  const t = translations[lang];
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: lang === "ar" ? "الحاوية المجانية التجريبية" : "Free Sandbox",
      price: 0,
      tier: "free",
      desc: lang === "ar" 
        ? "مثالية لاستكشاف زحف LinkedIn التجريبي والتحقق من التوافق المهني الأساسي." 
        : "Perfect for exploring simulated LinkedIn scraping & simple resume builders.",
      features: lang === "ar" ? [
        "سقف ٥ عمليات فحص زحف للوظائف",
        "تصميم وتعديل السيرة الذاتية (قالب كلاسيكي مبسط)",
        "حفظ وتخزين الذاكرة المؤقتة للمتصفح فقط",
        "مؤشرات وفلاتر نقاط مطابقة أساسية",
      ] : [
        "Up to 5 job scraping audits",
        "Classic resume tailoring (simple layout)",
        "Local browser cache save only",
        "Static matching score indicator",
      ],
      notIncluded: lang === "ar" ? [
        "المزامنة المباشرة مع Google Docs وSheets",
        "الأتمتة وتكرار الـ Cron الخلفي اليومي",
        "مدفوعات بوابة Tap Payments المعتمدة",
        "استدعاء سريع لنماذج @google/genai المتقدمة",
      ] : [
        "Live Google Docs synchronization",
        "Automated daily background crons",
        "Official Tap Payment checkout tests",
        "Priority @google/genai live model access",
      ],
      btnText: lang === "ar" ? "الباقة النشطة حالياً" : "Active Plan",
    },
    {
      name: lang === "ar" ? "باقة بايلوت الاحترافية (Pro)" : "CareerPilot Pro",
      price: billingCycle === "monthly" ? 29 : 23,
      tier: "pro",
      desc: lang === "ar"
        ? "للمرشحين الباحثين عن زيادة الكفاءة والأتمتة والمزامنة السحابية."
        : "For active candidates seeking robust automated workflows and Drive syncs.",
      features: lang === "ar" ? [
        "زحف وفحص تلقائي مفتوح وغير محدود للوظائف",
        "نماذج متقدمة للقياس وصياغة السير الذاتية بالذكاء الاصطناعي",
        "مزامنة كاملة ومباشرة مع Drive وSheets وGmail",
        "تحليل تفصيلي لمؤشرات التوافق وأنظمة الفرز (ATS)",
        "دعم متكامل لبوابة مدفوعات Tap لمدى والبطاقات",
        "دعم فني أسرع لحل المشكلات بريدياً",
      ] : [
        "Infinite background scraping feeds",
        "Advanced LLM profile tailoring models",
        "Live Google Drive, Sheets, & Gmail syncs",
        "ATS optimization score breakdown radar",
        "Tap Payments sandbox integration support",
        "Standard support channels",
      ],
      notIncluded: lang === "ar" ? [
        "قنوات زحف متوازية متعددة الخيوط للمؤسسات",
        "الأولوية القصوى للتجربة المبكرة للنماذج التجريبية",
      ] : [
        "Enterprise multithreading API crawler",
        "Pre-release beta model availability",
      ],
      btnText: lang === "ar" ? "الترقية إلى الباقة الاحترافية" : "Upgrade to Pro",
      badge: lang === "ar" ? "الأكثر شيوعاً" : "Most Popular",
    },
    {
      name: lang === "ar" ? "باقة النخبة الفاخرة (Elite)" : "CareerPilot Elite",
      price: billingCycle === "monthly" ? 79 : 63,
      tier: "elite",
      desc: lang === "ar"
        ? "الباقة القصوى لدعم قنوات الجدولة اليومية الآلية والمستشار المهني المخصص."
        : "Our supreme tier representing automated scheduling pipelines & beta support.",
      features: lang === "ar" ? [
        "الأولوية القصوى لعمليات الزحف والمطابقة التلقائية بدون سقوف",
        "تفعيل النماذج التجريبية الحديثة للذكاء الاصطناعي قبل نشرها",
        "فحوصات وتقييمات متوافقة مع معايير SAMA وGCC التنظيمية",
        "حلول خوارزمية ذكية مخصصة لمطابقة معايير الفرز المهني الكبرى",
        "مستشار تقني ومهني مخصص للمقترحات",
        "تحديث وفحص زاحف LinkedIn في غضون ثوانٍ محدودة",
      ] : [
        "Uncapped high-match scraping priority",
        "Pre-release beta model availability",
        "Comprehensive GCC & Saudi regulatory checks",
        "Custom ATS tailoring algorithms",
        "Dedicated account consulting manager",
        "Sub-minute web scraper updates",
      ],
      notIncluded: [],
      btnText: lang === "ar" ? "الترقية لباقة النخبة قصيرة المدى" : "Upgrade to Elite",
      badge: lang === "ar" ? "المرشح الفائق" : "Power Candidate",
    },
  ];

  return (
    <div className="space-y-12 max-w-5xl mx-auto text-xs text-slate-700">
      
      {/* Title & Slogan */}
      <div className="text-center space-y-4">
        <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1 rounded-full font-extrabold uppercase tracking-wider inline-block">
          {t.plansSlogan}
        </span>
        <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight leading-none">
          {t.pricingTitle}
        </h1>
        <p className="text-sm text-slate-505 max-w-lg mx-auto leading-normal font-medium">
          {t.pricingSub}
        </p>

        {/* Bounded Monthly/Yearly toggle */}
        <div className="pt-2 flex items-center justify-center gap-3">
          <span className={`text-xs font-bold ${billingCycle === "monthly" ? "text-slate-800" : "text-slate-400"}`}>
            {t.billedMonthly}
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
            className="w-12 h-6 bg-slate-200 rounded-full p-0.5 relative transition-colors focus:outline-none cursor-pointer"
          >
            <div className={`w-5 h-5 bg-indigo-600 rounded-full transition-all ${billingCycle === "yearly" ? "translate-x-6" : ""}`} />
          </button>
          <span className={`text-xs font-bold flex items-center gap-1.5 ${billingCycle === "yearly" ? "text-emerald-700 font-extrabold" : "text-slate-400"}`}>
            {t.billedYearly} <span className="bg-emerald-50 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full border border-emerald-100 font-extrabold">{t.saveYearlyBadge}</span>
          </span>
        </div>
      </div>

      {/* Tri plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((p, idx) => {
          const isCurrentPlan = subscription.tier === p.tier;
          const billingDetail = billingCycle === "monthly" 
            ? (lang === "ar" ? "تفوتر شهرياً" : "billed monthly") 
            : (lang === "ar" ? `تفوتر سنوياً بقيمة ${p.price * 12}$` : `billed annually as $${p.price * 12}`);

          return (
            <div
              key={idx}
              className={`p-6 rounded-xl border relative flex flex-col justify-between transition-all text-left ${
                isCurrentPlan 
                  ? "bg-indigo-50/50 border-indigo-200 shadow-sm ring-1 ring-indigo-100" 
                  : p.badge ? "bg-white border-slate-200 hover:border-slate-300 shadow-sm" : "bg-white border-slate-200/80 shadow-xs"
              }`}
            >
              {p.badge && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-600 font-display font-medium text-white text-[10px] uppercase tracking-widest px-3 py-0.5 rounded-full border border-indigo-500 shadow-sm">
                  {p.badge}
                </span>
              )}

              {/* Header metrics */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-md">{p.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-semibold">{p.desc}</p>
                </div>

                <div className="py-2 flex items-baseline gap-1">
                  <span className="text-3xl font-display font-bold text-slate-950 tracking-tight">${p.price}</span>
                  <span className="text-slate-400 text-xs lowercase font-bold">/ {lang === "ar" ? "شهر" : "mo"}</span>
                  {p.price > 0 && (
                    <span className="text-[10px] text-slate-400 block ml-2 font-mono font-bold">({billingDetail})</span>
                  )}
                </div>

                {/* Inclusion features list */}
                <ul className="space-y-2.5 pt-2 border-t border-slate-100">
                  {p.features.map((f, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2 text-slate-700 font-medium text-xs leading-normal">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                  {p.notIncluded.map((fn, fnIdx) => (
                    <li key={fnIdx} className="flex items-start gap-2 text-slate-400 text-xs leading-normal">
                      <X className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                      <span>{fn}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Checkout actions */}
              <div className="pt-6 mt-6 border-t border-slate-100">
                {isCurrentPlan ? (
                  <div className="space-y-3">
                    <span className="w-full block py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold rounded text-xs select-none">
                      {t.activePlanBadge}
                    </span>
                    {p.tier !== "free" && (
                      <button
                        onClick={onDowngrade}
                        className="w-full text-center text-[10px] text-slate-400 hover:text-slate-600 underline font-semibold focus:outline-none transition-colors cursor-pointer"
                      >
                        {t.cancelSubBtn}
                      </button>
                    )}
                  </div>
                ) : p.tier === "free" ? (
                  <button
                    onClick={onDowngrade}
                    className="w-full py-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg text-center text-slate-700 font-bold transition-all text-xs cursor-pointer"
                  >
                    {t.downgradePlanBtn}
                  </button>
                ) : (
                  <button
                    id={`upgrade-${p.tier}-btn`}
                    onClick={() => onSelectPlan(p.tier as "pro" | "elite", p.price)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-lg text-center text-white transition-all shadow-sm text-xs cursor-pointer"
                  >
                    {lang === "ar" ? `${t.upgradeBtnPrefix} ${p.name}` : `${p.btnText}`}
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Comparison Feature Matrix */}
      <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-6 text-left">
        <div>
          <h3 className="font-display font-bold text-slate-900 text-md">{t.compareTableTitle}</h3>
          <p className="text-xs text-slate-505 font-medium">{t.compareTableSub}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-mono text-[9px] font-extrabold uppercase">
                <th className="pb-3 text-left">{t.featureCol}</th>
                <th className="pb-3 text-center">{lang === 'ar' ? 'الباقة التجريبية' : 'Free Plan'}</th>
                <th className="pb-3 text-center">{lang === 'ar' ? 'الباقة الاحترافية' : 'Pro Plan'}</th>
                <th className="pb-3 text-center">{lang === 'ar' ? 'الباقة الفاخرة' : 'Elite Plan'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600 font-semibold">
              {[
                { 
                  f: lang === "ar" ? "التنقيب وجلب الوظائف" : "Simulated Web Scraping", 
                  free: lang === "ar" ? "سقف ٥ محاولات يدوية" : "5 limit", 
                  pro: lang === "ar" ? "مفتوح وغير محدود" : "Infinite", 
                  elite: lang === "ar" ? "مفتوح + خيوط زحف متوازية" : "Infinite + priority threads" 
                },
                { 
                  f: lang === "ar" ? "تصميم وصياغة السير الذاتية" : "Resume Tailoring Mode", 
                  free: lang === "ar" ? "قالب مبسط كلاسيكي" : "Standard template", 
                  pro: lang === "ar" ? "ذكاء اصطناعي مرن مخصص" : "Advanced generative AI", 
                  elite: lang === "ar" ? "خوارزميات مخصصة تفاعلية" : "Interactive custom models" 
                },
                { 
                  f: lang === "ar" ? "المزامنة والتعديل في Google Sheets" : "Google sheets updates", 
                  free: "✗", 
                  pro: "✓", 
                  elite: "✓" 
                },
                { 
                  f: lang === "ar" ? "توزيع تقارير Gmail API" : "Gmail API dispatch", 
                  free: "✗", 
                  pro: "✓", 
                  elite: "✓" 
                },
                { 
                  f: lang === "ar" ? "التشفير وحماية البيانات" : "Security encryption core", 
                  free: "✓", 
                  pro: "✓", 
                  elite: "✓" 
                },
                { 
                  f: lang === "ar" ? "تكامل بوابة Tap لمدى والبطاقات" : "Tap payments validation", 
                  free: "✓", 
                  pro: "✓", 
                  elite: "✓" 
                },
                { 
                  f: lang === "ar" ? "مهام Cron وجدولة خلفية مستقلة" : "Active AST Cron Timers", 
                  free: "✗", 
                  pro: "✓", 
                  elite: "✓" 
                },
              ].map((row, rindex) => (
                <tr key={rindex} className="hover:bg-slate-50">
                  <td className="py-3.5 font-bold text-slate-900 text-left">{row.f}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{row.free}</td>
                  <td className="py-3.5 text-center font-bold text-indigo-600">{row.pro}</td>
                  <td className="py-3.5 text-center font-bold text-emerald-600">{row.elite}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 14-Day Money Back Guarantee badge */}
      <div className="flex flex-col sm:flex-row items-center justify-start gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-200/80 text-left">
        <div className="p-3 bg-indigo-50 rounded-full border border-indigo-100 text-indigo-600 shrink-0">
          <ShieldCheck className="w-6 h-6 shrink-0" />
        </div>
        <div className="space-y-1">
          <h4 className="font-extrabold text-slate-900 text-sm">{t.guaranteeHeader}</h4>
          <p className="text-slate-500 text-xs leading-relaxed max-w-2xl font-semibold">
            {t.guaranteeText}
          </p>
        </div>
      </div>

    </div>
  );
}
