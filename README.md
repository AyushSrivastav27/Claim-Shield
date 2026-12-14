# ClaimShield 🛡️
**Cashless Insurance (TPA) Claim-Rejection Shield for Small Indian Hospitals**

ClaimShield is a pre-submission cashless claim auditing tool built for 20–60 bed private hospitals. Before a billing clerk submits a draft discharge summary and itemized bill to a TPA, ClaimShield flags non-payable consumables, room-rent proportionate deductions, and missing clinical justifications—and lets the treating doctor confirm chart facts in 15 seconds from their phone.

---

## 📌 The Problem
Small hospitals lose **8–18% of billed cashless revenue** and face **45–90 day payment delays** due to preventable paperwork mistakes:
- Routine consumables (gloves, syringes, cannulas) billed separately instead of bundled under IRDAI rules.
- Room-category upgrades triggering **30–50% proportionate cuts** on surgeon and OT charges.
- Missing clinical vitals (e.g., admission SpO2 for ICU stays) or vague history notes (`"DM ~2–3 yrs"`) inside PED waiting periods.
- Post-discharge enhancement requests getting automatically rejected by TPAs.

---

## ✨ Key Features
- **Dual-PDF Claim X-Ray:** Side-by-side Itemized Bill & Discharge Summary viewer with clickable bounding-box risk highlights and 1-click Schedule-I consumable bundling.
- **IRDAI & Room-Rent Simulator:** Deterministic calculator for proportionate room-rent haircuts, GIPSA package unbundling, 85% pre-auth enhancement alerts, and surgical implant proof checks.
- **15-Second Doctor Sign-Off PWA:** Real-time mobile verification card (`/?doctor=1`) synced live with the billing desk so doctors can attest clinical facts in one tap.
- **3-Hour Discharge SLA & NHCX Export:** Tracks IRDAI's 3-hour final discharge window, drafts cited TPA query rebuttals, and exports **NHCX FHIR `.json`** claim bundles.
- **IRDAI Bill Line-Item ML Classifier:** Classifies noisy hospital bill strings into *Payable*, *Subsumed into Package*, or *Strict Non-Payable* (`93.33%` 5-fold CV / `90.00%` holdout accuracy).

---

## 🛠️ Tech Stack
- **Frontend & UI:** HTML5, Modern CSS3 (Scroll-Driven Showcase & Card-Stack Reveal), Vanilla JavaScript (ES6+)
- **Real-Time Multi-Window Sync:** `BroadcastChannel` API (WebSocket-ready pattern for Desktop ↔ Doctor Mobile PWA)
- **ML Benchmark:** Python 3 (Zero-dependency TF-IDF word/char n-gram + L2 Multinomial Logistic Regression)
- **Healthcare Standards:** IRDAI Master Circular `84/5/2024` Schedules & ABDM / NHCX FHIR R4 Claim Bundle JSON

---

## 📂 Project Structure

```text
claimshield/
├── index.html                           # Main web app (showcase + 5-tab interactive workbench)
├── styles.css                           # Application styles, responsive grid & scroll effects
├── app.js                               # Core logic, deterministic IRDAI math, Doctor PWA sync & ML lab
├── assets/                              # Hospital case-study images
│   ├── client-1.jpg
│   ├── client-2.jpg
│   ├── client-3.jpg
│   ├── client-4.jpg
│   └── client-5.jpg
├── ml_benchmark/                        # Reproducible ML dataset & evaluation script
│   ├── train_irdai_classifier.py        # Training + 5-fold CV & unseen holdout evaluation
│   ├── irdai_corpus.json                # 120-item IRDAI Schedule I–III labeled dataset
│   └── benchmark_metrics.json           # Exported accuracy metrics
├── package.json                         # Optional npm start / benchmark scripts
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started (Run Locally)

No external dependencies or API keys are required to run the demo.

### 1. Clone the repository
```bash
git clone https://github.com/AyushSrivastav27/Claim-Shield.git
cd Claim-Shield
```

### 2. Start a local server
Using **Python 3**:
```bash
python3 -m http.server 8142
```
*(Or using **Node.js**: `npm start`)*

### 3. Open in your browser
- **Main Billing Workbench:** `http://localhost:8142`
- **Doctor 15s Mobile PWA (Live Sync):** `http://localhost:8142/?doctor=1`

### 4. Re-run the ML Classifier Benchmark *(Optional)*
```bash
python3 ml_benchmark/train_irdai_classifier.py
```

---

## 🌐 Deployment
Because all paths are relative and zero build step is required, you can deploy directly on:
- **GitHub Pages:** Go to **Settings → Pages → Build and deployment → Deploy from branch (`main` / `root`)**.
- **Vercel / Netlify / Cloudflare Pages:** Import the repository with **Build Command:** *(leave empty)* and **Output Directory:** `.`

---

## 📚 References
- **IRDAI Master Circular (`IRDAI/HLT/CIR/PRO/84/5/2024`):** 1-hour pre-auth & 3-hour final discharge mandates + Annexure-I Non-Payable Schedules.
- *Agentic AI for Healthcare Claim Denial Analysis: A Policy-Grounded Framework for Privacy Preservation* (`arXiv:2611.09423`).
- *Agentic Governance and Adversarial Verification for Policy-Constrained LLM Healthcare Appeal Generation* (`arXiv:2609.27844`).

---

## 👥 Team & Work Division (6 Members: 1 AI/ML + 5 CSE Core)
| Member | Track / Branch | Role & Ownership | Key Files / Modules |
| :--- | :--- | :--- | :--- |
| `Rijul Sachan` | CSE Core | **Team Lead & Deterministic IRDAI Rule Engine** — Room-rent proportionate math, Schedule-I 1-click bundler, GIPSA PPN & 85% enhancement drift logic | `app.js` (Tariff & Rule Engine), `README.md` |
| `Ayush Srivastav` | CSE AI & ML | **AI / ML Engineer** — IRDAI 120-item corpus curation, TF-IDF + Multinomial Logistic Regression classifier (`93.33%` CV), & in-browser ML lab | `ml_benchmark/*`, `app.js` (Tab 05 ML Lab) |
| `Mradul Tripathi` | CSE Core | **Frontend UI, Editorial Theme & Scroll Motion** — Cobalt & Tangerine design system, Hero sticker/stamp artwork, Pinned Hospital Wheel & Card-Stack Reveal | `styles.css`, `index.html`, `assets/*` |
| `Diksha Choudhary` | CSE Core | **Dual-PDF Claim X-Ray & Custom Uploader** — Synchronized Itemized Bill + Discharge Summary viewer, clickable bounding-box highlights & custom bill parser | `index.html` & `app.js` (Tab 01 X-Ray) |
| `Ananya Singh` | CSE Core | **Real-Time Doctor 15s PWA & Live Sync** — Embedded phone view, standalone `/?doctor=1` mobile PWA & `BroadcastChannel` / WebSocket attestation sync | `app.js` (Tab 03 Doctor PWA & Live Sync) |
| `Aditi Rajput` | CSE Core | **Regulatory SLA, Rebuttal Copilot, NHCX Export & QA** — 3-hour IRDAI `84/5/2024` SLA clock, TPA query rebuttal generator, NHCX FHIR `.json` export & end-to-end testing | `app.js` (Tab 04 SLA/NHCX), `package.json` |

---

## 📄 License
This project is released under the **MIT License** for hackathon demonstration and educational use.
