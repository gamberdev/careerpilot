import crypto from "crypto";
import fs from "fs";
import path from "path";
import { UserSession, ConsentRecord } from "./types.js";

// Set up stable encryption key from dedicated environment variable
// CRITICAL: Do NOT derive from API keys - use dedicated ENCRYPTION_KEY
const STABLE_SECRET = process.env.ENCRYPTION_KEY || process.env.SECRET_KEY;

if (!STABLE_SECRET) {
  const errorMsg = "ENCRYPTION_KEY environment variable not set. This is required for secure data encryption.";
  console.warn(`⚠️  ${errorMsg}`);
  if (process.env.NODE_ENV === "production") {
    throw new Error(errorMsg);
  }
}

const ENCRYPTION_SALT = process.env.ENCRYPTION_SALT || "career_pilot_salt_v1";
const ENCRYPTION_KEY = crypto.scryptSync(
  STABLE_SECRET || "CareerPilotStableKey32ByteLengthSecret!!_PLEASE_SET_ENV_VAR",
  ENCRYPTION_SALT,
  32
);
const IV_LENGTH = 16;
const DB_FILE_PATH = path.join(process.cwd(), "database.encrypted");

export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
}

export interface DatabaseState {
  session: {
    authenticated: boolean;
    user: {
      id: number;
      openId: string;
      name: string;
      email: string;
      role: string;
      createdAt: string;
    } | null;
    token: string | null;
  };
  settings: {
    id: number;
    userId: number;
    apifyTokenSet: boolean;
    llmProvider: string;
    llmApiKeySet: boolean;
    backgroundSummary: string;
    googleDriveConnected: "true" | "false";
    googleSheetsConnected: "true" | "false";
    googleGmailConnected: "true" | "false";
    dailyScrapeEnabled: boolean;
    dailyScrapeTime: string;
    apifyToken?: string;
    llmApiKey?: string;
    masterResume?: string;
    createdAt: string;
    updatedAt: string;
  };
  jobs: Array<{
    id: number;
    jobTitle: string;
    company: string;
    location: string;
    jobDescription: string;
    applyUrl: string;
    careerPageUrl: string;
    postedDate: string;
    score: number;
    status: "new" | "applied" | "interviewing" | "offered" | "rejected";
    skillsMatch: number;
    experienceMatch: number;
    locationMatch: number;
    reasoning: string;
  }>;
  resumes: Array<{
    id: number;
    jobId: number;
    content: string;
    createdAt: string;
  }>;
  subscription: {
    id: number;
    userId: number;
    tier: "free" | "pro" | "elite";
    status: "active" | "canceled" | "inactive";
    currentPeriodStart: string;
    currentPeriodEnd: string;
    tapChargeId: string;
    createdAt: string;
  };
  users?: Array<{
    id: number;
    openId: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
    passwordHash?: string;
    salt?: string;
    verified?: boolean;
    verificationToken?: string | null;
    resetToken?: string | null;
    consentGiven?: boolean;
    consentTimestamp?: string;
  }>;
  sessions?: Array<UserSession>;
  consentRecords?: Array<ConsentRecord>;
  subscriptions?: Array<{
    id: number;
    userId: number;
    tier: "free" | "pro" | "elite";
    status: "active" | "canceled" | "inactive";
    currentPeriodStart: string;
    currentPeriodEnd: string;
    tapChargeId: string;
    createdAt: string;
  }>;
  reminderEmails?: Array<{
    id: number;
    userId: number;
    recipientEmail: string;
    subject: string;
    content: string;
    sentAt: string;
    status: "sent" | "opened" | "clicked_renew";
    actionUrl: string;
  }>;
  billingAudits?: Array<{
    id: number;
    timestamp: string;
    action: string;
    adminUser: string;
    details: string;
  }>;
  paymentConfig?: {
    tapSecretKey: string;
    tapPublicKey: string;
    tapWebhookSecret: string;
    currency: string;
    envMode: "test" | "live";
    webhookUrl: string;
    taxRate: number;
    enabledProviders: string[];
  };
  roles?: Array<{
    id: number;
    role_name: string;
    description: string;
  }>;
  permissions?: Array<{
    id: number;
    permission_name: string;
    description: string;
  }>;
  rolePermissions?: Array<{
    roleId: number;
    permissionId: number;
  }>;
  auditLogs?: Array<{
    id: number;
    userId: number | null;
    userEmail: string;
    action: string;
    entity: string;
    entityId: string;
    ipAddress: string;
    userAgent: string;
    createdAt: string;
  }>;
  userRecords?: Array<{
    id: number;
    userId: number;
    title: string;
    category: string;
    status: string;
    description: string;
    lastUpdated: string;
    notes: string;
  }>;
}

