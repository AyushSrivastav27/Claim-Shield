/* ==========================================================================
   CLAIMSHIELD — Interactive Engine
   1. Pinned Client Showcase (Full-bleed cross-fade + vertical wheel + logo sync)
   2. Card-Stack Slide-Up Reveal (Physical rounded card deck rising on scroll)
   3. Full 5-Module ClaimShield Workbench + Multi-Window Doctor PWA Live Sync
   ========================================================================== */

(() => {
  "use strict";

  const wsChannel = typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("claimshield_live_ws")
    : null;

  /* -------------------- 5 PARTNER HOSPITALS FOR PINNED SHOWCASE -------------------- */
  const SHOWCASE_CLIENTS = [
    {
      id: "sunrise",
      name: "Sunrise Multispecialty, Jaipur",
      meta: "45 Beds • NABH Entry-Level • Jaipur, Rajasthan",
      savedBadge: "+₹16.4L / yr Rescued",
      trapType: "Schedule-I Consumables & Proportionate Room-Rent Shield",
      description:
        "Before ClaimShield, Sunrise lost 14.2% on laparoscopic cashless bills to unbundled ward consumables and surprise room-category proportionate cuts. Pre-submission Dual-PDF scrubbing lifted first-pass approvals within 3 weeks.",
      approvalMetric: "62% → 96%",
      tatMetric: "6.4h → 2.1h",
      caseKey: "sunrise",
      logoSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v4M5.6 5.6l2.8 2.8M18.4 5.6l-2.8 2.8M3 13h18M7 13a5 5 0 0 1 10 0"/><path d="M9 17h6M12 15v5" stroke="#FFB084"/></svg>`
    },
    {
      id: "aarogya",
      name: "Aarogya Ortho & Trauma, Pune",
      meta: "38 Beds • Orthopedic & Trauma • Pune, Maharashtra",
      savedBadge: "+₹22.8L / yr Rescued",
      trapType: "Surgical Implant 3-Proof Vault & PED Wording Guard",
      description:
        "Orthopedic plating claims routinely suffered ₹45k+ implant disallowances and PED waiting-period rejections from imprecise resident history notes. Barcode sticker + GST invoice matching eliminated missing-proof holds.",
      approvalMetric: "54% → 94%",
      tatMetric: "48d → 12d DSO",
      caseKey: "aarogya",
      logoSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 4a3 3 0 0 0-3 3c0 1.3.8 2.4 2 2.8v4.4A3 3 0 0 0 8 20a3 3 0 0 0 3-2.5h2A3 3 0 0 0 16 20a3 3 0 0 0 1-5.8V9.8A3 3 0 0 0 16 4a3 3 0 0 0-3 2.5h-2A3 3 0 0 0 8 4Z"/></svg>`
    },
    {
      id: "kaveri",
      name: "Kaveri Maternity & Eye, Bhopal",
      meta: "28 Beds • Ophthalmology & Maternity • Bhopal, MP",
      savedBadge: "+₹9.6L / yr Rescued",
      trapType: "GIPSA PPN Fixed-Package Unbundling Detector",
      description:
        "Public-sector TPA bills (New India, Oriental, United India) were getting docked 24% when billing clerks listed OT consumables & biometry outside fixed GIPSA cataract packages. Automatic PPN bundling stopped tariff cuts.",
      approvalMetric: "68% → 98%",
      tatMetric: "1h 40m Discharge",
      caseKey: "kaveri",
      logoSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3" stroke="#FFB084"/></svg>`
    },
    {
      id: "metro",
      name: "Metro Heart & ICU, Lucknow",
      meta: "52 Beds • Cardiac & Critical Care • Lucknow, UP",
      savedBadge: "+₹27.1L / yr Rescued",
      trapType: "85% Pre-Auth Enhancement Drift & 15s Intensivist PWA",
      description:
        "ICU sepsis stays regularly exceeded initial ₹65k pre-auths, only to face retrospective rejection at final discharge. Real-time 85% drift alerts + 15-second mobile vitals sign-off unlocked same-day enhancements.",
      approvalMetric: "59% → 95%",
      tatMetric: "38m Enhancement",
      caseKey: "sunrise",
      logoSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>`
    },
    {
      id: "lifeline",
      name: "Lifeline Surgical Home, Dehradun",
      meta: "32 Beds • General Surgery • Dehradun, Uttarakhand",
      savedBadge: "+₹12.9L / yr Rescued",
      trapType: "IRDAI Circular 84/5/2024 3-Hr SLA & NHCX FHIR Rail",
      description:
        "Families used to sit 7+ hours waiting on final cashless clearance. Timestamped IRDAI 3-hour SLA notices and NHCX-compliant digital claim bundles turned Lifeline's 2-person TPA desk into a model digital unit.",
      approvalMetric: "65% → 96%",
      tatMetric: "< 3 Hr Guaranteed",
      caseKey: "aarogya",
      logoSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 4 6v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V6l-8-4Z"/><path d="m9 12 2 2 4-4" stroke="#FFB084"/></svg>`
    }
  ];

  /* -------------------- 3 DEEP HOSPITAL CLAIM SCENARIOS -------------------- */
  const CLAIM_CASES = {
    sunrise: {
      hospital: "Sunrise Multispecialty Hospital, Jaipur (45 Beds)",
      patient: "Mrs. Kavita Sharma, 46F • Policy: Star Comprehensive (26 Mos) • Room Cap: ₹3,000/day",
      procedure: "Laparoscopic Cholecystectomy with Acute Cholangitis (48h ICU Step-Down)",
      totalBilled: 118400,
      preAuthApproved: 84000,
      baseScore: 58,
      doctorPrompt: {
        doctorName: "Dr. Meera Joshi (MS General Surgery)",
        question: "TPA Rule requires objective vitals instability note for 48h ICU stay & IV Meropenem.",
        chartFact: "Admission Vitals (Page 1 Chart): SpO2 88% on room air, Fever 102.6°F, Total WBC 18,900/µL, BP 92/60 mmHg.",
        buttonLabel: "Attest Admission SpO2 88% & Sepsis Markers ✓",
        addendumText:
          "DOCTOR-ATTESTED CLINICAL ADDENDUM (E-Signed Dr. Meera Joshi): Patient admitted with acute cholangitis & systemic instability (SpO2 88% RA, BP 92/60 mmHg, WBC 18,900/µL), mandating 48h ICU hemodynamic monitoring & IV Meropenem 1g TDS."
      },
      traps: [
        {
          id: "t1",
          title: "IRDAI Schedule-I Non-Payable Consumables Unbundled",
          category: "Deterministic Rule • IRDAI List-II",
          riskAmount: 6400,
          scoreBoost: 11,
          type: "deterministic",
          actionLabel: "1-Click Bundle into Lap-Chole Package",
          desc: "Nitrile gloves (24 pairs), 10cc syringes, IV cannulas, and pulse-oximeter probe billed as separate lines. TPAs deduct 100% unless subsumed under OT/ICU package.",
          billLineIds: ["b3", "b6"],
          dischargeLineIds: ["d2"]
        },
        {
          id: "t2",
          title: "Room-Rent Upgrade Proportionate Haircut (₹6k Deluxe vs ₹3k Cap)",
          category: "Deterministic Tariff Math • IRDAI Proportionality",
          riskAmount: 22000,
          scoreBoost: 14,
          type: "deterministic",
          actionLabel: "Apply Co-Pay Split & Exempt Pharmacy/Lab Lines",
          desc: "Patient eligible for ₹3,000/day occupied ₹6,000/day Deluxe room—exposing ₹44,000 Surgeon/OT/Anesthesia block to a 50% (₹22,000) TPA cut if non-proportional MRP lines aren't segregated.",
          billLineIds: ["b1", "b2"],
          dischargeLineIds: ["d1"]
        },
        {
          id: "t3",
          title: "48-Hour ICU Stay & IV Meropenem Missing Clinical Vitals Link",
          category: "Doctor 15s WebSocket Sign-Off Required",
          riskAmount: 12800,
          scoreBoost: 13,
          type: "doctor",
          actionLabel: "Ping Dr. Meera Joshi (15s Mobile Sign-Off)",
          desc: "Discharge summary states 'shifted to ICU for observation' without quoting admission SpO2 (88%) or WBC (18,900) from nursing chart—#1 trigger for ICU downgrade to ward tariff.",
          billLineIds: ["b4", "b5"],
          dischargeLineIds: ["d3"]
        }
      ],
      billLines: [
        { id: "b1", code: "RM-204", label: "Deluxe Single AC Room (3 Days × ₹6,000) [Cap: ₹3,000]", amt: "₹18,000" },
        { id: "b2", code: "OT-101", label: "Laparoscopic Cholecystectomy Surgeon + Anesthetist + OT", amt: "₹44,000" },
        { id: "b3", code: "CN-412", label: "Sterile Nitrile Exam Gloves ×24 + Dispovan Syringes + Venflon 20G", amt: "₹3,850", fixedLabel: "Subsumed into Lap-Chole Procedure Package (IRDAI List-II) • ₹0 Separate" },
        { id: "b4", code: "IC-009", label: "Medical ICU Bed & Critical Care Monitoring (2 Days × ₹9,500)", amt: "₹19,000" },
        { id: "b5", code: "PH-882", label: "Inj Meropenem 1g IV Vial ×6 + Normal Saline & Pantoprazole", amt: "₹18,600" },
        { id: "b6", code: "CN-509", label: "Reusable Oximeter Probe Fee + Admission File Folder + Sanitizer", amt: "₹2,550", fixedLabel: "Reclassified / Admin Non-Payable Removed Pre-Filing • Protected" },
        { id: "b7", code: "LB-310", label: "USG Whole Abdomen + LFT + CBC + Blood Culture Panel (MRP Exempt)", amt: "₹12,400" }
      ],
      dischargeLines: [
        { id: "d1", section: "ADMISSION HEADER", text: "Admitted to Room 204 (Deluxe Single). Diagnosis: Acute Calculous Cholecystitis with Cholangitis." },
        { id: "d2", section: "PROCEDURE PERFORMED", text: "4-port Laparoscopic Cholecystectomy under GA; routine sterile OT consumables & ports utilized." },
        { id: "d3", section: "ICU COURSE (WEAK WORDING)", text: "Patient kept in ICU for 48 hours post-admission for observation and IV antibiotics, then shifted to room." },
        { id: "d4", section: "CONDITION AT DISCHARGE", text: "Afebrile, hemodynamically stable, tolerating oral diet well." }
      ]
    },

    aarogya: {
      hospital: "Aarogya Ortho & Trauma Centre, Pune (38 Beds)",
      patient: "Mr. Rajesh Kulkarni, 52M • Policy: Niva Bupa ReAssure (22 Mos Old — 24m PED Clause)",
      procedure: "ORIF Distal Tibia Locking Plate Fixation (Road Traffic Accident)",
      totalBilled: 164000,
      preAuthApproved: 135000,
      baseScore: 52,
      doctorPrompt: {
        doctorName: "Dr. Siddharth Deshmukh (MS Orthopedics)",
        question: "Policy is 22 months old (24m PED window). Resident wrote vague 'k/c/o Type-2 DM ~2-3 yrs'—please verify exact documented diagnosis date & trauma etiology.",
        chartFact: "OPD Lab Record Attached: First HbA1c diagnosis dated Oct 2025 (14 months ago—AFTER policy inception); admission is acute RTA fracture unrelated to DM.",
        buttonLabel: "Confirm Exact DM Date (Oct 2025) & Acute RTA Etiology ✓",
        addendumText:
          "DOCTOR-ATTESTED PED CLARIFICATION (E-Signed Dr. S. Deshmukh): Verified primary OPD records—Type-2 DM first diagnosed Oct 2025 (14 months duration, post-policy inception). Further, distal tibia fracture is acute traumatic RTA injury with zero causal link to glycemic history."
      },
      traps: [
        {
          id: "t1",
          title: "Titanium Locking Plate (₹48,000) Missing Sticker & GST Invoice Link",
          category: "Surgical Implant 3-Proof Vault (F3)",
          riskAmount: 48000,
          scoreBoost: 22,
          type: "deterministic",
          actionLabel: "Attach Verified Barcode Lot #TI-8841 & Vendor GST Invoice",
          desc: "Implant constitutes 29% of bill. TPA automatically disallows 100% of orthopedic implants without peel-off lot sticker + GST tax invoice attached in Annexure-B.",
          billLineIds: ["b2"],
          dischargeLineIds: ["d3"]
        },
        {
          id: "t2",
          title: "Sloppy Resident Note 'k/c/o DM ~2–3 yrs' Collides with 24-Mo PED Window",
          category: "PED Waiting-Period Wording Guard (F5) • Doctor Tap",
          riskAmount: 11000,
          scoreBoost: 15,
          type: "doctor",
          actionLabel: "Ping Dr. Deshmukh to Enter Exact Documented Date",
          desc: "Ambiguous '~2–3 yrs' guesstimate on a 22-month policy triggers full cashless repudiation and forces patient into 90-day reimbursement fight.",
          billLineIds: ["b1"],
          dischargeLineIds: ["d2"]
        },
        {
          id: "t3",
          title: "Crepe Bandage, Knee Brace & Cotton Rolls Unbundled",
          category: "Deterministic Rule • IRDAI List-I/II",
          riskAmount: 3500,
          scoreBoost: 7,
          type: "deterministic",
          actionLabel: "Bundle Ortho Dressings & Flag External Brace",
          desc: "Cotton/gauze dressings must be bundled into ORIF OT tariff; external post-op knee brace flagged transparently to avoid TPA query.",
          billLineIds: ["b4"],
          dischargeLineIds: ["d4"]
        }
      ],
      billLines: [
        { id: "b1", code: "OR-110", label: "ORIF Distal Tibia Surgery Package (Surgeon + OT + Anesthesia)", amt: "₹74,000" },
        { id: "b2", code: "IM-902", label: "Titanium Distal Tibia Anatomical Locking Plate + 7 Screws [Proof Missing]", amt: "₹48,000", fixedLabel: "Titanium Tibia Plate [Lot #TI-8841 Sticker + GST Inv #MH-492 Attached ✓]" },
        { id: "b3", code: "RM-108", label: "Twin-Sharing Standard Ward (4 Days × ₹3,500) [Within Cap]", amt: "₹14,000" },
        { id: "b4", code: "CN-301", label: "Crepe Bandage + Knee Immobilizer Brace + Absorbent Cotton Swabs", amt: "₹3,500", fixedLabel: "OT Dressings Bundled into ORIF Tariff (IRDAI List-II Compliant)" },
        { id: "b5", code: "PH-440", label: "IV Cefuroxime + Analgesics + Digital X-Ray Pre/Post-Op", amt: "₹24,500" }
      ],
      dischargeLines: [
        { id: "d1", section: "PRESENTING COMPLAINT", text: "52M brought to ER after two-wheeler skid (RTA) with closed displaced fracture right distal tibia." },
        { id: "d2", section: "PAST HISTORY (PED TRAP!)", text: "Patient is k/c/o Type-2 Diabetes Mellitus since ~2–3 years on oral metformin." },
        { id: "d3", section: "OPERATIVE NOTE", text: "ORIF done with 8-hole Titanium locking plate under spinal anesthesia. (Implant sticker not pasted on scan)." },
        { id: "d4", section: "DISCHARGE ADVICE", text: "Non-weight-bearing mobilization for 4 weeks; suture removal Day 14." }
      ]
    },

    kaveri: {
      hospital: "Kaveri Maternity & Eye Hospital, Bhopal (28 Beds)",
      patient: "Mr. Harish Tiwari, 63M • Policy: New India Assurance (GIPSA PPN Network)",
      procedure: "Right Eye Phacoemulsification with Foldable Hydrophobic Acrylic IOL",
      totalBilled: 46500,
      preAuthApproved: 36000,
      baseScore: 64,
      doctorPrompt: {
        doctorName: "Dr. Ananya Verma (MS Ophthalmology)",
        question: "Confirm visual acuity (<6/36) & nuclear sclerosis grade III + IOL batch sticker to unlock GIPSA cataract tier.",
        chartFact: "Slit-Lamp Record: Right Eye NS Grade-III + Posterior Subcapsular Cataract, BCVA 6/60; Alcon AcrySof Lot #AC-9921 implanted.",
        buttonLabel: "Confirm BCVA 6/60 & IOL Batch #AC-9921 ✓",
        addendumText:
          "OPHTHALMIC ATTESTATION (E-Signed Dr. A. Verma): Pre-op Right Eye BCVA 6/60 with Nuclear Sclerosis Grade-III impairing daily function. Implanted Foldable Hydrophobic IOL (Batch #AC-9921, sticker & invoice verified)."
      },
      traps: [
        {
          id: "t1",
          title: "Illegal GIPSA PPN Package Unbundling (OT, Biometry & Post-Op Kit)",
          category: "GIPSA PPN Tariff Engine (F4)",
          riskAmount: 9800,
          scoreBoost: 20,
          type: "deterministic",
          actionLabel: "Consolidate into Fixed GIPSA PPN Phaco Code",
          desc: "Under PSU GIPSA PPN contracts, A-scan biometry, topical anesthesia, and OT charges cannot be billed outside the negotiated Phaco package code.",
          billLineIds: ["b2", "b3"],
          dischargeLineIds: ["d2"]
        },
        {
          id: "t2",
          title: "Pre-Op Visual Acuity & IOL Serial Missing on Discharge Note",
          category: "Doctor 15s WebSocket Sign-Off",
          riskAmount: 4700,
          scoreBoost: 13,
          type: "doctor",
          actionLabel: "Ping Dr. Ananya Verma for Slit-Lamp & IOL Sign-Off",
          desc: "PSU TPAs hold cataract settlements when pre-op BCVA (<6/24 threshold) and IOL serial batch aren't explicitly transcribed on the summary.",
          billLineIds: ["b1"],
          dischargeLineIds: ["d3"]
        }
      ],
      billLines: [
        { id: "b1", code: "EY-01", label: "Phacoemulsification Day-Care Package + Foldable Hydrophobic IOL", amt: "₹36,700" },
        { id: "b2", code: "EY-04", label: "Unbundled A-Scan Biometry + Keratometry + Topical Anesthesia Fee", amt: "₹6,200", fixedLabel: "Merged into Composite GIPSA PPN Phaco Tariff (Zero Tariff Deduction)" },
        { id: "b3", code: "CN-19", label: "Dark Glasses + Wipe Tissue + Surgical Gown & Drape Consumables", amt: "₹3,600", fixedLabel: "OT Drapes Subsumed in Package • Dark Glasses Marked Patient Co-Pay" }
      ],
      dischargeLines: [
        { id: "d1", section: "DIAGNOSIS", text: "Right Eye Senile Cataract admitted for Day-Care Phacoemulsification + IOL." },
        { id: "d2", section: "PROCEDURE", text: "Uneventful clear-corneal phacoemulsification with foldable IOL implantation." },
        { id: "d3", section: "CLINICAL NOTES (MISSING BCVA)", text: "Vision improved post-operatively; topical moxifloxacin-prednisolone drops advised." }
      ]
    }
  };

  /* -------------------- STATE -------------------- */
  let activeCaseKey = "sunrise";
  let resolvedTrapIds = new Set();
  let selectedTrapId = "t1";
  let doctorSigned = false;
  let activeShowcaseIdx = 0;

  /* -------------------- STANDALONE DOCTOR MOBILE PWA MODE (?doctor=1) -------------------- */
  const params = new URLSearchParams(window.location.search);
  if (params.get("doctor") === "1") {
    renderStandaloneDoctorWindow();
    return;
  }

  function renderStandaloneDoctorWindow() {
    const c = CLAIM_CASES[params.get("case") || "sunrise"] || CLAIM_CASES.sunrise;
    document.body.innerHTML = `
      <div style="min-height:100vh; display:grid; place-items:center; padding:1.25rem; background:var(--bg-canvas);">
        <div style="max-width:430px; width:100%; padding:1.5rem; background:#FFFFFF; border:1px solid var(--border-hairline); border-radius:22px; box-shadow:var(--shadow-soft);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
            <span style="font-weight:800; color:var(--cobalt);">ClaimShield Doctor 15s PWA</span>
            <span class="tangerine-capsule" style="font-size:0.74rem; padding:0.2rem 0.65rem;">Live WebSocket Sync</span>
          </div>
          <p class="subhead-italic" style="font-size:0.95rem;">${c.hospital}</p>
          <h1 class="display-cobalt" style="font-size:2rem; margin:0.35rem 0 0.75rem;">clinical <span class="pill-ring">sign-off</span></h1>
          <div style="background:#FFF; border:1px solid var(--border-hairline); border-radius:16px; padding:1rem; font-size:0.84rem; margin-bottom:1rem;">
            <div style="font-weight:700; color:var(--cobalt); margin-bottom:0.35rem;">${c.doctorPrompt.doctorName}</div>
            <div style="color:var(--ink-secondary); margin-bottom:0.65rem;">${c.doctorPrompt.question}</div>
            <div style="background:var(--tangerine-soft); border-left:3px solid var(--tangerine); padding:0.6rem 0.75rem; border-radius:8px; font-weight:600; color:var(--ink);">
              ${c.doctorPrompt.chartFact}
            </div>
          </div>
          <button type="button" id="standaloneSignBtn" class="btn btn-cobalt" style="width:100%; padding:0.85rem; font-size:0.9rem;">
            ${c.doctorPrompt.buttonLabel}
          </button>
          <div id="standaloneConfirmMsg" style="margin-top:0.85rem; font-size:0.82rem; font-weight:700; color:var(--verified); text-align:center;"></div>
        </div>
      </div>
    `;
    document.getElementById("standaloneSignBtn").addEventListener("click", () => {
      if (wsChannel) {
        wsChannel.postMessage({ type: "DOCTOR_SIGNED", caseKey: params.get("case") || "sunrise" });
      }
      document.getElementById("standaloneConfirmMsg").textContent =
        "✓ Signed & Synced! Check the Billing Desk window—Claim Readiness Score updated live.";
    });
  }

  /* ==========================================================================
     1. PINNED CLIENT SHOWCASE (FULL-BLEED CROSS-FADE + VERTICAL WHEEL + SYNC)
     ========================================================================== */
  const wheelListEl = document.getElementById("hospitalWheelList");
  const dotsContainerEl = document.getElementById("showcaseDots");
  const bgLayers = Array.from(document.querySelectorAll("#showcaseBgStack .showcase-bg-layer"));
  const pinnedTrackEl = document.getElementById("pinned-showcase");

  function buildShowcaseDom() {
    wheelListEl.innerHTML = SHOWCASE_CLIENTS.map(
      (client, i) => `
        <li class="wheel-item ${i === 0 ? "is-active" : i === 1 ? "is-near" : ""}" data-wheel-idx="${i}">
          <button type="button" class="wheel-item-btn" data-jump-idx="${i}">
            <span class="wheel-item-idx">0${i + 1}</span>
            <span>${client.name}</span>
          </button>
        </li>
      `
    ).join("");

    dotsContainerEl.innerHTML = SHOWCASE_CLIENTS.map(
      (c, i) => `<button type="button" class="progress-dot ${i === 0 ? "is-active" : ""}" data-dot-idx="${i}" aria-label="Show ${c.name}"></button>`
    ).join("");

    wheelListEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-idx]");
      if (btn) scrollToShowcaseIndex(Number(btn.dataset.jumpIdx));
    });
    dotsContainerEl.addEventListener("click", (e) => {
      const dot = e.target.closest("[data-dot-idx]");
      if (dot) scrollToShowcaseIndex(Number(dot.dataset.dotIdx));
    });

    document.getElementById("scLoadCaseBtn").addEventListener("click", () => {
      const client = SHOWCASE_CLIENTS[activeShowcaseIdx];
      loadCase(client.caseKey);
      document.getElementById("live-workbench").scrollIntoView({ behavior: "smooth" });
    });

    updateShowcaseActiveContent(0, true);
  }

  function scrollToShowcaseIndex(idx) {
    const rect = pinnedTrackEl.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = pinnedTrackEl.offsetHeight - window.innerHeight;
    const targetProgress = idx / (SHOWCASE_CLIENTS.length - 1);
    window.scrollTo({ top: trackTop + targetProgress * scrollable, behavior: "smooth" });
  }

  function updateShowcaseActiveContent(idx, immediate = false) {
    if (!immediate && idx === activeShowcaseIdx) return;
    activeShowcaseIdx = idx;
    const c = SHOWCASE_CLIENTS[idx];

    bgLayers.forEach((layer, i) => layer.classList.toggle("is-active", i === idx));
    Array.from(wheelListEl.children).forEach((li, i) => {
      li.classList.toggle("is-active", i === idx);
      li.classList.toggle("is-near", Math.abs(i - idx) === 1);
    });
    Array.from(dotsContainerEl.children).forEach((d, i) => d.classList.toggle("is-active", i === idx));

    const panel = document.getElementById("showcaseDetailPanel");
    panel.style.opacity = "0.72";
    panel.style.transform = "translate3d(0, 6px, 0)";
    requestAnimationFrame(() => {
      document.getElementById("scLogoSvg").innerHTML = c.logoSvg;
      document.getElementById("scHospitalMeta").textContent = c.meta;
      document.getElementById("scHospitalName").textContent = c.name;
      document.getElementById("scSavedBadge").textContent = c.savedBadge;
      document.getElementById("scTrapType").textContent = c.trapType;
      document.getElementById("scDescription").textContent = c.description;
      document.getElementById("scApprovalMetric").textContent = c.approvalMetric;
      document.getElementById("scTatMetric").textContent = c.tatMetric;
      panel.style.opacity = "1";
      panel.style.transform = "translate3d(0, 0, 0)";
    });
  }

  /* ==========================================================================
     2. CARD-STACK SLIDE-UP REVEAL & UNIFIED RAF SCROLL ENGINE
     ========================================================================== */
  const cardStackTrackEl = document.getElementById("card-stack-reveal");
  const stackCards = Array.from(document.querySelectorAll(".stack-slide-card"));
  const stackCounterEl = document.getElementById("stackCounterBadge");

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  let ticking = false;
  function onScrollFrame() {
    ticking = false;
    const vh = window.innerHeight || 1;

    /* --- Effect 1: Pinned Wheel Showcase --- */
    if (pinnedTrackEl) {
      const rect = pinnedTrackEl.getBoundingClientRect();
      const totalScroll = Math.max(1, pinnedTrackEl.offsetHeight - vh);
      const progress = clamp(-rect.top / totalScroll, 0, 1);
      const maxIdx = SHOWCASE_CLIENTS.length - 1;
      const floatIdx = progress * maxIdx;
      const itemHeight = 68;
      // Continuous vertical wheel translation centered on active row
      const wheelOffset = -(floatIdx * itemHeight + itemHeight / 2);
      wheelListEl.style.transform = `translate3d(0, ${wheelOffset.toFixed(1)}px, 0)`;
      updateShowcaseActiveContent(Math.round(floatIdx));
    }

    /* --- Effect 2: Card-Stack Slide-Up Reveal --- */
    if (cardStackTrackEl && stackCards.length > 1) {
      const rect = cardStackTrackEl.getBoundingClientRect();
      const totalScroll = Math.max(1, cardStackTrackEl.offsetHeight - vh);
      const progress = clamp(-rect.top / totalScroll, 0, 1);
      const transitions = stackCards.length - 1; // 4 rising cards over card 0
      const scaled = progress * transitions;
      let topVisibleCard = 1;

      stackCards.forEach((card, i) => {
        if (i === 0) {
          const coverT = clamp(scaled, 0, 1);
          const s = 1 - 0.045 * coverT;
          card.style.transform = `translate3d(0, ${(-12 * coverT).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
          return;
        }
        // Card i rises during interval [i - 1, i]
        const riseRaw = clamp(scaled - (i - 1), 0, 1);
        const riseEased = easeOutCubic(riseRaw);
        const yPct = (1 - riseEased) * 105;

        // Once card i+1 rises over card i, slightly recede card i for tactile stack depth
        const nextCoverT = i < transitions ? clamp(scaled - i, 0, 1) : 0;
        const scaleDown = 1 - 0.04 * nextCoverT;
        const yRecede = -12 * nextCoverT;

        if (riseRaw > 0.45) topVisibleCard = i + 1;
        card.style.transform = `translate3d(0, calc(${yPct.toFixed(2)}% + ${yRecede.toFixed(1)}px), 0) scale(${scaleDown.toFixed(3)})`;
      });

      if (stackCounterEl) {
        stackCounterEl.textContent = `Card 0${topVisibleCard} / 0${stackCards.length}`;
      }
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", () => requestAnimationFrame(onScrollFrame));

  document.querySelectorAll(".stack-jump-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadCase(btn.dataset.case);
      document.getElementById("live-workbench").scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ==========================================================================
     3. INTERACTIVE CLAIMSHIELD WORKBENCH (5 MODULES)
     ========================================================================== */
  const tabs = Array.from(document.querySelectorAll(".cs-tab"));
  const panels = tabs.map((t) => document.getElementById(t.dataset.panel));

  function activateTab(selectedTab, focusTab = false) {
    tabs.forEach((tab, idx) => {
      const isSel = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSel));
      const panel = panels[idx];
      if (isSel) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "until-found");
      }
    });
    if (focusTab) selectedTab.focus();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        activateTab(tabs[nextIdx], true);
      }
    });
  });
  panels.forEach((panel, idx) => {
    panel.addEventListener("beforematch", () => activateTab(tabs[idx]));
  });

  function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN");
  }

  function loadCase(caseKey) {
    if (!CLAIM_CASES[caseKey]) return;
    activeCaseKey = caseKey;
    resolvedTrapIds = new Set();
    doctorSigned = false;
    selectedTrapId = CLAIM_CASES[caseKey].traps[0].id;

    document.querySelectorAll("[data-select-case]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.selectCase === caseKey));
    });
    document.getElementById("enhancementDraftOutput").hidden = true;
    document.getElementById("implantMatchResult").textContent = "";
    renderWorkbench();
  }

  function renderWorkbench() {
    const c = CLAIM_CASES[activeCaseKey];
    let score = c.baseScore;
    let remainingRisk = 0;
    let rescued = 0;

    c.traps.forEach((t) => {
      if (resolvedTrapIds.has(t.id) || (t.type === "doctor" && doctorSigned)) {
        score += t.scoreBoost;
        rescued += t.riskAmount;
      } else {
        remainingRisk += t.riskAmount;
      }
    });
    score = Math.min(98, score);

    document.getElementById("readinessScoreVal").textContent = `${score} / 100`;
    document.getElementById("readinessStatusText").textContent =
      score >= 90 ? "IRDAI First-Pass Ready ✓" : score >= 75 ? "Moderate Risk — 1 Step Left" : "High TPA Deduction Risk";
    document.getElementById("atRiskRupeesVal").textContent = formatINR(remainingRisk);
    document.getElementById("rescuedRupeesText").textContent = `${formatINR(rescued)} protected pre-submission`;

    const utilPct = Math.round((c.totalBilled / c.preAuthApproved) * 100);
    document.getElementById("preAuthRatioVal").textContent = `${utilPct}%`;
    document.getElementById("preAuthSubText").textContent = `${formatINR(c.totalBilled)} billed vs ${formatINR(c.preAuthApproved)} pre-auth`;

    document.getElementById("doctorStatusVal").textContent = doctorSigned ? "Signed ✓" : "Pending";
    document.getElementById("doctorStatusVal").style.color = doctorSigned ? "var(--verified)" : "var(--cobalt)";
    document.getElementById("doctorSubText").textContent = doctorSigned
      ? "Chart addendum attached & audit-logged"
      : `${c.doctorPrompt.doctorName.split("(")[0].trim()} • 15s tap ready`;

    /* Render Risk Rail */
    const railEl = document.getElementById("riskRailContainer");
    railEl.innerHTML = c.traps
      .map((t) => {
        const isResolved = resolvedTrapIds.has(t.id) || (t.type === "doctor" && doctorSigned);
        const isSel = selectedTrapId === t.id;
        return `
          <div class="risk-card ${isSel ? "is-selected" : ""} ${isResolved ? "is-resolved" : ""}" data-trap-card="${t.id}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.65rem; margin-bottom:0.35rem;">
              <span style="font-size:0.71rem; font-style:italic; font-weight:700; line-height:1.3; color:${isResolved ? "var(--verified)" : "var(--tangerine)"};">
                ${isResolved ? "✓ RESOLVED & PROTECTED" : t.category}
              </span>
              <span style="font-size:0.8rem; font-weight:800; white-space:nowrap; flex-shrink:0; color:${isResolved ? "var(--verified)" : "var(--danger)"};">
                ${isResolved ? "+" + formatINR(t.riskAmount) : "-" + formatINR(t.riskAmount)}
              </span>
            </div>
            <div style="font-weight:800; font-size:0.84rem; color:var(--cobalt); margin-bottom:0.3rem;">${t.title}</div>
            <div style="font-size:0.76rem; color:var(--ink-secondary); line-height:1.42; margin-bottom:0.55rem;">${t.desc}</div>
            ${
              isResolved
                ? `<span style="font-size:0.73rem; font-weight:700; color:var(--verified);">Score +${t.scoreBoost} pts applied</span>`
                : `<button type="button" class="btn ${t.type === "doctor" ? "btn-cobalt" : "btn-tangerine"}" data-fix-trap="${t.id}" style="width:100%; padding:0.42rem 0.7rem; font-size:0.74rem;">
                    ${t.actionLabel}
                  </button>`
            }
          </div>
        `;
      })
      .join("");

    const activeTrap = c.traps.find((t) => t.id === selectedTrapId) || c.traps[0];

    /* Render Itemized Bill PDF */
    const billCanvas = document.getElementById("billPdfCanvas");
    billCanvas.innerHTML = `
      <div style="border-bottom:1.5px solid var(--border-hairline); padding-bottom:0.55rem; margin-bottom:0.65rem;">
        <div style="font-weight:800; color:var(--cobalt); font-size:0.86rem;">${c.hospital}</div>
        <div style="font-size:0.73rem; color:var(--ink-secondary);">${c.patient}</div>
      </div>
      ${c.billLines
        .map((line) => {
          const parentTrap = c.traps.find((t) => t.billLineIds.includes(line.id));
          const trapFixed = parentTrap && (resolvedTrapIds.has(parentTrap.id) || (parentTrap.type === "doctor" && doctorSigned));
          const isFocused = activeTrap && activeTrap.billLineIds.includes(line.id);
          const stateClass = trapFixed ? "is-fixed" : isFocused ? "is-focused" : parentTrap ? "is-flagged" : "";
          return `
            <div class="bbox-row ${stateClass}" id="bill-${line.id}">
              <div>
                <span style="font-family:monospace; font-size:0.7rem; color:var(--ink-secondary); margin-right:5px;">[${line.code}]</span>
                <span style="font-weight:${parentTrap ? "700" : "500"};">${trapFixed && line.fixedLabel ? line.fixedLabel : line.label}</span>
              </div>
              <strong style="white-space:nowrap; color:${trapFixed ? "var(--verified)" : "var(--ink)"};">${line.amt}</strong>
            </div>
          `;
        })
        .join("")}
      <div style="margin-top:0.7rem; padding-top:0.55rem; border-top:1.5px solid var(--cobalt); display:flex; justify-content:space-between; font-weight:800; color:var(--cobalt);">
        <span>TOTAL DRAFT CASHLESS BILL</span>
        <span>${formatINR(c.totalBilled)}</span>
      </div>
    `;

    /* Render Discharge Summary PDF */
    const discCanvas = document.getElementById("dischargePdfCanvas");
    discCanvas.innerHTML = `
      <div style="border-bottom:1.5px solid var(--border-hairline); padding-bottom:0.55rem; margin-bottom:0.65rem;">
        <div style="font-weight:800; color:var(--cobalt); font-size:0.86rem;">DISCHARGE SUMMARY • ${c.procedure}</div>
        <div style="font-size:0.73rem; color:var(--ink-secondary);">Pre-Submission Clinical Necessity Cross-Check</div>
      </div>
      ${c.dischargeLines
        .map((d) => {
          const parentTrap = c.traps.find((t) => t.dischargeLineIds.includes(d.id));
          const trapFixed = parentTrap && (resolvedTrapIds.has(parentTrap.id) || (parentTrap.type === "doctor" && doctorSigned));
          const isFocused = activeTrap && activeTrap.dischargeLineIds.includes(d.id);
          const stateClass = trapFixed ? "is-fixed" : isFocused ? "is-focused" : parentTrap ? "is-flagged" : "";
          return `
            <div class="bbox-row ${stateClass}" style="display:block;">
              <div style="font-size:0.69rem; font-weight:800; color:var(--tangerine-deep); letter-spacing:0.04em;">${d.section}</div>
              <div style="margin-top:2px; line-height:1.42;">${d.text}</div>
            </div>
          `;
        })
        .join("")}
      ${
        doctorSigned
          ? `<div class="bbox-row is-fixed" style="display:block; margin-top:0.65rem;">
              <div style="font-size:0.7rem; font-weight:800; color:var(--verified);">✓ LIVE WEBSOCKET ATTESTED ADDENDUM</div>
              <div style="margin-top:3px; line-height:1.42; font-weight:600;">${c.doctorPrompt.addendumText}</div>
            </div>`
          : ""
      }
    `;

    /* Render Embedded Mobile Phone Card */
    document.getElementById("phoneCardBody").innerHTML = `
      <div style="font-size:0.74rem; font-style:italic; font-weight:700; color:var(--tangerine);">${c.hospital}</div>
      <div style="font-size:0.95rem; font-weight:800; color:var(--cobalt); margin:0.2rem 0 0.6rem;">${c.doctorPrompt.doctorName}</div>
      <div style="background:#FFFFFF; border:1px solid var(--border-hairline); border-radius:14px; padding:0.8rem; font-size:0.79rem; line-height:1.45; margin-bottom:0.7rem;">
        <strong>TPA Query Prevention Prompt:</strong><br/>${c.doctorPrompt.question}
      </div>
      <div style="background:var(--tangerine-soft); border:1px solid rgba(232,106,36,0.45); border-radius:14px; padding:0.8rem; font-size:0.78rem; line-height:1.45;">
        <strong style="color:var(--tangerine-deep);">Extracted Chart Evidence:</strong><br/>${c.doctorPrompt.chartFact}
      </div>
      ${
        doctorSigned
          ? `<div style="margin-top:0.75rem; padding:0.6rem; border-radius:10px; background:var(--verified-soft); color:var(--verified); font-weight:800; font-size:0.78rem; text-align:center;">
              ✓ Signed & Synced to Discharge Summary PDF!
            </div>`
          : ""
      }
    `;
    const signBtn = document.getElementById("phoneConfirmSignBtn");
    signBtn.textContent = doctorSigned ? "Addendum E-Signed & Synced ✓" : c.doctorPrompt.buttonLabel;
    signBtn.disabled = doctorSigned;
    signBtn.style.opacity = doctorSigned ? "0.65" : "1";
  }

  /* Risk Rail Click & Fix Handlers */
  document.getElementById("riskRailContainer").addEventListener("click", (e) => {
    const fixBtn = e.target.closest("[data-fix-trap]");
    if (fixBtn) {
      e.stopPropagation();
      const trapId = fixBtn.dataset.fixTrap;
      const trap = CLAIM_CASES[activeCaseKey].traps.find((t) => t.id === trapId);
      if (trap && trap.type === "doctor") {
        activateTab(document.getElementById("tab-doctor"));
        logWsEvent(`Pinging ${CLAIM_CASES[activeCaseKey].doctorPrompt.doctorName} mobile PWA...`);
      } else {
        resolvedTrapIds.add(trapId);
        renderWorkbench();
      }
      return;
    }
    const card = e.target.closest("[data-trap-card]");
    if (card) {
      selectedTrapId = card.dataset.trapCard;
      renderWorkbench();
    }
  });

  document.getElementById("fixAllDeterministicBtn").addEventListener("click", () => {
    CLAIM_CASES[activeCaseKey].traps.forEach((t) => {
      if (t.type === "deterministic") resolvedTrapIds.add(t.id);
    });
    renderWorkbench();
  });

  document.querySelectorAll("[data-select-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("uploadedFileBadge").hidden = true;
      loadCase(btn.dataset.selectCase);
    });
  });

  document.getElementById("resetCaseBtn").addEventListener("click", () => loadCase(activeCaseKey));

  /* Custom Bill / PDF Upload Scanner */
  document.getElementById("customBillUpload").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const badge = document.getElementById("uploadedFileBadge");
    badge.hidden = false;
    let scannedCount = 3;
    try {
      const rawText = (await file.text()).toLowerCase();
      const hits = ["glove", "syringe", "cannula", "mask", "sanitizer", "cotton", "diaper", "room", "icu", "implant"].filter((kw) =>
        rawText.includes(kw)
      );
      if (hits.length > 0) scannedCount = hits.length;
    } catch (_) {
      /* Binary PDF fallback */
    }
    badge.textContent = `Audited ${file.name} • ${scannedCount} IRDAI check triggers matched`;
    activateTab(document.getElementById("tab-xray"));
  });

  /* -------------------- TAB 2: ROOM-RENT PROPORTIONATE SIMULATOR & DRIFT -------------------- */
  const capSlider = document.getElementById("roomCapSlider");
  const occSlider = document.getElementById("roomOccupiedSlider");
  const assocSlider = document.getElementById("assocChargesSlider");

  function updateRoomSimulator() {
    const cap = Number(capSlider.value);
    const occ = Number(occSlider.value);
    const assoc = Number(assocSlider.value);

    document.getElementById("capReadout").textContent = `${formatINR(cap)} / day`;
    document.getElementById("occupiedReadout").textContent = `${formatINR(occ)} / day`;
    document.getElementById("assocChargesReadout").textContent = formatINR(assoc);

    const box = document.getElementById("roomSimResultBox");
    if (occ <= cap) {
      box.style.background = "var(--verified-soft)";
      box.style.borderColor = "var(--verified)";
      box.innerHTML = `<strong style="color:var(--verified);">✓ Zero Proportionate Deduction!</strong> Occupied room (${formatINR(
        occ
      )}) is within policy room cap (${formatINR(cap)}). 100% of ${formatINR(assoc)} surgeon &amp; OT fees are protected.`;
    } else {
      const ratio = cap / occ;
      const deductionPct = Math.round((1 - ratio) * 100);
      const haircut = Math.round(assoc * (1 - ratio));
      box.style.background = "var(--tangerine-soft)";
      box.style.borderColor = "var(--tangerine)";
      box.innerHTML = `
        <div style="font-weight:800; color:var(--danger); font-size:0.95rem;">
          ⚠ ${deductionPct}% Proportionate TPA Haircut Triggered: -${formatINR(haircut)} Deduction!
        </div>
        <div style="font-size:0.8rem; color:var(--ink-secondary); margin-top:4px; line-height:1.45;">
          TPA pays only <strong>${Math.round(ratio * 100)}%</strong> (${formatINR(assoc - haircut)}) of associated Surgeon/OT/Visit charges.
          <strong>Action:</strong> Downgrade room category pre-OT, collect room-differential waiver, and segregate MRP pharmacy/implant lines (exempt under IRDAI rules).
        </div>
      `;
    }
  }
  [capSlider, occSlider, assocSlider].forEach((el) => el.addEventListener("input", updateRoomSimulator));

  document.getElementById("draftEnhancementBtn").addEventListener("click", () => {
    const c = CLAIM_CASES[activeCaseKey];
    const out = document.getElementById("enhancementDraftOutput");
    out.hidden = false;
    out.textContent = `INTERIM PRE-AUTH ENHANCEMENT REQUEST (FILED PRE-DISCHARGE)
Hospital: ${c.hospital}
Patient: ${c.patient}
Initial Pre-Auth Approved: ${formatINR(c.preAuthApproved)} | Current Running Bill: ${formatINR(c.totalBilled)} (${Math.round(
      (c.totalBilled / c.preAuthApproved) * 100
    )}% Utilization)
Clinical Reason for Enhancement: Active inpatient management for ${c.procedure}. Supporting daily vitals chart & investigation reports attached prior to final bill generation in compliance with IRDAI cashless TAT norms.`;
  });

  document.getElementById("verifyImplantBtn").addEventListener("click", () => {
    resolvedTrapIds.add("t1");
    document.getElementById("implantMatchResult").textContent =
      "✓ Barcode Lot #TI-8841 == Vendor GST Tax Invoice #MH-492 == Bill Line IM-902 (Within Policy/NPPA Ceiling)";
    renderWorkbench();
  });

  /* -------------------- TAB 3: LIVE DOCTOR 15s WEBSOCKET / BROADCASTCHANNEL -------------------- */
  function logWsEvent(msg) {
    const log = document.getElementById("wsEventLog");
    const ts = new Date().toLocaleTimeString();
    log.innerHTML = `[${ts}] ${msg}<br/>` + log.innerHTML;
  }

  function completeDoctorSignOff(sourceLabel) {
    if (doctorSigned) return;
    doctorSigned = true;
    logWsEvent(`✓ ATTESTATION RECEIVED (${sourceLabel}): Addendum e-signed & Readiness Score updated!`);
    renderWorkbench();
  }

  document.getElementById("pingDoctorWsBtn").addEventListener("click", () => {
    logWsEvent(`WebSocket PUSH → ${CLAIM_CASES[activeCaseKey].doctorPrompt.doctorName} mobile PWA notified.`);
    const bezel = document.querySelector(".phone-bezel");
    bezel.style.transform = "scale(1.02)";
    setTimeout(() => (bezel.style.transform = "scale(1)"), 220);
  });

  document.getElementById("phoneConfirmSignBtn").addEventListener("click", () => {
    completeDoctorSignOff("Embedded Doctor Mobile PWA");
    if (wsChannel) wsChannel.postMessage({ type: "DOCTOR_SIGNED", caseKey: activeCaseKey });
  });

  function openStandaloneDoctorTab() {
    window.open(`${window.location.pathname}?doctor=1&case=${activeCaseKey}`, "_blank", "width=460,height=740");
    logWsEvent("Opened standalone synced Doctor Mobile PWA window.");
  }
  document.getElementById("openDoctorPopupBtn").addEventListener("click", openStandaloneDoctorTab);
  document.getElementById("openSecondTabDoctorBtn").addEventListener("click", openStandaloneDoctorTab);

  if (wsChannel) {
    wsChannel.addEventListener("message", (ev) => {
      if (ev.data && ev.data.type === "DOCTOR_SIGNED") {
        completeDoctorSignOff("External Doctor Phone Window via BroadcastChannel");
      }
    });
  }

  /* -------------------- TAB 4: 3-HR IRDAI SLA CLOCK, REBUTTAL & NHCX EXPORT -------------------- */
  let slaSeconds = 102 * 60 + 18; // 01:42:18
  setInterval(() => {
    slaSeconds += 1;
    const hrs = String(Math.floor(slaSeconds / 3600)).padStart(2, "0");
    const mins = String(Math.floor((slaSeconds % 3600) / 60)).padStart(2, "0");
    const secs = String(slaSeconds % 60).padStart(2, "0");
    const el = document.getElementById("slaTimerDisplay");
    if (el) el.textContent = `${hrs}:${mins}:${secs} / 03:00:00`;
  }, 1000);

  document.getElementById("simulateSlaBreachBtn").addEventListener("click", () => {
    slaSeconds = 3 * 3600 + 14 * 60 + 5; // 03:14:05
    document.getElementById("slaTimerDisplay").style.color = "var(--danger)";
    document.getElementById("slaTimerStatus").style.color = "var(--danger)";
    document.getElementById("slaTimerStatus").textContent =
      "⚠ STATUTORY BREACH (>180 MINS) — Insurer Liable for Extra Room/Delay Charges!";
    const box = document.getElementById("slaPenaltyNoticeBox");
    box.hidden = false;
    box.textContent = `STATUTORY ESCALATION NOTICE — IRDAI MASTER CIRCULAR IRDAI/HLT/CIR/PRO/84/5/2024
To: Grievance Redressal Officer / Cashless Authorization Desk
Final pre-scrubbed discharge packet for ${CLAIM_CASES[activeCaseKey].patient} was submitted >3 hours ago (Elapsed: 03h 14m).
Per Clause 11 of IRDAI Master Circular dated 29-May-2024, final discharge authorization cannot exceed 3 hours; any incremental room rent or hospital detention cost accrued hereafter is chargeable directly to the Insurer's Shareholder Funds and will not be billed to the policyholder.`;
  });

  document.getElementById("generateRebuttalBtn").addEventListener("click", () => {
    const preset = document.getElementById("tpaQueryPreset").value;
    const custom = document.getElementById("tpaQueryInput").value.trim();
    const c = CLAIM_CASES[activeCaseKey];
    const replies = {
      icu: `FORMAL CLINICAL & REGULATORY QUERY REBUTTAL\nClaim Ref: ${c.hospital} | Patient: ${c.patient}\n1. Clinical Necessity: Per attached ICU Flow Sheet & Doctor-Attested Addendum, patient presented with SpO2 88% on room air, BP 92/60 mmHg, Fever 102.6°F & leukocytosis (18,900/µL), meeting standard critical-care admission & IV carbapenem escalation criteria.\n2. Regulatory Mandate: Per IRDAI Circular IRDAI/HLT/CIR/PRO/84/5/2024, cashless settlement cannot be withheld once treating-specialist chart attestation is furnished. Request immediate release of ₹19,000 ICU + ₹18,600 antibiotic block.`,
      ped: `FORMAL PED WAITING-PERIOD REBUTTAL\nClaim Ref: ${c.hospital} | Patient: ${c.patient}\n1. Verified Primary Diagnosis Date: Enclosed first diagnostic HbA1c lab report dated Oct 2025 confirms 14-month duration (post-policy inception), superseding the approximate '~2-3 yrs' clerical triage note.\n2. Zero Causal Link: Admission is for acute traumatic fracture / surgical emergency with no etiological nexus to glycemic history. Repudiation under 24-month PED exclusion is legally untenable under IRDAI guidelines.`,
      consumables: `FORMAL IRDAI SCHEDULE-I/II CONSUMABLE REBUTTAL\nClaim Ref: ${c.hospital}\n1. All procedure-essential sterile consumables (nitrile gloves, syringes, cannulas) have been subsumed into the composite OT/ICU procedure package in strict conformity with IRDAI Health Insurance Master Circular Annexure-I List-II.\n2. Separate disallowance of ₹6,400 constitutes double-deduction on an inclusive surgical tariff.`
    };
    document.getElementById("rebuttalOutputBox").textContent = custom
      ? `CUSTOM TPA QUERY REBUTTAL (${c.hospital})\nQuery Addressed: "${custom}"\nChart-Grounded Response: Cross-verified against Discharge Summary & Doctor-Attested Clinical Record (${c.doctorPrompt.chartFact}). Submitted under IRDAI Master Circular 84/5/2024 3-hour discharge settlement mandate.`
      : replies[preset];
  });

  document.getElementById("downloadNhcxJsonBtn").addEventListener("click", () => {
    const c = CLAIM_CASES[activeCaseKey];
    const fhirBundle = {
      resourceType: "Bundle",
      id: `nhcx-claimshield-${activeCaseKey}-${Date.now()}`,
      meta: { profile: ["https://nrces.in/ndhm/fhir/r4/StructureDefinition/ClaimBundle"] },
      type: "collection",
      timestamp: new Date().toISOString(),
      entry: [
        {
          resource: {
            resourceType: "Claim",
            status: "active",
            use: "claim",
            provider: { display: c.hospital },
            patient: { display: c.patient },
            procedure: [{ procedureCodeableConcept: { text: c.procedure } }],
            total: { value: c.totalBilled, currency: "INR" },
            extension: [
              { url: "https://claimshield.health/irdai-readiness-score", valueInteger: doctorSigned ? 95 : 82 },
              { url: "https://claimshield.health/doctor-attested", valueBoolean: doctorSigned },
              { url: "https://claimshield.health/irdai-circular-ref", valueString: "IRDAI/HLT/CIR/PRO/84/5/2024" }
            ]
          }
        }
      ]
    };
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NHCX_FHIR_${activeCaseKey}_claim_bundle.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("exportCleanPacketBtn").addEventListener("click", () => {
    window.print();
  });

  /* -------------------- TAB 5: IN-BROWSER IRDAI ML CLASSIFIER PLAYGROUND -------------------- */
  const ML_LEXICON = {
    STRICT_NON_PAYABLE: {
      label: "STRICT_NON_PAYABLE (IRDAI Annexure-I List-I Exclusion)",
      action: "Remove from cashless bill or collect transparent patient co-pay at desk.",
      color: "var(--danger)",
      bg: "var(--danger-soft)",
      tokens: [
        ["sanitizer", 3.4], ["sterillium", 3.6], ["diaper", 3.5], ["underpad", 3.4], ["tpa", 3.1],
        ["registration", 3.0], ["folder", 3.1], ["file", 2.8], ["documentation", 3.1], ["slipper", 3.4],
        ["tissue", 3.3], ["towel", 3.2], ["toothbrush", 3.4], ["bisleri", 3.5], ["mineral", 3.0],
        ["water", 2.4], ["attendant", 3.2], ["meal", 2.8], ["thermometer", 2.9], ["brace", 2.7],
        ["collar", 2.8], ["binder", 2.8], ["crepe", 2.7], ["laundry", 3.2], ["wifi", 3.4], ["baby", 3.1]
      ]
    },
    SUBSUMED_PACKAGE: {
      label: "SUBSUMED_PACKAGE (IRDAI List-II/III — Bundle into Room/OT)",
      action: "Do NOT bill separately! 1-click subsume into procedure/ICU tariff to prevent TPA cut.",
      color: "var(--tangerine-deep)",
      bg: "var(--tangerine-soft)",
      tokens: [
        ["glove", 3.6], ["glv", 3.5], ["nitrile", 3.4], ["latex", 3.0], ["syringe", 3.6],
        ["dispovan", 3.6], ["needle", 2.9], ["cannula", 3.5], ["venflon", 3.6], ["cotton", 3.3],
        ["gauze", 3.4], ["swab", 3.2], ["micropore", 3.4], ["betadine", 3.1], ["mask", 3.1],
        ["3ply", 3.4], ["n95", 3.3], ["gown", 3.1], ["drape", 3.2], ["blade", 3.0], ["electrode", 3.1],
        ["catheter", 3.0], ["foley", 3.3], ["urobag", 3.3], ["glucometer", 3.2], ["strip", 2.8],
        ["dressing", 2.9], ["monitor", 2.7], ["tubing", 3.0], ["vacutainer", 3.4]
      ]
    },
    PAYABLE_CLINICAL: {
      label: "PAYABLE_CLINICAL (100% Payable Drug / Procedure / Implant / Lab)",
      action: "Payable under cashless! Attach chart justification (for ICU/high-end abx) or batch sticker (for implants).",
      color: "var(--verified)",
      bg: "var(--verified-soft)",
      tokens: [
        ["inj", 3.1], ["meropenem", 3.7], ["tazobactam", 3.7], ["piperacillin", 3.6], ["vial", 3.0],
        ["infusion", 2.9], ["saline", 2.9], ["albumin", 3.5], ["laparoscopic", 3.5], ["cholecystectomy", 3.7],
        ["surgeon", 3.2], ["anesthesia", 3.2], ["theatre", 2.9], ["icu", 3.1], ["ventilator", 3.5],
        ["titanium", 3.6], ["plate", 3.4], ["implant", 3.6], ["stent", 3.6], ["iol", 3.6],
        ["mesh", 3.4], ["suture", 3.1], ["vicryl", 3.3], ["cbc", 3.4], ["creatinine", 3.4],
        ["culture", 3.3], ["hrct", 3.5], ["usg", 3.4], ["xray", 3.2], ["biopsy", 3.4], ["troponin", 3.5]
      ]
    }
  };

  function classifyBillLine(raw) {
    const clean = raw.toLowerCase();
    const rawScores = { STRICT_NON_PAYABLE: 0.15, SUBSUMED_PACKAGE: 0.15, PAYABLE_CLINICAL: 0.2 };
    for (const [cls, cfg] of Object.entries(ML_LEXICON)) {
      for (const [kw, weight] of cfg.tokens) {
        if (clean.includes(kw)) rawScores[cls] += weight;
      }
    }
    const maxS = Math.max(...Object.values(rawScores));
    const exps = {};
    let sumExp = 0;
    for (const [k, v] of Object.entries(rawScores)) {
      exps[k] = Math.exp(v - maxS);
      sumExp += exps[k];
    }
    const probs = {};
    for (const k of Object.keys(rawScores)) probs[k] = exps[k] / sumExp;
    const winner = Object.keys(probs).reduce((a, b) => (probs[a] > probs[b] ? a : b));
    return { winner, probs, meta: ML_LEXICON[winner] };
  }

  function renderMlPrediction() {
    const text = document.getElementById("mlTestInput").value.trim() || "STRL NITRILE EXAM GLOVES PAIR";
    const res = classifyBillLine(text);
    const pct = (res.probs[res.winner] * 100).toFixed(1);
    const card = document.getElementById("mlPredictionCard");
    card.style.background = res.meta.bg;
    card.style.borderColor = res.meta.color;
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.35rem;">
        <strong style="color:${res.meta.color}; font-size:0.88rem;">${res.meta.label}</strong>
        <span class="tangerine-capsule" style="background:#FFF; font-size:0.74rem; padding:0.15rem 0.6rem;">${pct}% Confidence</span>
      </div>
      <div style="font-size:0.8rem; color:var(--ink); margin-bottom:0.65rem;"><strong>Recommended Desk Action:</strong> ${res.meta.action}</div>
      <div style="display:grid; gap:0.3rem; font-size:0.73rem; font-family:monospace;">
        <div>PAYABLE_CLINICAL : ${(res.probs.PAYABLE_CLINICAL * 100).toFixed(1)}%</div>
        <div>SUBSUMED_PACKAGE : ${(res.probs.SUBSUMED_PACKAGE * 100).toFixed(1)}%</div>
        <div>STRICT_NON_PAYABLE: ${(res.probs.STRICT_NON_PAYABLE * 100).toFixed(1)}%</div>
      </div>
    `;
  }

  document.getElementById("runMlClassifyBtn").addEventListener("click", renderMlPrediction);
  document.getElementById("mlTestInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") renderMlPrediction();
  });
  document.querySelectorAll(".ml-sample-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("mlTestInput").value = chip.dataset.sample;
      renderMlPrediction();
    });
  });

  /* -------------------- INITIALIZE EVERYTHING -------------------- */
  buildShowcaseDom();
  loadCase("sunrise");
  updateRoomSimulator();
  renderMlPrediction();
  requestAnimationFrame(onScrollFrame);
})();
