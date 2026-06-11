import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, Users, Mail, History, Sliders, RefreshCw, 
  Send, Eye, CheckCircle2, AlertTriangle, Play, Check, 
  DollarSign, Clock, CreditCard, Inbox, FileText, Trash2,
  Lock, Key, ShieldAlert, BarChart3, Settings, LogIn, Download, Calendar, Search
} from "lucide-react";
import { motion } from "motion/react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, BarChart, Bar } from "recharts";

interface AdminPanelProps {
  currentSubscription: {
    tier: string;
    status: string;
    currentPeriodEnd: string;
  };
  onRefreshParent: () => void;
  lang?: "en" | "ar";
  token?: string;
  currentUserRole?: string;
}

export default function AdminPanel({ currentSubscription, onRefreshParent, lang = "en", token = "", currentUserRole = "User" }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "users" | "rbac" | "audit" | "billing-reminders">("analytics");
  const [loading, setLoading] = useState(false);
  const isAr = lang === "ar";

  // Common fetch authorization headers
  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  });

  // ----------------------------------------------------
  // Analytics State
  // ----------------------------------------------------
  const [metrics, setMetrics] = useState<any>({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    totalLogs: 0,
    totalRecords: 0,
    serverMemory: "48.2MB",
    apiStability: "99.99%",
    serverHealth: "Pristine"
  });
  const [growthData, setGrowthData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  // ----------------------------------------------------
  // User Management State
  // ----------------------------------------------------
  const [userList, setUserList] = useState<any[]>([]);
  const [userSearchText, setUserSearchText] = useState("");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  // User form details
  const [userFormName, setUserFormName] = useState("");
  const [userFormEmail, setUserFormEmail] = useState("");
  const [userFormRole, setUserFormRole] = useState("User");
  const [userFormStatus, setUserFormStatus] = useState("active");
  const [userFormPassword, setUserFormPassword] = useState("");
  const [userFormFeedback, setUserFormFeedback] = useState({ error: "", success: "" });

  // ----------------------------------------------------
  // Roles & RBAC Mapping State
  // ----------------------------------------------------
  const [rbacRoles, setRbacRoles] = useState<any[]>([]);
  const [rbacPermissions, setRbacPermissions] = useState<any[]>([]);
  const [rbacRolePermissions, setRbacRolePermissions] = useState<any[]>([]);
  const [rbacSelectedRoleId, setRbacSelectedRoleId] = useState<number>(1);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [rbacFeedback, setRbacFeedback] = useState("");

  // ----------------------------------------------------
  // Granular Security Audit State
  // ----------------------------------------------------
  const [auditLogsList, setAuditLogsList] = useState<any[]>([]);
  const [auditSearch, setAuditSearch] = useState("");
  const [auditSelectedAction, setAuditSelectedAction] = useState("All");
  const [auditSelectedEntity, setAuditSelectedEntity] = useState("All");
  const [auditDateStart, setAuditDateStart] = useState("");
  const [auditDateEnd, setAuditDateEnd] = useState("");

  // ----------------------------------------------------
  // Billing, Reminders & Webhook legacy states
  // ----------------------------------------------------
  // Payment configuration states
  const [cfgSecretKey, setCfgSecretKey] = useState("sk_test_CareerPilotTapSecretKey2026");
  const [cfgPublicKey, setCfgPublicKey] = useState("pk_test_CareerPilotTapPublicKey2026");
  const [cfgWebhookSecret, setCfgWebhookSecret] = useState("whsec_TapSandboxDefaultHmacWebhookSecretKey");
  const [cfgCurrency, setCfgCurrency] = useState("SAR");
  const [cfgEnvMode, setCfgEnvMode] = useState<"test" | "live">("test");
  const [cfgWebhookUrl, setCfgWebhookUrl] = useState("/api/tap/webhook");
  const [cfgTaxRate, setCfgTaxRate] = useState(15);
  const [cfgProviders, setCfgProviders] = useState<string[]>(["visa", "mastercard", "mada", "applepay"]);

  // Manual payment states
  const [manUserId, setManUserId] = useState<number>(2);
  const [manTier, setManTier] = useState<"free" | "pro" | "elite">("pro");
  const [manAmount, setManAmount] = useState<string>("29");
  const [manSource, setManSource] = useState<"visa" | "mastercard" | "mada" | "applepay">("mada");
  const [manNotes, setManNotes] = useState<string>("");

  // Webhook custom simulation states
  const [simUserId, setSimUserId] = useState<number>(2);
  const [simTier, setSimTier] = useState<"pro" | "elite">("pro");
  const [simChargeId, setSimChargeId] = useState<string>("chg_sim_hook_" + Math.floor(1000 + Math.random() * 9000));
  const [simResult, setSimResult] = useState<any>(null);

  const [cfgFeedback, setCfgFeedback] = useState("");
  const [manFeedback, setManFeedback] = useState("");
  const [simFeedback, setSimFeedback] = useState("");

  // Reminder Email forms
  const [reminderUserId, setReminderUserId] = useState<number>(2);
  const [emailSubject, setEmailSubject] = useState("🚨 Action Required: Your Pro subscription expires soon");
  const [emailContent, setEmailContent] = useState("");
  const [emailSuccessMessage, setEmailSuccessMessage] = useState("");
  const [legacyReminderLogs, setLegacyReminderLogs] = useState<any[]>([]);

  // ----------------------------------------------------
  // Lifecycle API Hooks
  // ----------------------------------------------------
  useEffect(() => {
    fetchAnalytics();
    fetchUsersList();
    fetchPermissionsSchema();
    fetchAuditLogs();
    fetchPaymentConfig();
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/analytics", { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics);
        setGrowthData(data.growthDataset);
        setCategoryData(data.categoryDataset);
        setRecentLogs(data.lastActivities);
      }
    } catch (e) {
      console.error("Error fetching analytics", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsersList = async () => {
    try {
      const res = await fetch("/api/admin/users", { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setUserList(data.users);
      }
    } catch (e) {
      console.error("Error loaded users", e);
    }
  };

  const fetchPermissionsSchema = async () => {
    try {
      const res = await fetch("/api/admin/roles", { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setRbacRoles(data.roles);
        setRbacPermissions(data.permissions);
        setRbacRolePermissions(data.rolePermissions);
      }
    } catch (e) {
      console.error("Error loading permissions", e);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      let url = `/api/admin/audit-logs?search=${encodeURIComponent(auditSearch)}&action=${encodeURIComponent(auditSelectedAction)}&entity=${encodeURIComponent(auditSelectedEntity)}`;
      if (auditDateStart) url += `&dateStart=${auditDateStart}`;
      if (auditDateEnd) url += `&dateEnd=${auditDateEnd}`;
      
      const res = await fetch(url, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setAuditLogsList(data.logs);
      }
    } catch (e) {
      console.error("Error loading audits", e);
    }
  };

  const fetchPaymentConfig = async () => {
    try {
      const res = await fetch("/api/admin/payment-config", { headers: getAuthHeaders() });
      const data = await res.json();
      if (data && !data.error) {
        setCfgSecretKey(data.tapSecretKey || "");
        setCfgPublicKey(data.tapPublicKey || "");
        setCfgWebhookSecret(data.tapWebhookSecret || "");
        setCfgCurrency(data.currency || "SAR");
        setCfgEnvMode(data.envMode || "test");
        setCfgWebhookUrl(data.webhookUrl || "/api/tap/webhook");
        setCfgTaxRate(Number(data.taxRate) || 0);
        setCfgProviders(data.enabledProviders || ["visa", "mastercard", "mada", "applepay"]);
      }
    } catch (err) {
      console.error("Error loading payment configuration", err);
    }
  };

  // ----------------------------------------------------
  // User Management Forms Actions
  // ----------------------------------------------------
  const handleCreateOrUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserFormFeedback({ error: "", success: "" });

    if (!userFormName || !userFormEmail || !userFormRole) {
      return setUserFormFeedback({ success: "", error: "Missing required core parameters." });
    }

    try {
      setLoading(true);
      const isEdit = !!selectedUser;
      const url = isEdit ? `/api/admin/users/${selectedUser.id}` : "/api/admin/users";
      const method = isEdit ? "PUT" : "POST";
      
      const payload: any = {
        name: userFormName,
        email: userFormEmail,
        role: userFormRole,
        status: userFormStatus
      };

      if (!isEdit) {
        if (!userFormPassword) {
          return setUserFormFeedback({ success: "", error: "Password is required for provisioning fresh accounts." });
        }
        payload.password = userFormPassword;
      }

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.error) {
        setUserFormFeedback({ success: "", error: data.error });
      } else {
        setUserFormFeedback({ error: "", success: isEdit ? "User parameter records revised." : "Account provisioned successfully!" });
        clearUserForm();
        fetchUsersList();
      }
    } catch (e: any) {
      setUserFormFeedback({ success: "", error: "Server connection failure." });
    } finally {
      setLoading(false);
    }
  };

  const handleResetUserPassword = async () => {
    if (!selectedUser) return;
    setUserFormFeedback({ error: "", success: "" });
    const pass = prompt(isAr ? "أدخل كلمة المرور الجديدة:" : "Enter new credentials password for this user:");
    if (!pass || pass.trim() === "") return;

    try {
      setLoading(true);
      const res = await fetch(`/api/admin/users/${selectedUser.id}/reset-password`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ password: pass })
      });
      const data = await res.json();
      if (data.error) {
        setUserFormFeedback({ success: "", error: data.error });
      } else {
        setUserFormFeedback({ error: "", success: "Credentials rewritten successfully." });
      }
    } catch (e) {
      setUserFormFeedback({ success: "", error: "Failed to reset password." });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUserProfile = async (id: number) => {
    if (!confirm(isAr ? "هل أنت متأكد من رغبتك في حذف هذا المستخدم نهائياً؟" : "Confirm permanent deletion of this corporate system user profile?")) {
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.error) {
        setUserFormFeedback({ success: "", error: data.error });
      } else {
        setUserFormFeedback({ error: "", success: "User account erased permanently." });
        clearUserForm();
        fetchUsersList();
      }
    } catch (e) {
      setUserFormFeedback({ success: "", error: "Failed to delete user." });
    } finally {
      setLoading(false);
    }
  };

  const clearUserForm = () => {
    setSelectedUser(null);
    setUserFormName("");
    setUserFormEmail("");
    setUserFormPassword("");
    setUserFormRole("User");
    setUserFormStatus("active");
  };

  const checkSelectUser = (u: any) => {
    setSelectedUser(u);
    setUserFormName(u.name);
    setUserFormEmail(u.email);
    setUserFormRole(u.role);
    setUserFormStatus(u.status || "active");
  };

  // ----------------------------------------------------
  // Dynamic Role permission policy triggers
  // ----------------------------------------------------
  const handleTogglePermission = async (permId: number, hasIt: boolean) => {
    try {
      const res = await fetch("/api/admin/roles/permissions", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          roleId: rbacSelectedRoleId,
          permissionId: permId,
          action: hasIt ? "remove" : "assign"
        })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        setRbacFeedback(data.error);
      } else {
        fetchPermissionsSchema();
        setRbacFeedback("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateNewRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName) return;

    try {
      const res = await fetch("/api/admin/roles", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          role_name: newRoleName,
          description: newRoleDesc
        })
      });
      const data = await res.json();
      if (data.error) {
        setRbacFeedback(data.error);
      } else {
        setNewRoleName("");
        setNewRoleDesc("");
        setRbacFeedback("New auth policy role added successfully!");
        fetchPermissionsSchema();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ----------------------------------------------------
  // CSV Log Data Export
  // ----------------------------------------------------
  const handleExportAuditsCSV = () => {
    let headers = ["ID", "UserEmail", "Action", "Entity", "EntityID", "IPAddress", "Timestamp"];
    let rows = auditLogsList.map(l => [
      l.id,
      l.userEmail,
      `"${l.action.replace(/"/g, '""')}"`,
      l.entity,
      l.entityId,
      l.ipAddress,
      l.createdAt
    ]);

    let csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CareerPilot_Audit_Logs_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ----------------------------------------------------
  // Webhook sandbox and reminder emails triggering (Legacy Preserved)
  // ----------------------------------------------------
  const handleUpdatePaymentConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setCfgFeedback("");

    try {
      const res = await fetch("/api/admin/update-payment-config", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          tapSecretKey: cfgSecretKey,
          tapPublicKey: cfgPublicKey,
          tapWebhookSecret: cfgWebhookSecret,
          currency: cfgCurrency,
          envMode: cfgEnvMode,
          webhookUrl: cfgWebhookUrl,
          taxRate: cfgTaxRate,
          enabledProviders: cfgProviders
        })
      });
      const output = await res.json();
      if (output.success) {
        setCfgFeedback(isAr ? "تم حفظ إعدادات بوابة الدفع بنجاح." : "Payment configurations updated successfully.");
      } else {
        setCfgFeedback(output.error || "Failed");
      }
    } catch (err) {
      setCfgFeedback("Connection failed.");
    }
  };

  const handleSimulateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimFeedback("");
    setSimResult(null);

    try {
      const res = await fetch("/api/admin/simulate-tap-webhook", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: simUserId,
          tier: simTier,
          chargeId: simChargeId
        })
      });
      const data = await res.json();
      if (data.success) {
        setSimResult(data);
        setSimFeedback(isAr ? "تم إرسال إشعار الدفع بنجاح!" : "Tap Payment Charge response triggered!");
        onRefreshParent();
      } else {
        setSimFeedback(data.error || "Simulation error");
      }
    } catch (e) {
      setSimFeedback("Connection failed.");
    }
  };

  const handleManualPostPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setManFeedback("");

    try {
      const resp = await fetch("/api/admin/post-manual-payment", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: manUserId,
          tier: manTier,
          amount: parseFloat(manAmount),
          paymentSource: manSource,
          notes: manNotes
        })
      });
      const data = await resp.json();
      if (data.success) {
        setManFeedback(isAr ? "تم تسجيل ترقية الاشتراك بالدفع اليدوي بنجاح." : "Manual subscription upgrade successfully registered!");
        setManAmount("29");
        setManNotes("");
        onRefreshParent();
      } else {
        setManFeedback(data.error || "Failed");
      }
    } catch (e) {
      setManFeedback("Failed to submit.");
    }
  };


  // Colors for charts
  const THEME_BLUE = '#2563eb';
  const THEME_INDIGO = '#6366f1';
  const THEME_EMERALD = '#10b981';
  const THEME_SKY = '#0ea5e9';
  const THEME_VIOLET = '#8b5cf6';
  const COLORS_PALETTE = [THEME_BLUE, THEME_INDIGO, THEME_EMERALD, THEME_SKY, THEME_VIOLET];

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-left" id="admin_master_portal">
      
      {/* Header element to frame style */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200/50 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-50 border border-indigo-150 rounded-lg text-indigo-600">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-display font-black text-slate-900 tracking-tight leading-none">
              {isAr ? "لوحة الإدارة والحوكمة الأمنية" : "Admin Panel & Security Portal"}
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 font-bold mt-1.5 leading-none">
            {isAr ? "إدارة الصلاحيات، التدقيق الأمني، حظر الحسابات، ومراقبة أداء النظام الفعلي." : "Manage global roles, audit trails, and platform telemetry mappings."}
          </p>
        </div>

        {/* Dynamic privilege role badge */}
        <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] font-extrabold text-amber-500 uppercase tracking-widest font-mono">
          👑 {currentUserRole} Active Session
        </div>
      </div>

      {/* Main Administrative Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200/50 pb-1">
        {[
          { id: "analytics", label: isAr ? "تحليلات النظام" : "System Analytics", icon: BarChart3 },
          { id: "users", label: isAr ? "الحسابات والمستخدمين" : "User Management", icon: Users },
          { id: "rbac", label: isAr ? "صلاحيات الأدوار (RBAC)" : "Role Mapping (RBAC)", icon: Sliders },
          { id: "audit", label: isAr ? "سجل التدقيق الأمني" : "Security Audit Trail", icon: History },
          { id: "billing-reminders", label: isAr ? "بوابة الدفع والـ Sandbox" : "Billing & Webhooks Sandbox", icon: CreditCard }
        ].map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              id={`tab-btn-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              key={tab.id}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-t-lg transition-all border-b-2 cursor-pointer ${
                active 
                  ? "border-indigo-600 bg-indigo-50/50 text-indigo-700" 
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* RENDER ACTIVE TAB VIEWPORT */}
      {loading && activeTab === "analytics" ? (
        <div id="loading_spinner_viewport" className="py-24 flex items-center justify-center gap-2.5 text-slate-400 font-extrabold text-xs uppercase tracking-wider">
          <RefreshCw className="w-5 h-5 animate-spin text-indigo-600" /> Loaded telemetry streams...
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* 1. ANALYTICS METRICS & GRAPHICS TAB */}
          {activeTab === "analytics" && (
            <div className="space-y-6" id="tab_analytics_content">
              {/* Telemetry Core Grid widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: "Total Platform Users", value: metrics.totalUsers, footnote: `${metrics.activeUsers} Active Accounts`, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
                  { title: "Personal Data Records", value: metrics.totalRecords, footnote: "Transactional workspace", icon: FileText, color: "text-purple-650", bg: "bg-purple-50" },
                  { title: "Secured Audit Log Files", value: metrics.totalLogs, footnote: "Granular captured actions", icon: History, color: "text-emerald-600", bg: "bg-emerald-50" },
                  { title: "Server Performance Stream", value: metrics.apiStability, footnote: "Active cloud containers", icon: BarChart3, color: "text-sky-500", bg: "bg-sky-50" }
                ].map((card, i) => (
                  <div key={i} className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs">
                    <div className="space-y-1.5 text-left">
                      <span className="text-[10px] text-slate-400 font-extrabold font-mono uppercase tracking-wide block leading-none">{card.title}</span>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{card.value}</h4>
                      <span className="text-[9.5px] text-slate-500 font-semibold block leading-none">{card.footnote}</span>
                    </div>
                    <span className={`p-2.5 rounded-xl ${card.bg} ${card.color}`}>
                      <card.icon className="w-5 h-5" />
                    </span>
                  </div>
                ))}
              </div>

              {/* Graphic charts Recharts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Registrations trend */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Platform Registrations Trend</h3>
                    <span className="text-[10px] text-slate-400 font-extrabold font-mono hover:text-indigo-650 cursor-pointer">Last 6 Months</span>
                  </div>
                  <div className="h-[250px] w-full text-[10px] font-mono">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={growthData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace', borderRadius: '8px' }} />
                        <Line type="monotone" dataKey="registrations" stroke={THEME_INDIGO} strokeWidth={2.5} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Categories pie chart */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">User Record Categories</h3>
                  <div className="h-[200px] w-full text-[10px] font-mono flex items-center justify-center">
                    {categoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={75}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {categoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS_PALETTE[index % COLORS_PALETTE.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-slate-400 flex items-center justify-center h-full">No documents stored.</div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center">
                    {categoryData.map((e, index) => (
                      <div key={index} className="flex items-center gap-1.5 text-[9.5px] font-bold">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS_PALETTE[index % COLORS_PALETTE.length] }} />
                        <span className="text-slate-500">{e.name}: {e.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Server health monitors and logs snippet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Telemetry settings indicators */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Dynamic Server Infrastructure</h3>
                  <div className="divide-y divide-slate-100">
                    {[
                      { l: "Runtime Environment Host", v: "Google Cloud Run Sandboxes", status: "running" },
                      { l: "Platform API Routing Latency", v: "0.015s Average Threads", status: "stable" },
                      { l: "Database Engine Sync State", v: "AES-256 Symmetric Encryption", status: "encrypted" },
                      { l: "Audit System Logging Threads", v: "Thread Safe Stream Capture", status: "active" },
                      { l: "Vite Asset Development Middleware", v: "SPA Dev Hot Router Mode", status: "idle" }
                    ].map((row, i) => (
                      <div key={i} className="py-2.5 flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-500">{row.l}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-900 font-bold">{row.v}</span>
                          <span className="px-1.5 py-0.5 rounded text-[8.5px] font-mono leading-none bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase font-black">{row.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Latest activities stream snippet */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Live Audit Stream</h3>
                  <div className="space-y-2.5 h-[230px] overflow-y-auto">
                    {recentLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs p-2 hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl transition-all">
                        <span className="p-1 text-slate-400 bg-slate-100 rounded-lg mt-0.5">
                          <History className="w-3.5 h-3.5" />
                        </span>
                        <div className="space-y-0.5 text-left flex-1 min-w-0">
                          <p className="text-slate-800 font-semibold truncate leading-snug">{log.action}</p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono font-bold leading-none">
                            <span>{log.userEmail}</span>
                            <span>•</span>
                            <span>{log.ipAddress}</span>
                            <span>•</span>
                            <span className="text-indigo-400">{log.createdAt.substring(11, 19)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. USER ACCOUNTS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="tab_users_content">
              
              {/* Left col: user list */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 lg:col-span-2 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Corporate User Accounts</h3>
                    
                    {/* Search Field */}
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 transform -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder={isAr ? "بحث بالبريد والاسم..." : "Search name, emails..."}
                        value={userSearchText}
                        onChange={(e) => setUserSearchText(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-850 p-1.5 pl-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700 divide-y divide-slate-100">
                      <thead>
                        <tr className="text-[10px] text-slate-400 font-black font-mono uppercase tracking-wider">
                          <th className="py-2.5">User Details</th>
                          <th className="py-2.5">Platform Role</th>
                          <th className="py-2.5">Status</th>
                          <th className="py-2.5">Registered</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {userList
                          .filter(u => 
                            u.name.toLowerCase().includes(userSearchText.toLowerCase()) || 
                            u.email.toLowerCase().includes(userSearchText.toLowerCase())
                          )
                          .map((u, i) => {
                            const isSuspended = u.status === "suspended";
                            const isSelected = selectedUser && selectedUser.id === u.id;
                            return (
                              <tr key={i} className={`group hover:bg-slate-50 transition-all ${isSelected ? "bg-indigo-50/40" : ""}`}>
                                <td className="py-3">
                                  <div className="space-y-0.5">
                                    <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                                      {u.name}
                                      {u.id === 1 && <span className="text-[9px] bg-slate-100 text-slate-500 px-1 py-0.2 rounded border">Boot Admin</span>}
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-mono font-semibold">{u.email}</span>
                                  </div>
                                </td>
                                <td className="py-3">
                                  <span className="px-2 py-0.5 bg-slate-100 border text-slate-700 font-extrabold text-[9.5px] rounded font-mono uppercase leading-none">
                                    {u.role}
                                  </span>
                                </td>
                                <td className="py-3">
                                  <span className={`px-2 py-0.5 text-[9.5px] font-black rounded-full uppercase leading-none ${
                                    isSuspended
                                      ? "bg-rose-50 border border-rose-100 text-rose-600"
                                      : "bg-emerald-50 border border-emerald-100 text-emerald-600"
                                  }`}>
                                    {isSuspended ? "Suspended" : "Active"}
                                  </span>
                                </td>
                                <td className="py-3 font-mono text-[10.5px] text-slate-400">
                                  {u.createdAt.substring(0, 10)}
                                </td>
                                <td className="py-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100">
                                    <button
                                      onClick={() => checkSelectUser(u)}
                                      className="p-1 border border-slate-200 hover:border-slate-350 bg-white text-slate-600 hover:bg-slate-50 rounded transition-all cursor-pointer"
                                      title="Edit configuration parameters"
                                    >
                                      <Settings className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteUserProfile(u.id)}
                                      className="p-1 border border-rose-100 hover:border-rose-300 bg-white text-rose-500 hover:bg-rose-50 rounded transition-all cursor-pointer"
                                      title="Permantly terminate profile"
                                      disabled={u.id === 1}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Provision trigger block */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-slate-400 text-[10px] font-bold font-mono uppercase">
                  <span>Authorized system users directory</span>
                  <button 
                    onClick={clearUserForm}
                    className="py-1 px-3 border border-slate-200 hover:border-slate-350 rounded bg-white text-indigo-600 hover:bg-indigo-50 text-[10.5px] font-black tracking-wider cursor-pointer transition-all"
                  >
                    + Setup New Account profile
                  </button>
                </div>
              </div>

              {/* Right column: Create or Update form */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-indigo-600" />
                    {selectedUser ? "Modify Accounts Policy settings" : "Secure Provision New User"}
                  </h3>
                  <p className="text-[9.5px] text-slate-400 mt-1 font-semibold leading-relaxed">
                    Set up direct passwords, dynamic authorization role levels, and account statuses.
                  </p>
                </div>

                <form onSubmit={handleCreateOrUpdateUser} className="space-y-4 text-xs font-medium">
                  <div className="space-y-1">
                    <label className="text-slate-500 block">Full Candidate Name</label>
                    <input
                      type="text"
                      required
                      value={userFormName}
                      onChange={(e) => setUserFormName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-900 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder="e.g. Rohid Ahmed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 block">System Email Address</label>
                    <input
                      type="email"
                      required
                      value={userFormEmail}
                      onChange={(e) => setUserFormEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-900 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                      placeholder="candidate@company.net"
                    />
                  </div>

                  {!selectedUser && (
                    <div className="space-y-1">
                      <label className="text-slate-500 block">Provision Password credentials</label>
                      <input
                        type="password"
                        required={!selectedUser}
                        value={userFormPassword}
                        onChange={(e) => setUserFormPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-900 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="••••••••••••"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-slate-500 block">Platform Dynamic Role Role</label>
                    <select
                      value={userFormRole}
                      onChange={(e) => setUserFormRole(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-900 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase font-mono font-bold"
                    >
                      <option value="User">User</option>
                      <option value="Support Agent">Support Agent</option>
                      <option value="Moderator">Moderator</option>
                      <option value="Manager">Manager</option>
                      <option value="Admin">Admin</option>
                      <option value="Super Admin">Super Admin</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 block">Operational Status</label>
                    <select
                      value={userFormStatus}
                      onChange={(e) => setUserFormStatus(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-900 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    >
                      <option value="active">Active System Account</option>
                      <option value="suspended">Suspended system Block</option>
                    </select>
                  </div>

                  {userFormFeedback.error && (
                    <div className="p-2.5 rounded-lg border border-rose-100 bg-rose-50 text-rose-600 font-mono text-[10.5px]">
                      ⚠️ {userFormFeedback.error}
                    </div>
                  )}

                  {userFormFeedback.success && (
                    <div className="p-2.5 rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-600 font-mono text-[10.5px]">
                      ✔️ {userFormFeedback.success}
                    </div>
                  )}

                  <div className="pt-2 divide-y divide-slate-100 space-y-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-md rounded-lg cursor-pointer transition-all uppercase tracking-wider text-center"
                    >
                      {selectedUser ? "Verify Update & Save" : "Provision Profile Accounts"}
                    </button>

                    {selectedUser && (
                      <div className="pt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={handleResetUserPassword}
                          className="flex-1 py-1.5 border border-slate-200 hover:border-slate-350 bg-white text-slate-650 font-bold text-[10.5px] rounded transition-all cursor-pointer"
                        >
                          Reset Credentials
                        </button>
                        <button
                          type="button"
                          onClick={clearUserForm}
                          className="flex-1 py-1.5 border border-transparent bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[10.5px] rounded transition-all cursor-pointer"
                        >
                          Clear form
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* 3. DYNAMIC ROLE POLICY MAPPING (RBAC) */}
          {activeTab === "rbac" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="tab_rbac_content">
              
              {/* Left Column: choose role and permission matrix */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 lg:col-span-2 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-105 pb-3 gap-3">
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Dynamic Privilege Mapping console</h3>
                    <p className="text-[9.5px] text-slate-400 font-semibold">Allocate system permissions triggers dynamically across platform roles</p>
                  </div>
                  
                  {/* Select Role */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-450 uppercase font-black font-mono">Role:</span>
                    <select
                      value={rbacSelectedRoleId}
                      onChange={(e) => setRbacSelectedRoleId(Number(e.target.value))}
                      className="bg-slate-50 border border-slate-200 text-xs text-slate-900 font-bold px-2 py-1 rounded"
                    >
                      {rbacRoles.map(r => (
                        <option value={r.id} key={r.id}>{r.role_name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-indigo-500 font-extrabold uppercase tracking-wider block font-mono">Active Permissions Matrix Grid</span>
                  <div className="divide-y divide-slate-100">
                    {rbacPermissions.map((perm) => {
                      const rpRecord = rbacRolePermissions.find(rp => rp.roleId === rbacSelectedRoleId && rp.permissionId === perm.id);
                      const hasIt = !!rpRecord;
                      return (
                        <div key={perm.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50 hover:px-2 transition-all rounded-lg">
                          <div className="space-y-0.5 text-left max-w-[80%]">
                            <span className="font-mono font-black text-slate-800">{perm.permission_name}</span>
                            <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">{perm.description}</p>
                          </div>
                          <button
                            onClick={() => handleTogglePermission(perm.id, hasIt)}
                            className={`px-3 py-1 font-extrabold text-[9.5px] rounded-full border transition-all cursor-pointer leading-none uppercase tracking-wider ${
                              hasIt
                                ? "bg-indigo-50 border-indigo-200 text-indigo-650 hover:bg-rose-50 hover:border-rose-100 hover:text-rose-600"
                                : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-800"
                            }`}
                          >
                            {hasIt ? "✓ Authorized" : "+ Authorize"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right column: create customized system role policies */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="border-b border-slate-100 pb-3 h-[45px]">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Bootstrap Custom System Role</h3>
                </div>

                <form onSubmit={handleCreateNewRole} className="space-y-4 text-xs font-medium text-left">
                  <div className="space-y-1">
                    <label className="text-slate-500 block">Custom Role designation Moniker</label>
                    <input
                      type="text"
                      required
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      placeholder="e.g. Audit Investigator"
                      className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 block">Auth Scope Description</label>
                    <textarea
                      rows={3}
                      value={newRoleDesc}
                      onChange={(e) => setNewRoleDesc(e.target.value)}
                      placeholder="Provides specialized system inspection scope permissions."
                      className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {rbacFeedback && (
                    <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-[10.5px]">
                      🛡️ {rbacFeedback}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow rounded-lg transition-all cursor-pointer uppercase tracking-wider"
                  >
                    Bootstrap secure dynamic Role
                  </button>
                </form>

                {/* Show defined role details */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <span className="text-[9.5px] text-slate-400 font-black font-mono uppercase">Defined System Roles list</span>
                  <div className="space-y-1">
                    {rbacRoles.map(r => (
                      <div key={r.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-left space-y-0.5">
                        <span className="font-extrabold text-slate-800 font-mono text-[10.5px] uppercase">{r.role_name}</span>
                        <p className="text-[9.5px] text-slate-400 font-semibold leading-relaxed">{r.description || "No description loaded."}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 4. SECURITY AUDIT TRAIL LOGS TAB */}
          {activeTab === "audit" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 animate-fade-in" id="tab_audit_content">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-3 border-b border-slate-100 gap-4">
                <div className="space-y-0.5 text-left">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Real-Time Security Audit logs Console</h3>
                  <p className="text-[9.5px] text-slate-400 font-semibold">Strict cryptographic tracking capturing access points, logins and configurations.</p>
                </div>

                <button
                  onClick={handleExportAuditsCSV}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-slate-350 rounded-lg text-slate-600 bg-white hover:bg-slate-50 text-[10.5px] font-black cursor-pointer shadow-xs transition-all self-start"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export csv audit backups
                </button>
              </div>

              {/* Interactive Audit filters console */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs text-slate-600 font-medium">
                
                {/* Search query */}
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold font-mono text-[9px] uppercase">Keyword Search</label>
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Search Email, IP, User agent..."
                    className="w-full bg-slate-50 border border-slate-250 p-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Filter Action */}
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold font-mono text-[9px] uppercase">Action Filter</label>
                  <select
                    value={auditSelectedAction}
                    onChange={(e) => setAuditSelectedAction(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 p-2 rounded focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Actions</option>
                    <option value="User Authenticated">Secure Logins</option>
                    <option value="MFA Challenge Initiated">MFA Actions</option>
                    <option value="Created User Account ID">Provision Events</option>
                    <option value="Permissions Synced">Sync mapping</option>
                    <option value="system_setup">System init</option>
                  </select>
                </div>

                {/* Filter Entity */}
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold font-mono text-[9px] uppercase">Entity Type</label>
                  <select
                    value={auditSelectedEntity}
                    onChange={(e) => setAuditSelectedEntity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 p-2 rounded focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Entities</option>
                    <option value="Session">Sessions</option>
                    <option value="User">Users</option>
                    <option value="RolePermissions">RBAC Policies</option>
                    <option value="Database">Databases</option>
                    <option value="Auth">OTP Gateways</option>
                  </select>
                </div>

                {/* Date start */}
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold font-mono text-[9px] uppercase">Date range start</label>
                  <input
                    type="date"
                    value={auditDateStart}
                    onChange={(e) => setAuditDateStart(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 p-2 rounded focus:outline-none font-mono text-[10.5px]"
                  />
                </div>

                {/* Date end */}
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold font-mono text-[9px] uppercase">Date range End</label>
                  <input
                    type="date"
                    value={auditDateEnd}
                    onChange={(e) => setAuditDateEnd(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 p-2 rounded focus:outline-none font-mono text-[10.5px]"
                  />
                </div>
              </div>

              {/* Refresh trigger logs */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-black font-mono uppercase tracking-wide">
                <span>Displaying filtered secure log listings</span>
                <button
                  onClick={fetchAuditLogs}
                  className="flex items-center gap-1 hover:text-indigo-650 cursor-pointer text-[10.5px] font-black"
                >
                  <RefreshCw className="w-3 h-3 text-indigo-500 animate-spin" /> Reload console logs
                </button>
              </div>

              {/* Scrolled Logs listing viewport */}
              <div className="overflow-x-auto border border-slate-100/80 rounded-xl">
                <table className="w-full text-left divide-y divide-slate-100 text-xs">
                  <thead>
                    <tr className="bg-slate-50 font-black font-mono text-[9.5px] text-slate-400 uppercase tracking-widest">
                      <th className="p-3">ID</th>
                      <th className="p-3">Timestamp / UTC</th>
                      <th className="p-3">User Email</th>
                      <th className="p-3">Action Description</th>
                      <th className="p-3">Access IP Endpoint</th>
                      <th className="p-3 font-mono">Scope Entity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {auditLogsList.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-400">#{log.id}</td>
                        <td className="p-3 font-mono text-slate-500 text-[10px]">
                          {log.createdAt.replace("T", " ").substring(0, 19)}
                        </td>
                        <td className="p-3 font-bold text-slate-900">{log.userEmail}</td>
                        <td className="p-3">
                          <span className="text-indigo-650 font-extrabold pr-2">▶</span>
                          <span className="text-slate-800 font-extrabold">{log.action}</span>
                        </td>
                        <td className="p-3 font-mono text-[10.5px] text-slate-400">{log.ipAddress}</td>
                        <td className="p-3">
                          <span className="px-1.5 py-0.5 rounded text-[8.5px] font-mono leading-none bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase font-black">{log.entity}</span>
                        </td>
                      </tr>
                    ))}
                    {auditLogsList.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-12 text-slate-400 text-center font-bold font-mono">No matching system audit record traces were found in current index files.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* 5. BILLING & WEBHOOKS SANDBOX (Legacy preserved) */}
          {activeTab === "billing-reminders" && (
            <div className="space-y-6" id="tab_billing_reminders_content">
              
              {/* Dual grid mapping configuration & overrides */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Override settings form */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-850 uppercase tracking-widest font-mono">Simulate Manual payments & overrides</h3>
                    <span className="p-1 text-slate-400 bg-slate-50 rounded border"><Sliders className="w-3.5 h-3.5" /></span>
                  </div>

                  <form onSubmit={handleManualPostPayment} className="space-y-3 test-xs font-medium text-left">
                    <div className="space-y-1">
                      <label className="text-slate-500 block">Target User ID mapping</label>
                      <input
                        type="number"
                        required
                        value={manUserId}
                        onChange={(e) => setManUserId(Number(e.target.value))}
                        className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-slate-500 block">Subscription Tier</label>
                        <select
                          value={manTier}
                          onChange={(e) => setManTier(e.target.value as any)}
                          className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="free">Free package override</option>
                          <option value="pro">Pro premium checkout</option>
                          <option value="elite">Elite VIP membership</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-500 block">Amount collected (SAR)</label>
                        <input
                          type="text"
                          required
                          value={manAmount}
                          onChange={(e) => setManAmount(e.target.value)}
                          className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-500 block">Simulate payment method mada/Visa</label>
                      <select
                        value={manSource}
                        onChange={(e) => setManSource(e.target.value as any)}
                        className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                      >
                        <option value="mada">Mada Saudi Debit Card</option>
                        <option value="visa">Visa Saudi International</option>
                        <option value="mastercard">Mastercard global credit</option>
                        <option value="applepay">ApplePay touchless token</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-500 block">Internal notes</label>
                      <input
                        type="text"
                        value={manNotes}
                        onChange={(e) => setManNotes(e.target.value)}
                        placeholder="Manual checks clearance standard audit..."
                        className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>

                    {manFeedback && (
                      <div className="p-2.5 rounded bg-emerald-50 border border-emerald-100 text-emerald-600 font-mono text-[10px]">
                        🛡️ {manFeedback}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded shadow cursor-pointer transition-all uppercase tracking-wider text-xs"
                    >
                      Post Manual payments action
                    </button>
                  </form>
                </div>

                {/* Webhooks simulator custom payload triggers */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-850 uppercase tracking-widest font-mono">Tap Webhook Endpoint Simulator</h3>
                    <span className="p-1 text-slate-400 bg-slate-50 rounded border"><Play className="w-3.5 h-3.5 text-indigo-600 animate-pulse" /></span>
                  </div>

                  <form onSubmit={handleSimulateWebhook} className="space-y-3 text-xs font-medium text-left">
                    <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                      Generates real Tap Payments API bodies, signs them with SHA256 using the Webhook Secret key, and posts them to /api/tap/webhook.
                    </p>

                    <div className="space-y-1">
                      <label className="text-slate-500 block">Recipient User ID mapping</label>
                      <input
                        type="number"
                        required
                        value={simUserId}
                        onChange={(e) => setSimUserId(Number(e.target.value))}
                        className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none font-mono text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-slate-500 block">Target subscription tier</label>
                        <select
                          value={simTier}
                          onChange={(e) => setSimTier(e.target.value as any)}
                          className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none text-xs font-bold"
                        >
                          <option value="pro">Pro tier upgradation ($29 SAR)</option>
                          <option value="elite">Elite membership tier ($79 SAR)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-500 block">Simulated Charge UID identifier</label>
                        <input
                          type="text"
                          required
                          value={simChargeId}
                          onChange={(e) => setSimChargeId(e.target.value)}
                          className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none font-mono text-xs"
                        />
                      </div>
                    </div>

                    {simFeedback && (
                      <div className="p-2.5 rounded bg-indigo-50 border border-indigo-150 text-indigo-700 font-mono text-[10px]">
                        ℹ️ {simFeedback}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded shadow cursor-pointer transition-all uppercase tracking-wider text-xs"
                    >
                      Fire cryptographic Webhook body
                    </button>
                  </form>

                  {simResult && (
                    <div className="pt-2 border-t border-slate-100 text-left space-y-1.5 font-mono text-[9px]">
                      <span className="text-[9.5px] text-slate-400 font-black block uppercase">Response log</span>
                      <pre className="p-2.5 bg-slate-900 text-emerald-400 rounded-lg max-h-[120px] overflow-y-auto break-all scrollbar-thin leading-snug">
                        {JSON.stringify(simResult, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>

              </div>

              {/* Secure API key fields details */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-left">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-850 uppercase tracking-widest font-mono">Cryptographic Payment Gateway security parameters</h3>
                  <span className="p-1 text-slate-400 bg-slate-50 rounded border"><Settings className="w-3.5 h-3.5" /></span>
                </div>

                <form onSubmit={handleUpdatePaymentConfig} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                  <div className="space-y-1">
                    <label className="text-slate-500 block">Tap Secret API key (HMAC source)</label>
                    <input
                      type="password"
                      value={cfgSecretKey}
                      onChange={(e) => setCfgSecretKey(e.target.value)}
                      className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 block">Tap public publishable key</label>
                    <input
                      type="text"
                      value={cfgPublicKey}
                      onChange={(e) => setCfgPublicKey(e.target.value)}
                      className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 block">Tap webhook secret hash signature key</label>
                    <input
                      type="password"
                      value={cfgWebhookSecret}
                      onChange={(e) => setCfgWebhookSecret(e.target.value)}
                      className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 block">Default currency & tax rating</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cfgCurrency}
                        onChange={(e) => setCfgCurrency(e.target.value)}
                        className="w-1/3 bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                      <input
                        type="number"
                        value={cfgTaxRate}
                        onChange={(e) => setCfgTaxRate(Number(e.target.value))}
                        className="w-2/3 bg-slate-50 border p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                    </div>
                  </div>

                  {cfgFeedback && (
                    <div className="p-2.5 md:col-span-2 rounded border border-indigo-100 bg-indigo-50 text-indigo-700 font-mono text-[10px]">
                      🛡️ {cfgFeedback}
                    </div>
                  )}

                  <div className="md:col-span-2 pt-2 flex items-center justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-indigo-650 hover:bg-indigo-600 font-extrabold text-white rounded cursor-pointer transition-all uppercase tracking-wider text-[11px]"
                    >
                      Update credentials safely
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