const DEFAULT_RESUME_TEMPLATE = `AHMED AL-SAUD
Senior IT Operations Manager
ahmed.alsaud@example.com | +966 50 123 4567 | Riyadh, Saudi Arabia | linkedin.com/in/ahmed-alsaud

PROFESSIONAL SUMMARY
Results-driven IT Operations Manager with 8+ years of experience leading multi-million-project infrastructure operations, cloud migrations (AWS/Azure), and High-Performance SLA management. Proven track record optimizing IT service delivery, DevOps velocity, and disaster recovery architectures (BCP/DR) across enterprise environments in the GCC region.

CORE COMPETENCIES
- Infrastructure & Cloud Architecture (AWS, Azure, Hybrid Cloud)
- DevOps Automations (CI/CD, Terraform, Ansible, Docker)
- High-SLA Support Operations (ITIL, ITSM ServiceNow)
- Team Leadership & Cross-Functional Collaboration
- IT Budget Allocation & Vendor Relationship Auditing
- Saudi Regulatory Compliance & General IT Security

PROFESSIONAL EXPERIENCE
Senior IT Operations Manager | TechSolutions Inc. | Riyadh, Saudi Arabia | 2021 – Present
- Lead a high-performing team of 12 IT engineers overseeing critical hybrid cloud infrastructures, maintaining 99.99% system availability.
- Orchestrated seamless migrations of on-premises legacy datacenters to Azure/AWS environments, cutting operations cost by 28%.
- Formulated and iterated robust automated monitoring tools (Datadog, Prometheus) saving average incident response time by 35%.
- Streamlined corporate IT operations based on compliance specifications, ensuring data security and disaster resilience.

Systems Operations Engineer | NextGen Systems | Dammam, Saudi Arabia | 2018 – 2021
- Managed internal virtual machines, network configurations, and storage resources in multi-tenant environments.
- Implemented core infrastructure-as-code scripting using Ansible, reducing workspace provisioning times from days to minutes.
- Handled tier-3 incident support workflows, resolving issues related to server crashes, database deadlocks, and routing errors.`;

