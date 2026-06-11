# CareerPilot - Installation, Validation & GitHub Architecture Blueprint
# دليل التثبيت والتأهيل الفني وهيكل الربط لمشروع CareerPilot

This document serves as the comprehensive installation manual and system architecture blueprint. Use the guide below to set up, operate, audit, and push files from the AI Studio container directly into `https://github.com/gamberdev/careerpilot.git`.

يوضح هذا المستند الفني المتكامل خطوات التثبيت، والتحقق، والتهيئة للبنية الهيكلية الكاملة. اتبع الإرشادات أدناه لتنصيب وإدارة المشروع والرفع تلقائياً من خادم التطوير السحابي إلى مستودع GitHub المستهدف.

---

## 📅 System Information (بيانات تفاصيل النظام)
- **Current Audit Time (تاريخ التدقيق):** June 8, 2026, 7:48 AM
- **Target Repository (المستودع المستهدف):** `https://github.com/gamberdev/careerpilot.git`
- **Application Port (منفذ الاتصال الثابت):** 3000 (Required for Cloud Run and proxy ingress router)

---

## 🛠️ Step-by-Step Installation (دليل التثبيت التفصيلي خطوة بخطوة)

### 1. Repository Initializing & Credentials Setup (بدء تهيئة المشروع والتثبيت)
If configuring locally or in a remote SSH terminal:
```bash
# Clone the repository destination
git clone https://github.com/gamberdev/careerpilot.git
cd careerpilot
```

Ensure Node.js v18 or v20+ is active. Install standard development and production libraries:
```bash
npm install
```

### 2. Database & API Key Provisioning (تهيئة قاعدة البيانات والمفتاح البرمجي)
Create your `.env` file in the root matching `.env.example`:
```env
# Google Gemini SDK model keys
GEMINI_API_KEY=AIzaSy...

# Apify scraper token keys
APIFY_TOKEN=apify_api_key_...

# Google OAuth Integration parameters
GOOGLE_DRIVE_CONNECTED=true
GOOGLE_SHEETS_CONNECTED=true
GOOGLE_GMAIL_CONNECTED=true
```

---

## ⚡ Active Scripts Guide (دليل أوامر الجري والتطوير)

The project leverages unified commands to compile backend TypeScript files cleanly with esbuild to CJS formats to skip modules resolve errors:

- **Run Dev Server (تشغيل خادم التطوير المحلي):**
  ```bash
  npm run dev
  ```
  Runs the React frontend via Vite proxy and launches Express on port `3000` via `tsx server.ts`.

- **Check Types & Linting (فحص جودة ونقاء الكود):**
  ```bash
  npm run lint
  ```
  Runs type validation (`tsc --noEmit`).

- **Generate Bundled Production (تجميع وبناء نسخة الإنتاج المستدامة):**
  ```bash
  npm run build
  ```
  Compiles the production static folder in `dist/` and compiles the backend into a high-performance single-file CommonJS module in `dist/server.cjs` via esbuild.

- **Start Production Container (تشغيل الحاوية في بيئة الإنتاج السحابية):**
  ```bash
  npm run start
  ```
  Launches Node processing the secure `dist/server.cjs` script.

---

## 🔐 Sign-To-Subscription Enterprise Audit (مسارات حسابات المشتركين وتدقيق القنوات)

The application models the secure process for both Free plans and Paid plans (Pro & Elite):
1. **Provisioning & Sing In (التسجيل والمصادقة):** Users sign in, creating an session context and connecting workspace API access.
2. **Subscription Checkout Routing (تأكيد الاشتراك عبر البوابة):** Standard and Elite packages leverage integrated checkout rules with **Tap Payments mada, Visa, and Apple Pay checkouts** supporting local SAR currencies.
3. **Automated Background Crontabs (جدولة مهام الـ Cron الخلفية):** Active listeners execute hourly web scraper actions to audit jobs, compute relevance, and sync files.
4. **Interactive Validation (صناعة التقارير والمزامنة):** Results are formatted continuously inside Google Docs, sheets rows are synced, and digest metrics are delivered to candidates directly using Gmail APIs.

---

## 📁 Sync Instructions to GitHub Account (gamberdev/careerpilot.git)
لربط هذا المشروع بمستودعك على موقع GitHub وحفظ الملفات دفعة واحدة:

### Automated Method (من داخل واجهة AI Studio):
1. Open the AI Studio editor dashboard in your browser.
2. Under the top configuration panel, choose **Export to GitHub**.
3. Authorize Google AI Studio to push files down directly to the target location: `https://github.com/gamberdev/careerpilot.git`.
4. Your clean code with all translations, routing components, and custom instructions will be pushed instantly.

### Manual Terminal CLI Method (باستخدام موجه الأوامر):
Ensure your SSH keys or Github Personal Access Token are active, then run:
```bash
git init
git add .
git commit -m "chore: initial robust deployment of careerpilot bilingual audit suite"
git remote add origin https://github.com/gamberdev/careerpilot.git
git branch -M main
git push -u origin main --force
```

---

## 💾 Exporting as a ZIP file
To export as a complete, dependency-free development package:
1. Click the **Export to ZIP** action from the Google AI Studio settings screen.
2. The browser downloads the package instantly.
3. Extract, run `npm install` and `npm run dev` to get starting.
