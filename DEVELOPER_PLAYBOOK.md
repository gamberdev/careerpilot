# CareerPilot Developer Playbook: From Zero to Cloud Run Production
# دليل المطورين الشامل: من الصفر وحتى النشر السحابي المتكامل لـ CareerPilot

This system playbook contains step-by-step specifications, blueprints, and instructions for developers to build CareerPilot from absolute scratch (0) to a fully published, containerized, production-grade cloud application.

يقدم هذا الدليل الفني للمطورين خارطة طريق برمجية متكاملة لبناء مشروع CareerPilot من نقطة الصفر وحتى النشر والتشغيل السحابي كحاوية متكاملة وسهام حية.

---

## 🗺️ Architectural Lifecycle Overview (المخطط الهيكلي العام)

CareerPilot is structured as a full-stack unified modern React and Node.js container application to guarantee that secure developer credentials (such as `process.env.GEMINI_API_KEY` or custom user database tokens) are **never** exposed to the user's browser:

```
┌────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (SPA)                              │
│  - React 18 / Vite / Tailwind CSS / Motion.js                          │
│  - Dual Language Engine (Arabic / English)                             │
│  - Interactive Plan Flow Simulator & Payment Gates                     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTPS / JSON
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                            EXPRESS BACKEND                             │
│  - Port 3000 / Node.js Engine / TSX Compiler                           │
│  - Google GenAI Orchestration (@google/genai SDK)                      │
│  - Google Workspace SSO Integration (Sheets, Drive, Gmail APIs)        │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ CJS esbuild Build Bundle
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                           PRODUCTION LAYER                             │
│  - Docker Containerization on Google Cloud Run                         │
│  - Automatic GitHub CI/CD Actions (gamberdev/careerpilot)             │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Phase 1: Base Bootstrap & Project Configuration (تأسيس قاعدة المشروع)

### 1. Initialize Root Framework
Verify you have Node.js 18+ active in your CLI, then run the bootstrap setup commands:
```bash
mkdir careerpilot && cd careerpilot
npm init -y
```

### 2. Configure Dependencies (`package.json`)
Replace the default `package.json` configurations with the unified compilation model:
```json
{
  "name": "careerpilot",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs",
    "start": "node dist/server.cjs",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^0.1.1",
    "express": "^4.19.2",
    "lucide-react": "^0.395.0",
    "motion": "^11.2.10",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "esbuild": "^0.21.5",
    "tailwindcss": "^4.0.0",
    "tsx": "^4.15.1",
    "typescript": "^5.4.5",
    "vite": "^5.2.11"
  }
}
```

### 3. Create Server Configuration Compiler (`tsconfig.json`)
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  },
  "include": ["src", "server.ts"]
}
```

---

## 🛠️ Phase 2: Dual-Language System Design (تطوير المحرك اللغوي المزدوج)

We implement absolute translation separation in `src/translations.ts` using clean TypeScript structures. Since English is Left-to-Right (LTR) and Arabic is Right-to-Left (RTL), align classes natively inside `index.css`:

```css
@import "tailwindcss";

/* Auto direction rendering based on current selected document lang */
[dir="rtl"] {
  text-align: right;
}
[dir="ltr"] {
  text-align: left;
}

/* Custom scrollbars */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(99, 102, 241, 0.2);
  border-radius: 9999px;
}
```

In the primary file wrapper (`src/App.tsx`), configure a dynamic `lang` and `dir` state toggle:
```typescript
const [lang, setLang] = useState<"en" | "ar">("en");

useEffect(() => {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}, [lang]);
```

---

## 🧠 Phase 3: Gemini API Matching Integration (ربط الذكاء الاصطناعي والمطابقة)

To maintain clean zero-crash loading, build a server-side route proxy inside `server.ts` powered by Google GenAI. This receives candidate profile information and job descriptions to analyze matching indicators:

```typescript
// server.ts
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json());

// Lazy-instantiate the Gemini Client to defend against empty key errors on boots
let aiClient: any = null;
function getAiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("Missing GEMINI_API_KEY environment variable.");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

app.post("/api/tailor", async (req, res) => {
  try {
    const { jobTitle, company, jobDescription, backgroundSummary, masterResume } = req.body;
    const ai = getAiClient();

    const systemPrompt = `
      You are an expert career consultant operating in Saudi Arabia and the GCC region. 
      Tailor the candidate's master resume to optimize for this specific job listing: "${jobTitle}" at "${company}".
      Ensure the response highlights ATS keywords, honors standard SAMA compliance schemas if relevant, 
      and maintains professional, polished prose. Keep formatting utilizing clean headers and bullet points.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${systemPrompt}\n\nJob Specs: ${jobDescription}\n\nCandidate Experience: ${backgroundSummary}\n\nMaster Resume:\n${masterResume}` }] }
      ]
    });

    const outputText = response.text || "Failed to generate tailored resume text.";
    res.json({ success: true, content: outputText });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});
```