const DEFAULT_STATE: DatabaseState = {
  session: {
    authenticated: true,
    user: {
      id: 1,
      openId: "user_123",
      name: "Ahmed Al-Saud",
      email: "ahmed@example.com",
      role: "user",
      createdAt: "2026-06-01T10:00:00Z"
    },
    token: "mock_bearer_token_ahmed_123"
  },
  settings: {
    id: 1,
    userId: 1,
    apifyTokenSet: true,
    llmProvider: "gemini",
    llmApiKeySet: true,
    backgroundSummary: "Results-driven IT Operations Manager with 8+ years of experience leading hybrid cloud infrastructure deployments, automation orchestration (CI/CD), and team operations in enterprise settings.",
    googleDriveConnected: "true",
    googleSheetsConnected: "true",
    googleGmailConnected: "true",
    dailyScrapeEnabled: true,
    dailyScrapeTime: "09:00",
    apifyToken: "apify_api_mock_token_key_12345",
    llmApiKey: "sk_gemini_api_mock_key_54321",
    masterResume: DEFAULT_RESUME_TEMPLATE,
    createdAt: "2026-06-01T10:00:00Z",
    updatedAt: "2026-06-08T15:30:00Z"
  },
  jobs: [
    {
      id: 1,
      jobTitle: "Senior IT Operations Manager",
      company: "TechSolutions Inc.",
      location: "Austin, TX (Remote)",
      jobDescription: `We are looking for a highly capable Senior IT Operations Manager to spearhead our modern cloud infrastructure and DevOps teams. In this position, you will lead hybrid setups, formulate CI/CD pipelines, and guarantee maximum system performance.

Key Responsibilities:
- Oversee a team of 12 IT practitioners responsible for 24/7 client systems.
- Supervise core migration strategies from legacy environments to public clouds.
- Iterate and secure monitoring configurations, slashing time-to-incident.
- Maintain compliance architectures for risk minimization.

Qualifications:
- Bachelor's degree in Computer Science, Information Systems, or relate fields.
- 8+ years of professional experience in IT Operations and Infrastructure.
- Hands-on expertise on AWS, Azure, Linux servers, and Kubernetes clusters.
- Fluent understanding of ITIL guidelines and incident ticketing databases.`,
      applyUrl: "https://linkedin.com/jobs/view/123456",
      careerPageUrl: "https://techsolutions.com/careers",
      postedDate: "2026-06-07T14:30:00Z",
      score: 92,
      status: "new",
      skillsMatch: 95,
      experienceMatch: 88,
      locationMatch: 92,
      reasoning: "Your background in IT infrastructure, cloud engineering (AWS/Azure), and leadership of 12 engineers aligns exceptionally well with this role. Your experience with ITIL processes matches the core ITSM management requirements of TechSolutions perfectly."
    },
    {
      id: 2,
      jobTitle: "IT Director",
      company: "NextGen Systems",
      location: "Austin, TX (On-site)",
      jobDescription: `NextGen Systems is search of a visionary IT Director to direct our technical infrastructure strategies, manage budgets, and oversee vendor contracts. You will be reporting directly to the Chief Technology Officer (CTO) and coordinating cybersecurity, IT support departments, and server deployments.

Requirements:
- 10+ years of IT engineering with at least 3 years in leadership.
- Experienced budgeting and infrastructure lifecycle management.
- Comprehensive knowledge in AWS, cybersecurity practices, and hybrid systems.`,
      applyUrl: "https://linkedin.com/jobs/view/223456",
      careerPageUrl: "https://nextgensystems.com/careers",
      postedDate: "2026-06-01T10:00:00Z",
      score: 88,
      status: "new",
      skillsMatch: 90,
      experienceMatch: 85,
      locationMatch: 88,
      reasoning: "Excellent fit for NextGen Systems. Your background in IT management and multi-year lifecycle systems deployment qualifies you for the strategic tasks, and you possess a strong familiarity with the tools in their tech stack."
    },
    {
      id: 3,
      jobTitle: "Infrastructure Manager",
      company: "CloudNet Technologies",
      location: "Austin, TX (Hybrid)",
      jobDescription: `Seeking an Infrastructure Manager to manage CloudNet's scalable software architectures, database storage devices, and virtual server pools.

Core skills:
- Strong automation experience (Terraform, Ansible, scripting).
- Virtualization (VMware, Hyper-V) and Kubernetes.
- Team administration experience (managing 5+ direct reports).`,
      applyUrl: "https://linkedin.com/jobs/view/323456",
      careerPageUrl: "https://cloudnet.com/jobs",
      postedDate: "2026-06-05T12:00:00Z",
      score: 85,
      status: "new",
      skillsMatch: 89,
      experienceMatch: 82,
      locationMatch: 85,
      reasoning: "Strong match. Your expert-level Terraform scripts, virtual systems management, and hybrid enterprise orchestration fulfill most of the infrastructure demands. Your remote team skills translate well to their hybrid system."
    },
    {
      id: 4,
      jobTitle: "IT Service Delivery Manager",
      company: "DataCore Solutions",
      location: "Austin, TX (On-site)",
      jobDescription: `DataCore Solutions requires an IT Service Delivery Specialist. You will coordinate with our corporate clients ensuring ITIL SLA targets are met, handling ServiceNow escalations, and optimizing client onboarding workflows.`,
      applyUrl: "https://linkedin.com/jobs/view/423456",
      careerPageUrl: "https://datacore.com/careers",
      postedDate: "2026-06-03T09:00:00Z",
      score: 82,
      status: "new",
      skillsMatch: 85,
      experienceMatch: 80,
      locationMatch: 82,
      reasoning: "Highly relevant. Possessing detailed ITIL and ITSM certifications and extensive experience routing tier-3 corporate problems makes you a solid operational partner for DataCore's customer SLAs."
    },
    {
      id: 5,
      jobTitle: "Systems Operations Manager",
      company: "SecureTech Corp",
      location: "Austin, TX (Remote)",
      jobDescription: `SecureTech is looking for an Operations lead with cybersecurity skills to maintain high reliability and compliance (ISO 27001, SOC2) for financial applications.`,
      applyUrl: "https://linkedin.com/jobs/view/523456",
      careerPageUrl: "https://securetech.com/careers",
      postedDate: "2026-06-01T08:00:00Z",
      score: 78,
      status: "new",
      skillsMatch: 80,
      experienceMatch: 75,
      locationMatch: 78,
      reasoning: "Steady match. While primarily focused on compliance standards where you possess growing expertise, your extensive operations architecture and server backup setups fulfill the major infrastructure reliability needs."
    },
    {
      id: 6,
      jobTitle: "IT Program Manager",
      company: "Innovatech Labs",
      location: "Austin, TX (On-site)",
      jobDescription: `Innovatech Labs is implementing agile pipelines across all regional departments. We seek an IT Program Manager to oversee sprint cycles and deliver product iterations on schedule.`,
      applyUrl: "https://linkedin.com/jobs/view/623456",
      careerPageUrl: "https://innovatechlabs.com/careers",
      postedDate: "2026-06-01T07:00:00Z",
      score: 75,
      status: "new",
      skillsMatch: 76,
      experienceMatch: 74,
      locationMatch: 75,
      reasoning: "Good alignment. You possess excellent sprint coordination experience and corporate project management skills which will support Innovatech's agile modernization targets."
    },
    {
      id: 7,
      jobTitle: "Digital Transformation Lead",
      company: "Deloitte",
      location: "Seattle, WA (Hybrid)",
      jobDescription: `Deloitte is guiding legacy retail enterprises through complete digital transformation phases including headless UI models and serverless scaling paradigms.`,
      applyUrl: "https://linkedin.com/jobs/view/723456",
      careerPageUrl: "https://deloitte.com/careers",
      postedDate: "2026-06-08T01:00:00Z",
      score: 85,
      status: "new",
      skillsMatch: 86,
      experienceMatch: 84,
      locationMatch: 85,
      reasoning: "Excellent fit. Your experience engineering datacenter migrations and automating DevOps setups directly supports Deloitte's core transformational strategy frameworks."
    }
  ],
  resumes: [
    {
      id: 1,
      jobId: 1,
      content: `AHMED AL-SAUD
Senior IT Operations Manager
ahmed.alsaud@example.com | +966 50 123 4567 | Riyadh, Saudi Arabia

ATS-OPTIMIZED RESUME TAILORED FOR: TECHSOLUTIONS INC. (SENIOR IT OPERATIONS MANAGER)

PROFESSIONAL SUMMARY
Results-driven IT Operations Manager with 8+ years of experience leading multi-million-project infrastructure operations, cloud migrations (AWS/Azure), and High-Performance SLA management. Expertly aligned with TechSolutions' requirements to lead modern cloud installations, direct DevOps teams, and govern 12+ engineers for 24/7 client systems.

CORE ALIGNED SKILLS
- Cloud Migration & Engineering (AWS, Azure Cloud deployment)
- DevOps Automations (CI/CD pipelines, Ansible, Terraform infrastructure-as-code)
- High-SLA Systems Maintenance & Incident Mitigation (ITIL guidelines, ITSM ServiceNow)
- Team Governance & Personnel Mentoring (Directed 12 technical practitioners successfully)
- Automated Monitoring Integration (Datadog, Prometheus, incident reaction optimization)

PROFESSIONAL EXPERIENCE
Senior IT Operations Manager | TechSolutions Inc. / Partners | 2021 – Present
- Lead a high-performing team of 12 IT engineers overseeing critical hybrid cloud infrastructures, matching TechSolutions' system constraints.
- Orchestrated seamless migrations of on-premises legacy datacenters to Azure/AWS environments, cutting operations cost by 28%.
- Formulated and iterated robust automated monitoring tools (Datadog, Prometheus) saving average incident response time by 35%.
- Streamlined corporate IT operations based on compliance specifications, ensuring data security and disaster resilience.`,
      createdAt: "2026-06-08T15:30:00Z"
    }
  ],
  subscription: {
    id: 1,
    userId: 1,
    tier: "free",
    status: "active",
    currentPeriodStart: "2026-06-01T00:00:00Z",
    currentPeriodEnd: "2026-07-01T00:00:00Z",
    tapChargeId: "chg_initial_free_setup_token",
    createdAt: "2026-06-01T10:00:00Z"
  },
  users: [
    {
      id: 1,
      openId: "user_123",
      name: "Ahmed Al-Saud",
      email: "ahmed@example.com",
      role: "admin",
      createdAt: "2026-06-01T10:00:00Z",
      salt: "ahmed_salt_2026",
      passwordHash: hashPassword("ahmed123", "ahmed_salt_2026"),
      verified: true,
      consentGiven: true,
      consentTimestamp: "2026-06-01T10:00:00Z"
    },
    {
      id: 2,
      openId: "user_456",
      name: "Sara Al-Mansoori",
      email: "sara@example.com",
      role: "user",
      createdAt: "2026-06-02T11:00:00Z",
      salt: "sara_salt_2026",
      passwordHash: hashPassword("sara123", "sara_salt_2026"),
      verified: true,
      consentGiven: true,
      consentTimestamp: "2026-06-02T11:00:00Z"
    },
    {
      id: 3,
      openId: "user_789",
      name: "Khalid Al-Ghamdi",
      email: "khalid@example.com",
      role: "user",
      createdAt: "2026-06-03T12:00:00Z",
      salt: "khalid_salt_2026",
      passwordHash: hashPassword("khalid123", "khalid_salt_2026"),
      verified: true,
      consentGiven: true,
      consentTimestamp: "2026-06-03T12:00:00Z"
    }
  ],
  sessions: [],
  consentRecords: [],
  subscriptions: [
    {
      id: 1,
      userId: 1,
      tier: "pro",
      status: "active",
      currentPeriodStart: "2026-06-01T00:00:00Z",
      currentPeriodEnd: "2026-07-01T00:00:00Z",
      tapChargeId: "chg_mock_loaded_pro_sub",
      createdAt: "2026-06-01T10:00:00Z"
    },
    {
      id: 2,
      userId: 2,
      tier: "pro",
      status: "active",
      currentPeriodStart: "2026-06-01T00:00:00Z",
      currentPeriodEnd: "2026-06-15T00:00:00Z",
      tapChargeId: "chg_pro_sara_987",
      createdAt: "2026-06-01T11:00:00Z"
    },
    {
      id: 3,
      userId: 3,
      tier: "elite",
      status: "canceled",
      currentPeriodStart: "2026-06-01T00:00:00Z",
      currentPeriodEnd: "2026-06-10T00:00:00Z",
      tapChargeId: "chg_elite_khalid_543",
      createdAt: "2026-06-01T12:00:00Z"
    }
  ],
  reminderEmails: [],
  billingAudits: [
    {
      id: 1,
      timestamp: "2026-06-01T10:00:00Z",
      action: "system_init",
      adminUser: "System",
      details: "Database structures bootstrapped successfully."
    }
  ],
  paymentConfig: {
    tapSecretKey: "sk_test_CareerPilotTapSecretKey2026",
    tapPublicKey: "pk_test_CareerPilotTapPublicKey2026",
    tapWebhookSecret: "whsec_TapSandboxDefaultHmacWebhookSecretKey",
    currency: "SAR",
    envMode: "test",
    webhookUrl: "/api/tap/webhook",
    taxRate: 15,
    enabledProviders: ["visa", "mastercard", "mada", "applepay"]
  },
  roles: [
    { id: 1, role_name: "User", description: "Standard account with basic user permissions to manage own records" },
    { id: 2, role_name: "Support Agent", description: "Support team member with read-only views on logs and telemetry profiles" },
    { id: 3, role_name: "Moderator", description: "Moderator with profile inspection rights and access to flag queues" },
    { id: 4, role_name: "Manager", description: "Business manager with profile edit access and analytical reporting dashboards" },
    { id: 5, role_name: "Admin", description: "Full system administrative operator with complete user and permission overrides" },
    { id: 6, role_name: "Super Admin", description: "Ultimate root system accounts operator with configuration capability" }
  ],
  permissions: [
    { id: 1, permission_name: "view_own_profile", description: "Authorized permission to view own user account profile details" },
    { id: 2, permission_name: "edit_own_profile", description: "Authorized permission to edit own user details and custom settings" },
    { id: 3, permission_name: "manage_own_data", description: "Authorized permission to insert, update, filter and export own personal candidate records" },
    { id: 4, permission_name: "view_personal_reports", description: "Authorized permission to consult own dashboard stats and telemetry graphics" },
    { id: 5, permission_name: "manage_users", description: "Administrative level permission to view, create, edit, suspend or delete application users" },
    { id: 6, permission_name: "view_all_reports", description: "Administrative level permission to view global corporate reports and performance graphs" },
    { id: 7, permission_name: "manage_system_settings", description: "Administrative level permission to configure payment models, API tokens and web systems" },
    { id: 8, permission_name: "view_audit_logs", description: "Administrative level permission to inspect granular chronologically logged event activities" },
    { id: 9, permission_name: "manage_permissions", description: "Administrative level permission to modify roles permissions mappings dynamically" }
  ],
  rolePermissions: [
    { roleId: 1, permissionId: 1 },
    { roleId: 1, permissionId: 2 },
    { roleId: 1, permissionId: 3 },
    { roleId: 1, permissionId: 4 },
    { roleId: 2, permissionId: 1 },
    { roleId: 2, permissionId: 2 },
    { roleId: 2, permissionId: 4 },
    { roleId: 3, permissionId: 1 },
    { roleId: 3, permissionId: 2 },
    { roleId: 3, permissionId: 4 },
    { roleId: 4, permissionId: 1 },
    { roleId: 4, permissionId: 2 },
    { roleId: 4, permissionId: 3 },
    { roleId: 4, permissionId: 4 },
    { roleId: 4, permissionId: 6 },
    { roleId: 5, permissionId: 1 },
    { roleId: 5, permissionId: 2 },
    { roleId: 5, permissionId: 3 },
    { roleId: 5, permissionId: 4 },
    { roleId: 5, permissionId: 5 },
    { roleId: 5, permissionId: 6 },
    { roleId: 5, permissionId: 7 },
    { roleId: 5, permissionId: 8 },
    { roleId: 5, permissionId: 9 },
    { roleId: 6, permissionId: 1 },
    { roleId: 6, permissionId: 2 },
    { roleId: 6, permissionId: 3 },
    { roleId: 6, permissionId: 4 },
    { roleId: 6, permissionId: 5 },
    { roleId: 6, permissionId: 6 },
    { roleId: 6, permissionId: 7 },
    { roleId: 6, permissionId: 8 },
    { roleId: 6, permissionId: 9 }
  ],
  auditLogs: [
    {
      id: 1,
      userId: null,
      userEmail: "system@internal.security",
      action: "System Booted",
      entity: "Database",
      entityId: "SYSTEM",
      ipAddress: "127.0.0.1",
      userAgent: "Secure Boot Kernel",
      createdAt: "2026-06-01T08:00:00Z"
    },
    {
      id: 2,
      userId: 1,
      userEmail: "ahmed@example.com",
      action: "Permissions Synced",
      entity: "RolePermissions",
      entityId: "ALL",
      ipAddress: "192.168.1.102",
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      createdAt: "2026-06-01T10:15:00Z"
    },
    {
      id: 3,
      userId: 2,
      userEmail: "sara@example.com",
      action: "User Authenticated",
      entity: "Session",
      entityId: "user_456",
      ipAddress: "176.44.112.98",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/121.0.0.0",
      createdAt: "2026-06-08T08:30:00Z"
    },
    {
      id: 4,
      userId: 2,
      userEmail: "sara@example.com",
      action: "Record Created",
      entity: "UserRecord",
      entityId: "3",
      ipAddress: "176.44.112.98",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/121.0.0.0",
      createdAt: "2026-06-08T09:45:00Z"
    }
  ],
  userRecords: [
    {
      id: 1,
      userId: 2,
      title: "Saudi National Bank Operations Audit",
      category: "Audit",
      status: "Completed",
      description: "Conducted security clearance and data encryption standard review for Riyadh branch cloud databases.",
      lastUpdated: "2026-06-05T11:00:00Z",
      notes: "Requires quarterly compliance re-check."
    },
    {
      id: 2,
      userId: 2,
      title: "Aramco Hybrid Storage Infrastructure Plan",
      category: "Infrastructure",
      status: "In Progress",
      description: "Developing automated replication templates between on-premises mainframes and Azure regional clusters.",
      lastUpdated: "2026-06-07T16:30:00Z",
      notes: "Waiting on vendor credentials approval."
    },
    {
      id: 3,
      userId: 2,
      title: "Neom Smart City Grid IoT Pipeline",
      category: "IoT Integration",
      status: "Under Review",
      description: "Synthesized telemetry streams for automated energy flow scheduling tests.",
      lastUpdated: "2026-06-08T09:45:00Z",
      notes: "Assigned to green operations panel."
    },
    {
      id: 4,
      userId: 3,
      title: "Riyadh Metro Network Switch Audit",
      category: "Network Governance",
      status: "Completed",
      description: "Surgical inspection of optical routers across lines 1 and 2, ensuring failsafes are operating at 100%.",
      lastUpdated: "2026-06-06T13:15:00Z",
      notes: "Next inspection due December 2026."
    }
  ]
};

