export interface User {
  id: number;
  openId: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  verified?: boolean;
  verificationToken?: string | null;
  resetToken?: string | null;
  consentGiven?: boolean;
  consentTimestamp?: string;
}

export interface ConsentRecord {
  id: number;
  userId: number;
  consentType: string;
  accepted: boolean;
  timestamp: string;
  ipAddress: string;
}

export interface UserSession {
  id: string;
  userId: number;
  token: string;
  expiresAt: string;
  createdAt: string;
  userAgent?: string;
  ipAddress?: string;
}

export interface Settings {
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
  masterResume?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Job {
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
}

export interface Resume {
  id: number;
  jobId: number;
  content: string;
  createdAt: string;
}

export interface Subscription {
  id: number;
  userId: number;
  tier: "free" | "pro" | "elite";
  status: "active" | "canceled" | "inactive";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  tapChargeId: string;
  createdAt: string;
}

export interface ReminderEmail {
  id: number;
  userId: number;
  recipientEmail: string;
  subject: string;
  content: string;
  sentAt: string;
  status: "sent" | "opened" | "clicked_renew";
  actionUrl: string;
}

export interface SubscriptionAudit {
  id: number;
  timestamp: string;
  action: string;
  adminUser: string;
  details: string;
}