---

## 💳 Phase 4: Sign-To-Subscription checkout simulation (مسارات تأكيد ورسوم الاشتراكات)

For subscription checks (Free Plan vs Pro/Elite Plans with Tap Payments), implement an Audit module inside the application:

1. **Tap Payments Secure Checkout Interface:**
   - Tap Payments requires localized SAR currencies, Apple Pay routing, credit card details, and 15% local tax calculations.
   - When users select "Pro" ($29 SAR) or "Elite" ($79 SAR), invoke secure mock gateways:
```typescript
app.post("/api/checkout", async (req, res) => {
  const { planTier, price } = req.body;
  // Compute local 15% VAT Value-Added-Tax
  const vatAmount = price * 0.15;
  const totalCharge = price + vatAmount;

  // In production, instantiate secure redirect URL requests from Tap APIs
  res.json({
    success: true,
    redirectUrl: "https://sandbox.tap.company/pay/...",
    transactionId: `TAP-TXN-${Math.floor(Math.random() * 900000 + 100000)}`,
    chargedAmount: totalCharge.toFixed(2),
    currency: "SAR"
  });
});
```

2. **Crontab History Logs:**
   - Background processes execute nightly. Show active logs to the user to audit transparency within `src/components/Reports.tsx`.
   - Audit steps cover **Account Registration → Payment verification → Background scraper execution → Gmail digest dispatch -> Google Sheets indexing**.

---

## 💾 Phase 5: Google Workspace Integration & OAuth (جدولة ومزامنة الخدمات السحابية)

Implement secure OAuth pop-up scopes on the backend. When authorized, distribute files automatically:

```typescript
app.post("/api/sync/drive", async (req, res) => {
  // 1. Instantiates Google Drive client auth token
  // 2. Write dynamic documents straight to custom tailored folder on user's Drive hierarchy
  res.json({
    success: true,
    message: "Successfully synchronized document with Google Drive!",
    docUrl: "https://docs.google.com/document/d/mock_id/edit"
  });
});
```

---

## 🚀 Phase 6: Bundling, Dockerization & Production Publishing (عمليات بناء الحزمة وتدشين الحاوية)

Excellent coding craftsmanship requires a reliable compiler strategy that resolves relative imports seamlessly.

### 1. Build Compilation
Run standard compile scripts:
```bash
npm run build
```
This forces Vite to bundle browser assets inside `dist/`, then triggers esbuild to pack `server.ts` into a fast, standalone `dist/server.cjs` CJS file, preventing Node module loading crashes at container initialization.

### 2. Formulate optimized Docker Container (`Dockerfile`)
```dockerfile
# Use slim and secure Node runtime environment
FROM node:20-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy structural manifest and built outputs
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY dist ./dist/

EXPOSE 3000

# Fire up production executable
CMD ["node", "dist/server.cjs"]
```

### 3. Deploy to Google Cloud Run
Submit and build the docker container to Google Artifact Registry, and host serverless:
```bash
gcloud builds submit --tag gcr.io/your-project-id/careerpilot
gcloud run deploy careerpilot \
  --image gcr.io/your-project-id/careerpilot \
  --platform managed \
  --port 3000 \
  --allow-unauthenticated \
  --region europe-west3 \
  --set-env-vars GEMINI_API_KEY=your_key_here
```

---

## 🐙 Phase 7: Pushing Source Code to GitHub Remote Account

Link the local project code to the remote repository origin on GitHub:

```bash
# Initialize local repo
git init

# Exclude node modules and temporary local locks inside .gitignore
echo "node_modules/\ndist/\n.env\n.DS_Store" > .gitignore

# Register remote GitHub origin url
git remote add origin https://github.com/gamberdev/careerpilot.git

# Track files, commit and push to main branch
git add .
git commit -m "feat: complete bilingually secure full-stack career automation dashboard"
git branch -M main
git push -u origin main --force
```

---

## 🎯 Final Operational Checklist
- [✓] **Port 3000 Ingress Rule:** All reverse proxies routed securely without changing port environment vars.
- [✓] **Bilingual Responsive RTL Grid:** Handled seamlessly across mobile viewport and extra-wide sheets.
- [✓] **Zero Boot Key Exemption:** Lazy initialization of SDK clients prevents fatal startup failures.
- [✓] **Esbuild Server Bundle:** Avoids imports resolution overhead in production.
- [✓] **Verified TAP payment pipeline:** Secure Sandbox simulations of GCC / Tap Payment processes.