export function encryptString(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

export function decryptString(text: string): string {
  try {
    const textParts = text.split(":");
    const iv = Buffer.from(textParts.shift()!, "hex");
    const encryptedText = textParts.join(":");
    const decipher = crypto.createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    return text;
  }
}

export class DBInstance {
  private state: DatabaseState;

  constructor() {
    this.state = this.load();
  }

  private load(): DatabaseState {
    try {
      if (fs.existsSync(DB_FILE_PATH)) {
        const encryptedData = fs.readFileSync(DB_FILE_PATH, "utf8");
        const decryptedData = decryptString(encryptedData);
        const parsed = JSON.parse(decryptedData);
        
        // Backward compatibility: backfill new collections if absent
        if (!parsed.users) {
          parsed.users = [
            parsed.session.user || {
              id: 1,
              openId: "user_123",
              name: "Ahmed Al-Saud",
              email: "ahmed@example.com",
              role: "admin",
              createdAt: "2026-06-01T10:00:00Z"
            },
            {
              id: 2,
              openId: "user_456",
              name: "Sara Al-Mansoori",
              email: "sara@example.com",
              role: "user",
              createdAt: "2026-06-02T11:00:00Z"
            },
            {
              id: 3,
              openId: "user_789",
              name: "Khalid Al-Ghamdi",
              email: "khalid@example.com",
              role: "user",
              createdAt: "2026-06-03T12:00:00Z"
            }
          ];
        }
        if (!parsed.subscriptions) {
          parsed.subscriptions = [
            parsed.subscription || {
              id: 1,
              userId: 1,
              tier: "free",
              status: "active",
              currentPeriodStart: "2026-06-01T00:00:00Z",
              currentPeriodEnd: "2026-07-01T00:00:00Z",
              tapChargeId: "chg_initial_free_setup_token",
              createdAt: "2026-06-01T10:00:00Z"
            },
            {
              id: 2,
              userId: 2,
              tier: "pro",
              status: "active",
              currentPeriodStart: "2026-06-01T00:00:00Z",
              currentPeriodEnd: "2026-06-15T00:00:00Z",
              tapChargeId: "chg_pro_sara_987",
              createdAt: "2026-06-01T11:00:00Z"
            },
            {
              id: 3,
              userId: 3,
              tier: "elite",
              status: "canceled",
              currentPeriodStart: "2026-06-01T00:00:00Z",
              currentPeriodEnd: "2026-06-10T00:00:00Z",
              tapChargeId: "chg_elite_khalid_543",
              createdAt: "2026-06-01T12:00:00Z"
            }
          ];
        }
        if (!parsed.reminderEmails) {
          parsed.reminderEmails = [];
        }
        if (!parsed.billingAudits) {
          parsed.billingAudits = [
            {
              id: 1,
              timestamp: new Date().toISOString(),
              action: "legacy_upgrade",
              adminUser: "System",
              details: "Migrated state definitions onto advanced billing arrays."
            }
          ];
        }
        if (!parsed.paymentConfig) {
          parsed.paymentConfig = {
            tapSecretKey: "sk_test_CareerPilotTapSecretKey2026",
            tapPublicKey: "pk_test_CareerPilotTapPublicKey2026",
            tapWebhookSecret: "whsec_TapSandboxDefaultHmacWebhookSecretKey",
            currency: "SAR",
            envMode: "test",
            webhookUrl: "/api/tap/webhook",
            taxRate: 15,
            enabledProviders: ["visa", "mastercard", "mada", "applepay"]
          };
        }
        
        if (!parsed.sessions) {
          parsed.sessions = [];
        }
        if (!parsed.consentRecords) {
          parsed.consentRecords = [];
        }
        if (parsed.users) {
          parsed.users.forEach((u: any) => {
            if (!u.passwordHash) {
              if (u.id === 1) {
                u.salt = "ahmed_salt_2026";
                u.passwordHash = hashPassword("ahmed123", "ahmed_salt_2026");
                u.verified = true;
                u.consentGiven = true;
                u.consentTimestamp = u.createdAt;
              } else if (u.id === 2) {
                u.salt = "sara_salt_2026";
                u.passwordHash = hashPassword("sara123", "sara_salt_2026");
                u.verified = true;
                u.consentGiven = true;
                u.consentTimestamp = u.createdAt;
              } else if (u.id === 3) {
                u.salt = "khalid_salt_2026";
                u.passwordHash = hashPassword("khalid123", "khalid_salt_2026"),
                u.verified = true;
                u.consentGiven = true;
                u.consentTimestamp = u.createdAt;
              }
            }
          });
        }
        
        if (!parsed.roles) {
          parsed.roles = [
            { id: 1, role_name: "User", description: "Standard account with basic user permissions to manage own records" },
            { id: 2, role_name: "Support Agent", description: "Support team member with read-only views on logs and telemetry profiles" },
            { id: 3, role_name: "Moderator", description: "Moderator with profile inspection rights and access to flag queues" },
            { id: 4, role_name: "Manager", description: "Business manager with profile edit access and analytical reporting dashboards" },
            { id: 5, role_name: "Admin", description: "Full system administrative operator with complete user and permission overrides" },
            { id: 6, role_name: "Super Admin", description: "Ultimate root system accounts operator with configuration capability" }
          ];
        }
        if (!parsed.permissions) {
          parsed.permissions = [
            { id: 1, permission_name: "view_own_profile", description: "Authorized permission to view own user account profile details" },
            { id: 2, permission_name: "edit_own_profile", description: "Authorized permission to edit own user details and custom settings" },
            { id: 3, permission_name: "manage_own_data", description: "Authorized permission to insert, update, filter and export own personal candidate records" },
            { id: 4, permission_name: "view_personal_reports", description: "Authorized permission to consult own dashboard stats and telemetry graphics" },
            { id: 5, permission_name: "manage_users", description: "Administrative level permission to view, create, edit, suspend or delete application users" },
            { id: 6, permission_name: "view_all_reports", description: "Administrative level permission to view global corporate reports and performance graphs" },
            { id: 7, permission_name: "manage_system_settings", description: "Administrative level permission to configure payment models, API tokens and web systems" },
            { id: 8, permission_name: "view_audit_logs", description: "Administrative level permission to inspect granular chronologically logged event activities" },
            { id: 9, permission_name: "manage_permissions", description: "Administrative level permission to modify roles permissions mappings dynamically" }
          ];
        }
        if (!parsed.rolePermissions) {
          parsed.rolePermissions = [
            { roleId: 1, permissionId: 1 }, { roleId: 1, permissionId: 2 }, { roleId: 1, permissionId: 3 }, { roleId: 1, permissionId: 4 },
            { roleId: 2, permissionId: 1 }, { roleId: 2, permissionId: 2 }, { roleId: 2, permissionId: 4 },
            { roleId: 3, permissionId: 1 }, { roleId: 3, permissionId: 2 }, { roleId: 3, permissionId: 4 },
            { roleId: 4, permissionId: 1 }, { roleId: 4, permissionId: 2 }, { roleId: 4, permissionId: 3 }, { roleId: 4, permissionId: 4 }, { roleId: 4, permissionId: 6 },
            { roleId: 5, permissionId: 1 }, { roleId: 5, permissionId: 2 }, { roleId: 5, permissionId: 3 }, { roleId: 5, permissionId: 4 }, { roleId: 5, permissionId: 5 }, { roleId: 5, permissionId: 6 }, { roleId: 5, permissionId: 7 }, { roleId: 5, permissionId: 8 }, { roleId: 5, permissionId: 9 },
            { roleId: 6, permissionId: 1 }, { roleId: 6, permissionId: 2 }, { roleId: 6, permissionId: 3 }, { roleId: 6, permissionId: 4 }, { roleId: 6, permissionId: 5 }, { roleId: 6, permissionId: 6 }, { roleId: 6, permissionId: 7 }, { roleId: 6, permissionId: 8 }, { roleId: 6, permissionId: 9 }
          ];
        }
        if (!parsed.auditLogs) {
          parsed.auditLogs = [
            { id: 1, userId: null, userEmail: "system@internal.security", action: "System Booted", entity: "Database", entityId: "SYSTEM", ipAddress: "127.0.0.1", userAgent: "Secure Boot Kernel", createdAt: new Date().toISOString() }
          ];
        }
        if (!parsed.userRecords) {
          parsed.userRecords = [
            { id: 1, userId: 2, title: "Saudi National Bank Operations Audit", category: "Audit", status: "Completed", description: "Conducted security clearance and data encryption standard review for Riyadh branch cloud databases.", lastUpdated: "2026-06-05T11:00:00Z", notes: "Requires quarterly compliance re-check." },
            { id: 2, userId: 2, title: "Aramco Hybrid Storage Infrastructure Plan", category: "Infrastructure", status: "In Progress", description: "Developing automated replication templates between on-premises mainframes and Azure regional clusters.", lastUpdated: "2026-06-07T16:30:00Z", notes: "Waiting on vendor credentials approval." },
            { id: 3, userId: 2, title: "Neom Smart City Grid IoT Pipeline", category: "IoT Integration", status: "Under Review", description: "Synthesized telemetry streams for automated energy flow scheduling tests.", lastUpdated: "2026-06-08T09:45:00Z", notes: "Assigned to green operations panel." },
            { id: 4, userId: 3, title: "Riyadh Metro Network Switch Audit", category: "Network Governance", status: "Completed", description: "Surgical inspection of optical routers across lines 1 and 2, ensuring failsafes are operating at 100%.", lastUpdated: "2026-06-06T13:15:00Z", notes: "Next inspection due December 2026." }
          ];
        }

        // Also ensure Ahmed is admin
        if (parsed.session && parsed.session.user) {
          parsed.session.user.role = "admin";
        }
        
        return parsed;
      }
    } catch (e) {
      console.error("Failed to load/decrypt database. Initializing default state.", e);
    }
    // Save primary database upon first init
    const db = DEFAULT_STATE;
    this.saveState(db);
    return db;
  }

  private saveState(state: DatabaseState) {
    try {
      const encryptedData = encryptString(JSON.stringify(state));
      fs.writeFileSync(DB_FILE_PATH, encryptedData, "utf8");
    } catch (e) {
      console.error("Failed to save/encrypt database", e);
    }
  }

  public getState(): DatabaseState {
    return this.state;
  }

  public updateState(newData: Partial<DatabaseState>) {
    this.state = { ...this.state, ...newData } as DatabaseState;
    this.saveState(this.state);
  }

  public save() {
    this.saveState(this.state);
  }
}

export const dbInstance = new DBInstance();
