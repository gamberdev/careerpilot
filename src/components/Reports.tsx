import React, { useState } from "react";
import { 
  Send, History, RefreshCw
} from "lucide-react";
import { translations } from "../translations.js";

interface ReportsProps {
  lang?: "en" | "ar";
}

export default function Reports({ lang = "en" }: ReportsProps) {
  const t = translations[lang];
  const [reportEmail, setReportEmail] = useState("ahmed.alsaud@example.com");
  const [isSending, setIsSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSendTestReport = () => {
    setIsSending(true);
    setSuccessMsg("");
    setTimeout(() => {
      setIsSending(false);
      setSuccessMsg(`${t.digestSuccessAlert}${reportEmail}!`);
    }, 1200);
  };

  const logs = [
    { 
      time: "2026-06-08 09:00:00", 
      action: lang === "ar" ? "بدء تشغيل زاحف مجدول" : "Daily Crontab Scraper Init", 
      status: "SUCCESS", 
      detail: lang === "ar" ? "تم سحب 24 وظيفة جديدة من LinkedIn بنجاح وفق محددات البحث." : "Scraped 24 new LinkedIn jobs from search criteria." 
    },
    { 
      time: "2026-06-08 09:05:12", 
      action: lang === "ar" ? "تحليل نقاط التوافق عبر Gemini" : "Gemini-2.5 Match Scoring", 
      status: "SUCCESS", 
      detail: lang === "ar" ? "تحليل 24 وظيفة وتدقيقها بالكامل، تحديد 3 وظائف بنقاط توافق تتجاوز 70%." : "Scored 24 jobs against base summary, identified 3 new high matches (>70%)." 
    },
    { 
      time: "2026-06-08 09:10:45", 
      action: lang === "ar" ? "المزامنة السحابية لـ Google Sheets" : "Google Sheets Sync Task", 
      status: "SUCCESS", 
      detail: lang === "ar" ? "إدراج 3 وظائف جديدة وتخصيصها بالكامل في مستند Google Drive." : "Dispatched 3 matches to CareerPilot Tracker Spreadsheet on Drive." 
    },
    { 
      time: "2026-06-08 10:00:00", 
      action: lang === "ar" ? "توزيع ملخص Gmail دوري" : "Gmail Daily Dispatch", 
      status: "SUCCESS", 
      detail: lang === "ar" ? "تم تفريغ النشرة المهنية وإرسالها وصندوق المرشح: ahmed.alsaud@example.com." : "Summary digest sent to candidate inbox ahmed.alsaud@example.com." 
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-xs text-slate-700">
      
      {/* Title Segment */}
      <div className="text-left">
        <h1 className="text-2xl font-display font-bold text-slate-900 mb-1">
          {t.reportsTitle}
        </h1>
        <p className="text-slate-505 font-medium">
          {t.reportsSub}
        </p>
      </div>


      {/* TWO PRIMARY COLUMNS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* EMAIL DIGEST AND GMAIL API DISPATCH PORTAL (md:col-span-2) */}
        <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-4 md:col-span-2 text-left">
          <div className="space-y-1">
            <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded">
              Gmail Integrations Portal
            </span>
            <h3 className="font-display font-extrabold text-slate-900 text-sm">
              {t.gmailDigestHeader}
            </h3>
          </div>
          <p className="text-slate-500 leading-relaxed font-semibold">
            {t.gmailDigestDesc}
          </p>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-extrabold text-slate-500 block mb-1">
                {t.digestRecipientLabel}
              </label>
              <input
                type="email"
                value={reportEmail}
                onChange={(e) => setReportEmail(e.target.value)}
                className="w-full text-xs font-normal bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                <span className={`text-[11px] font-bold text-slate-600 ${lang === 'ar' ? 'mr-2' : 'ml-2'}`}>
                  {t.digestScheduleLabel}
                </span>
              </label>
            </div>
            
            <button
              id="send-test-report-btn"
              onClick={handleSendTestReport}
              disabled={isSending || !reportEmail}
              className="py-3 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> {t.dispatchingDigestLabel}
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> {t.dispatchDigestBtn}
                </>
              )}
            </button>

            {successMsg && (
              <div className="p-3.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-xl font-bold flex items-start gap-2 animate-fade-in">
                <span>🎉</span>
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* METRICS HUB STATS (md:col-span-1) */}
        <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-4 text-left">
          <h3 className="font-display font-extrabold text-slate-900 text-sm">
            {t.statsHeader}
          </h3>
          
          <div className="space-y-4 text-xs font-semibold">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">{t.statsConnectedHub}</span>
              <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded text-[10px]">
                {lang === "ar" ? "نشط ومفعل" : "ACTIVE"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">{t.statsTrackingIndex}</span>
              <span className="font-mono text-indigo-600 font-extrabold">{lang === "ar" ? "سطر المستند رقم ٢٤" : "Sheet Row #24"}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">{t.statsLastSynced}</span>
              <span className="font-sans font-extrabold text-slate-700 truncate max-w-[130px] inline-block" title="Senior IT Lead">
                {lang === "ar" ? "قائد عمليات تقنية" : "Senior IT Ops Boss"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">{t.statsDeliveriesCount}</span>
              <span className="font-mono text-slate-705 font-extrabold">{lang === "ar" ? "١٢ نشرة مكتملة" : "12 digests sent"}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/50 text-[11px] text-indigo-700 leading-relaxed border border-indigo-100 font-bold">
            💡 {t.statsCronWarning}
          </div>
        </div>

      </div>


      {/* CRON HISTORY TRACE LOGS */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm space-y-4 text-left">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-600" />
          <h3 className="font-display font-extrabold text-slate-700 text-sm uppercase font-mono">
            {t.cronLogsHeader}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-[9px] uppercase font-mono tracking-wider font-extrabold">
                <th className="pb-3 text-left">{t.cronColTime}</th>
                <th className="pb-3 text-left">{t.cronColTarget}</th>
                <th className="pb-3 text-left">{t.cronColStatus}</th>
                <th className="pb-3 text-left">{t.cronColOutcome}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-650">
              {logs.map((log, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 font-mono text-slate-500 text-xs font-bold">{log.time}</td>
                  <td className="py-3.5 font-extrabold text-slate-800 text-xs">{log.action}</td>
                  <td className="py-3.5">
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded font-mono font-extrabold text-[10px]">
                      {log.status === "SUCCESS" && (lang === 'ar' ? 'مكتمل' : 'SUCCESS')}
                    </span>
                  </td>
                  <td className="py-3.5 text-slate-600 text-xs leading-normal font-medium">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
