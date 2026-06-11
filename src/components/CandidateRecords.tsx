import React, { useState, useEffect } from "react";
import { 
  FileText, Search, Plus, Filter, Download, Trash2, Edit3, 
  CheckCircle2, Clock, HelpCircle, Save, X, Calendar, AlertTriangle
} from "lucide-react";
import { motion } from "motion/react";

interface CandidateRecordsProps {
  token?: string;
  lang?: "en" | "ar";
}

export default function CandidateRecords({ token = "", lang = "en" }: CandidateRecordsProps) {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const isAr = lang === "ar";

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Application");
  const [formStatus, setFormStatus] = useState("Pending");
  const [formDescription, setFormDescription] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const [feedback, setFeedback] = useState("");

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  });

  useEffect(() => {
    fetchRecords();
  }, [searchQuery, filterCategory, filterStatus]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      let url = `/api/user/records?search=${encodeURIComponent(searchQuery)}&category=${filterCategory}&status=${filterStatus}`;
      const res = await fetch(url, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setRecords(data.records);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formCategory || !formStatus || !formDescription) {
      setFeedback(isAr ? "الرجاء تعبئة جميع الحقول المطلوبة." : "Required fields have not been filled.");
      return;
    }

    try {
      setLoading(true);
      const isEdit = editingId !== null;
      const url = isEdit ? `/api/user/records/${editingId}` : "/api/user/records";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: formTitle,
          category: formCategory,
          status: formStatus,
          description: formDescription,
          notes: formNotes
        })
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(isAr ? "تم حفظ السجل بنجاح!" : "Document record saved successfully!");
        resetForm();
        fetchRecords();
        setTimeout(() => setFeedback(""), 3000);
      } else {
        setFeedback(data.error || "Execution error.");
      }
    } catch (e) {
      setFeedback("Server error.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rec: any) => {
    setEditingId(rec.id);
    setFormTitle(rec.title);
    setFormCategory(rec.category);
    setFormStatus(rec.status);
    setFormDescription(rec.description);
    setFormNotes(rec.notes || "");
    setShowAddForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm(isAr ? "هل أنت متأكد من حذف هذا المستند؟" : "Confirm deletion of this candidate workspace document?")) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/user/records/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        fetchRecords();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormTitle("");
    setFormCategory("Application");
    setFormStatus("Pending");
    setFormDescription("");
    setFormNotes("");
    setShowAddForm(false);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(records, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `CareerPilot_Candidate_Records_${new Date().toISOString().slice(0,10)}.json`);
    dlAnchorElem.click();
  };

  const handleExportCSV = () => {
    let headers = ["ID", "Title", "Category", "Status", "Description", "LastUpdated"];
    let rows = records.map(r => [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      r.category,
      r.status,
      `"${r.description.replace(/"/g, '""')}"`,
      r.lastUpdated
    ]);

    let csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CareerPilot_Candidate_Records_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-left" id="candidate_records_root">
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200/50 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600">
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-display font-black text-slate-900 tracking-tight leading-none">
              {isAr ? "مستنداتي وأرشيف التقديم" : "My Workspace Records & Applications"}
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 font-bold mt-1.5 leading-none">
            {isAr ? "إضافة وتحديث ملاحظات الترشيح والوظائف ومستندات السيرة الذاتية المفصلة." : "Create and maintain private logs of interviews, applications, and documents."}
          </p>
        </div>

        {/* Exports buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-205 hover:border-slate-350 bg-white text-slate-650 hover:bg-slate-50 font-bold text-[10.5px] rounded-lg shadow-xs cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            {isAr ? "تصدير مصفوفة JSON" : "Export JSON Map"}
          </button>
          
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-205 hover:border-slate-350 bg-white text-slate-650 hover:bg-slate-50 font-bold text-[10.5px] rounded-lg shadow-xs cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            {isAr ? "تصدير جدول CSV" : "Export CSV Table"}
          </button>

          <button
            onClick={() => { resetForm(); setShowAddForm(true); }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10.5px] rounded-lg shadow-xs cursor-pointer transition-all uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            {isAr ? "إضافة مستند جديد" : "Create Record"}
          </button>
        </div>
      </div>

      {/* Add / Edit Form Overlay Card */}
      {showAddForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 animate-slide-up" id="record_add_edit_panel">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">
              {editingId ? (isAr ? "تعديل مستند التقديم" : "Modify workspace document") : (isAr ? "إنشاء مستند ترشيح جديد" : "Bootstrap private transaction archive")}
            </h3>
            <button 
              onClick={resetForm}
              className="p-1 hover:bg-slate-55 rounded text-slate-400 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
            <div className="md:col-span-2 space-y-4">
              <div className="space-y-1">
                <label className="text-slate-500 block">Title of Assignment / Enterprise</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Senior Solutions Architect role at Tap Payments"
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 block">Required Context / Description</label>
                <textarea
                  rows={4}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Provide background coordinates, application link, requirement specs, or contact details..."
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-850"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-slate-500 block">Category Classification</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none font-bold text-slate-900"
                >
                  <option value="Application">Application Tracker</option>
                  <option value="Interview Details">Interview Notes</option>
                  <option value="Offer">Offers & Assessment</option>
                  <option value="General">Resume/Cover Letters archive</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 block">Milestone Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none font-bold text-slate-900"
                >
                  <option value="Pending">Pending Audit</option>
                  <option value="Completed">Completed Target</option>
                  <option value="Draft">Draft Outline</option>
                  <option value="Archived">Archived Log</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 block">Candidate Notes / Custom Feedback</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Simulated feedback parameters"
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                />
              </div>
            </div>

            {feedback && (
              <div className="md:col-span-3 p-2.5 rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-700 font-mono text-[10.5px]">
                🛡️ {feedback}
              </div>
            )}

            <div className="md:col-span-3 pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-slate-200 hover:border-slate-350 bg-white text-slate-600 font-bold rounded-lg cursor-pointer transition-colors"
              >
                {isAr ? "إلغاء الحفظ" : "Cancel"}
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-650 hover:bg-blue-650 text-white font-black rounded-lg shadow cursor-pointer transition-colors uppercase tracking-wider"
              >
                {isAr ? "حفظ المستند" : "Save Document Record"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Searching & Filter rails */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-4 text-xs">
        
        {/* Keyword Search */}
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder={isAr ? "بحث بالكلمات المفتاحية..." : "Filter record titles, descriptions, private notes..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-2 rounded-lg text-xs"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase tracking-wider font-mono text-[9.5px]">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none font-bold"
          >
            <option value="All">All Categories</option>
            <option value="Application">Application Tracker</option>
            <option value="Interview Details">Interview Notes</option>
            <option value="Offer">Offers & Assessment</option>
            <option value="General">Resume archive</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase tracking-wider font-mono text-[9.5px]">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none font-bold"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending Audit</option>
            <option value="Completed">Completed Target</option>
            <option value="Draft">Draft Outline</option>
            <option value="Archived">Archived Log</option>
          </select>
        </div>

      </div>

      {/* Records main deck cards layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="records_deck_viewport">
        {records.map((rec) => {
          const isPending = rec.status === "Pending";
          const isCompleted = rec.status === "Completed";
          const isDraft = rec.status === "Draft";
          return (
            <div 
              key={rec.id} 
              className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-300 hover:shadow-sm transition-all text-left"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  {/* Category badge */}
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-semibold rounded font-mono text-[8.5px] uppercase tracking-wide">
                    {rec.category}
                  </span>

                  {/* Status badge */}
                  <span className={`px-2 py-0.5 text-[8.5px] font-black font-mono rounded-full uppercase leading-none ${
                    isCompleted 
                      ? "bg-emerald-50 text-emerald-650" 
                      : isPending 
                        ? "bg-amber-50 text-amber-600" 
                        : isDraft
                          ? "bg-slate-100 text-slate-500"
                          : "bg-rose-50 text-rose-500"
                  }`}>
                    ● {rec.status}
                  </span>
                </div>

                {/* Title */}
                <h4 className="text-xs font-black text-slate-900 leading-snug">{rec.title}</h4>
                <p className="text-[11px] text-slate-500 leading-normal">{rec.description}</p>
                
                {rec.notes && (
                  <div className="p-2.5 bg-slate-50 rounded-xl text-[10px] text-slate-650 font-mono leading-relaxed border border-slate-100">
                    <span className="font-extrabold text-indigo-500 uppercase block text-[8.5px] tracking-wider mb-0.5">Note:</span>
                    {rec.notes}
                  </div>
                )}
              </div>

              {/* Card actions footer info */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-1 font-mono font-bold">
                  <Calendar className="w-3 h-3 text-slate-300" />
                  <span>{rec.lastUpdated.substring(0, 10)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(rec)}
                    className="p-1 border border-slate-200 hover:border-slate-350 bg-white text-slate-600 rounded transition-colors cursor-pointer"
                    title="Edit record parameters"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(rec.id)}
                    className="p-1 border border-rose-100 hover:border-rose-300 bg-white text-rose-500 rounded transition-colors cursor-pointer"
                    title="Delete record permanently"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {records.length === 0 && !loading && (
          <div className="col-span-1 md:col-span-2 py-20 bg-white border border-slate-150 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-400 space-y-2">
            <FileText className="w-8 h-8 text-slate-250 animate-pulse" />
            <p className="font-bold text-xs uppercase tracking-wider">{isAr ? "لا توجد مستندات معروضة حالياً." : "No workspace logs stored."}</p>
            <p className="text-[10px] text-slate-400 max-w-xs text-center">{isAr ? "انقر على زر إضافة كراسة جديدة لتبدأ تدوين ملاحظاتك المهنية المشفرة." : "Use the button to spin up transactional records and track your application milestones."}</p>
          </div>
        )}
      </div>

    </div>
  );
}
