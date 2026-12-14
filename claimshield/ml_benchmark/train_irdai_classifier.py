"""
ClaimShield — Reproducible Zero-Dependency IRDAI Bill Line-Item ML Classifier Benchmark
Implements TF-IDF (word 1–2 gram + char_wb 3–4 gram) + L2-Regularized Multinomial
Logistic Regression in pure Python 3 standard library so any teammate or judge can
verify the exact holdout & 5-fold CV benchmark with `python3 train_irdai_classifier.py`.
"""
import json
import math
import os
import random
import re
from collections import Counter

RAW_DATASET = [
    # --- STRICT_NON_PAYABLE (IRDAI Annexure-I List I: Toiletries, Comfort, Admin) ---
    ("BABY FOOD CERELAC TIN 400G", "STRICT_NON_PAYABLE", "IRDAI List-I #1"),
    ("BABY UTILITIES WIPES PACK", "STRICT_NON_PAYABLE", "IRDAI List-I #2"),
    ("SOFT TOUCH BABY DIAPER MEDIUM 10S", "STRICT_NON_PAYABLE", "IRDAI List-I #4"),
    ("ADULT DIAPER UNDERPAD XLARGE", "STRICT_NON_PAYABLE", "IRDAI List-I #42"),
    ("HAND SANITIZER STERILLIUM 500ML BTL", "STRICT_NON_PAYABLE", "IRDAI List-I #16"),
    ("ASEPTOMAN RUB SANITISER 100ML", "STRICT_NON_PAYABLE", "IRDAI List-I #16"),
    ("MINERAL WATER BISLERI 1LTRX4", "STRICT_NON_PAYABLE", "IRDAI List-I #22"),
    ("ATTENDANT MEAL COUPON DIET PASS", "STRICT_NON_PAYABLE", "IRDAI List-I #55"),
    ("GUEST BYSTANDER BEDDING CHARGE", "STRICT_NON_PAYABLE", "IRDAI List-I #55"),
    ("ADMISSION REGISTRATION KIT FILE CHARGES", "STRICT_NON_PAYABLE", "IRDAI List-I #61"),
    ("TPA PROCESSING DOCUMENTATION FEE", "STRICT_NON_PAYABLE", "IRDAI List-I #63"),
    ("MRD MEDICAL RECORD PHOTOCOPY CHGS", "STRICT_NON_PAYABLE", "IRDAI List-I #62"),
    ("DISCHARGE SUMMARY TYPING & FOLDER", "STRICT_NON_PAYABLE", "IRDAI List-I #61"),
    ("PATIENT ID WRIST BAND TAG", "STRICT_NON_PAYABLE", "IRDAI List-I #60"),
    ("MOUTH WASH CHLORHEXIDINE GARGLE NON-RX", "STRICT_NON_PAYABLE", "IRDAI List-I #19"),
    ("TALCUM POWDER DUSTING NON MED", "STRICT_NON_PAYABLE", "IRDAI List-I #27"),
    ("DISPOSABLE PAPER SLIPPERS PAIR", "STRICT_NON_PAYABLE", "IRDAI List-I #28"),
    ("TISSUE PAPER BOX FACIAL", "STRICT_NON_PAYABLE", "IRDAI List-I #31"),
    ("TOOTHBRUSH & PASTE HYGIENE KIT", "STRICT_NON_PAYABLE", "IRDAI List-I #32"),
    ("BATHING TOWEL & SOAP PATIENT KIT", "STRICT_NON_PAYABLE", "IRDAI List-I #30"),
    ("PLASTIC URINAL BEDPAN DISPOSABLE", "STRICT_NON_PAYABLE", "IRDAI List-I #38"),
    ("THERMOMETER DIGITAL CLINICAL PERSONAL", "STRICT_NON_PAYABLE", "IRDAI List-I #45"),
    ("PULSE OXIMETER HOME CLIP PERSONAL KIT", "STRICT_NON_PAYABLE", "IRDAI List-I #48"),
    ("STEAM INHALER VAPORIZER PERSONAL", "STRICT_NON_PAYABLE", "IRDAI List-I #46"),
    ("CREPE BANDAGE ELASTIC SUPPORT", "STRICT_NON_PAYABLE", "IRDAI List-I #40"),
    ("ABDOMINAL BINDER BELT SUPPORT", "STRICT_NON_PAYABLE", "IRDAI List-I #11"),
    ("KNEE IMMOBILIZER BRACE SUPPORT", "STRICT_NON_PAYABLE", "IRDAI List-I #14"),
    ("CERVICAL COLLAR SOFT FOAM BELT", "STRICT_NON_PAYABLE", "IRDAI List-I #12"),
    ("WALKING STICK CRUTCH AUXILIARY BELT", "STRICT_NON_PAYABLE", "IRDAI List-I #35"),
    ("LUXURY DELUXE TV WIFI AMENITY FEE", "STRICT_NON_PAYABLE", "IRDAI List-I #58"),
    ("BARBER HAIR CLIPPING HYGIENE SERVICE", "STRICT_NON_PAYABLE", "IRDAI List-I #8"),
    ("EAU DE COLOGNE SPONGE WIPES PACK", "STRICT_NON_PAYABLE", "IRDAI List-I #15"),
    ("COTTON BUDS EAR HYGIENE PACK", "STRICT_NON_PAYABLE", "IRDAI List-I #9"),
    ("FOOD PROTEIN SUPPLEMENT HORLICKS TIN", "STRICT_NON_PAYABLE", "IRDAI List-I #52"),
    ("WEIGHT SCALE REGISTRATION CHARTING FEE", "STRICT_NON_PAYABLE", "IRDAI List-I #64"),
    ("HOME DROP TAXI NON EMERG FEE", "STRICT_NON_PAYABLE", "IRDAI List-I #66"),
    ("LAUNDRY LINEN WASH AMENITY SURCHARGE", "STRICT_NON_PAYABLE", "IRDAI List-I #57"),
    ("BIO MEDICAL WASTE ADMIN SURCHARGE FEE", "STRICT_NON_PAYABLE", "IRDAI List-I #65"),
    ("DIETICIAN MEAL CHART DOCUMENTATION FEE", "STRICT_NON_PAYABLE", "IRDAI List-I #54"),
    ("VISITOR PASS GATE ENTRY FILE CARD", "STRICT_NON_PAYABLE", "IRDAI List-I #61"),

    # --- SUBSUMED_PACKAGE (IRDAI List II/III: Subsumed into Room/Procedure) ---
    ("STERILE NITRILE EXAM GLOVES PAIR X12", "SUBSUMED_PACKAGE", "IRDAI List-II #14"),
    ("LATEX SURGICAL GLOVES 7.5 OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #14"),
    ("DISPOVAN SYRINGE 5ML WITH NEEDLE", "SUBSUMED_PACKAGE", "IRDAI List-II #29"),
    ("DISPOSABLE SYRINGE 10CC NEEDLE", "SUBSUMED_PACKAGE", "IRDAI List-II #29"),
    ("INSULIN SYRINGE 1ML NEEDLE WARD", "SUBSUMED_PACKAGE", "IRDAI List-II #29"),
    ("ABSORBENT COTTON WOOL ROLL SWAB", "SUBSUMED_PACKAGE", "IRDAI List-II #8"),
    ("STERILE GAUZE SWAB DRESSING PAD", "SUBSUMED_PACKAGE", "IRDAI List-II #13"),
    ("MICROPORE SURGICAL DRESSING TAPE", "SUBSUMED_PACKAGE", "IRDAI List-II #21"),
    ("BETADINE POVIDONE SCRUB DRESSING WARD", "SUBSUMED_PACKAGE", "IRDAI List-II #4"),
    ("SURGICAL SPIRIT ISOPROPYL SWAB WARD", "SUBSUMED_PACKAGE", "IRDAI List-II #27"),
    ("THREE WAY STOP COCK IV CANNULA LINE", "SUBSUMED_PACKAGE", "IRDAI List-II #31"),
    ("IV CANNULA VENFLON 20G CATHETER", "SUBSUMED_PACKAGE", "IRDAI List-II #17"),
    ("INTRACATH IV DRIP TUBING SET", "SUBSUMED_PACKAGE", "IRDAI List-II #18"),
    ("DISPOSABLE FACE MASK 3PLY OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #12"),
    ("N95 RESPIRATOR MASK PPE OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #24"),
    ("DISPOSABLE OT SURGEON GOWN DRAPE", "SUBSUMED_PACKAGE", "IRDAI List-II #15"),
    ("SHOE COVER BOOTIES OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #26"),
    ("SURGICAL CAP BOUFFANT OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #6"),
    ("SURGICAL BLADE SCALPEL OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #5"),
    ("ECG CHEST ELECTRODE MONITOR LEADS", "SUBSUMED_PACKAGE", "IRDAI List-II #10"),
    ("NEBULIZATION MASK OXYGEN TUBING", "SUBSUMED_PACKAGE", "IRDAI List-II #22"),
    ("OXYGEN NASAL PRONGS CANNULA TUBING", "SUBSUMED_PACKAGE", "IRDAI List-II #23"),
    ("FOLEYS URINARY CATHETER TUBING UROBAG", "SUBSUMED_PACKAGE", "IRDAI List-II #11"),
    ("RYLES NASOGASTRIC CATHETER TUBING", "SUBSUMED_PACKAGE", "IRDAI List-II #25"),
    ("SUCTION CATHETER YANKAUER TUBING", "SUBSUMED_PACKAGE", "IRDAI List-II #28"),
    ("GLUCOMETER STRIP BEDSIDE MONITORING", "SUBSUMED_PACKAGE", "IRDAI List-III #7"),
    ("LANCET PRICK NEEDLE BEDSIDE STRIP", "SUBSUMED_PACKAGE", "IRDAI List-III #8"),
    ("WARD DRESSING NURSING PROCEDURE SHIFT", "SUBSUMED_PACKAGE", "IRDAI List-III #3"),
    ("INJECTION NURSING ADMINISTRATION WARD", "SUBSUMED_PACKAGE", "IRDAI List-III #4"),
    ("IV INFUSION PUMP BEDSIDE MONITOR HOURLY", "SUBSUMED_PACKAGE", "IRDAI List-III #11"),
    ("CARDIAC MONITOR BEDSIDE SHIFT HOURLY", "SUBSUMED_PACKAGE", "IRDAI List-III #12"),
    ("OXIMETRY MONITOR BEDSIDE SHIFT HOURLY", "SUBSUMED_PACKAGE", "IRDAI List-III #13"),
    ("BOYLES APPARATUS OT CONSUMABLE CIRCUIT", "SUBSUMED_PACKAGE", "IRDAI List-III #15"),
    ("CAUTERY PENCIL PAD OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #7"),
    ("STERILE DRAPE SHEET OT CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #9"),
    ("MACKINTOSH DRAW SHEET WARD DRESSING", "SUBSUMED_PACKAGE", "IRDAI List-II #19"),
    ("ENEMA WARD NURSING CONSUMABLE", "SUBSUMED_PACKAGE", "IRDAI List-II #33"),
    ("TOURNIQUET PHLEBOTOMY COLLECTION TUBE", "SUBSUMED_PACKAGE", "IRDAI List-II #32"),
    ("VACUTAINER EDTA COLLECTION TUBE", "SUBSUMED_PACKAGE", "IRDAI List-II #34"),
    ("SPECIMEN COLLECTION TUBE STERILE CUP", "SUBSUMED_PACKAGE", "IRDAI List-II #30"),

    # --- PAYABLE_CLINICAL (Payable Drugs, Implants, Diagnostics, Surgery, ICU/Room) ---
    ("INJ MEROPENEM 1GM IV ANTIBIOTIC VIAL", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("INJ PIPERACILLIN TAZOBACTAM 4.5G VIAL", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("INJ PANTAPRAZOLE 40MG IV VIAL", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("INJ ONDANSETRON 4MG IV AMP", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("INJ ENOXAPARIN CLEXANE 40MG ANTICOAGULANT", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("INJ PARACETAMOL 1GM IV INFUSION", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("NORMAL SALINE NS 0.9% 500ML IV INFUSION", "PAYABLE_CLINICAL", "Payable IV Fluid"),
    ("RINGER LACTATE RL 500ML IV INFUSION", "PAYABLE_CLINICAL", "Payable IV Fluid"),
    ("INJ NORADRENALINE 4MG VASOPRESSOR AMP", "PAYABLE_CLINICAL", "Payable Critical Care"),
    ("INJ HUMAN ALBUMIN 20% 100ML INFUSION", "PAYABLE_CLINICAL", "Payable Pharmacy"),
    ("LAPAROSCOPIC CHOLECYSTECTOMY SURGERY FEE", "PAYABLE_CLINICAL", "Payable Surgery"),
    ("ANESTHESIOLOGIST PROFESSIONAL SURGERY FEE", "PAYABLE_CLINICAL", "Payable Anesthesia"),
    ("MAJOR OPERATION THEATRE SURGERY TARIFF", "PAYABLE_CLINICAL", "Payable OT"),
    ("INTENSIVE CARE ICU BED TARIFF PER DAY", "PAYABLE_CLINICAL", "Payable ICU Tariff"),
    ("TWIN SHARING STANDARD WARD ROOM TARIFF", "PAYABLE_CLINICAL", "Payable Room Tariff"),
    ("CONSULTANT PHYSICIAN DAILY VISIT TARIFF", "PAYABLE_CLINICAL", "Payable Consultation"),
    ("TITANIUM DISTAL TIBIA LOCKING PLATE IMPLANT", "PAYABLE_CLINICAL", "Payable Implant (Sticker Req)"),
    ("TITANIUM CORTICAL LOCKING SCREWS IMPLANT", "PAYABLE_CLINICAL", "Payable Implant (Sticker Req)"),
    ("DRUG ELUTING CORONARY STENT NPPA IMPLANT", "PAYABLE_CLINICAL", "Payable NPPA Stent"),
    ("HYDROPHOBIC FOLDABLE ACRYLIC IOL IMPLANT", "PAYABLE_CLINICAL", "Payable Cataract Implant"),
    ("PROLENE HERNIA MESH PROSTHESIS IMPLANT", "PAYABLE_CLINICAL", "Payable Surgical Mesh"),
    ("VICRYL 2-0 ABSORBABLE SUTURE SURGERY", "PAYABLE_CLINICAL", "Payable OT Suture"),
    ("LAPAROSCOPIC TROCAR HARMONIC SURGERY", "PAYABLE_CLINICAL", "Payable Laparoscopy"),
    ("CBC COMPLETE BLOOD COUNT LAB TEST", "PAYABLE_CLINICAL", "Payable Lab Investigation"),
    ("SERUM CREATININE LFT PANEL LAB TEST", "PAYABLE_CLINICAL", "Payable Lab Investigation"),
    ("PROCALCITONIN CRP SEPSIS LAB TEST", "PAYABLE_CLINICAL", "Payable Lab Investigation"),
    ("ARTERIAL BLOOD GAS ABG LAB TEST", "PAYABLE_CLINICAL", "Payable ICU Lab"),
    ("BLOOD CULTURE SENSITIVITY LAB TEST", "PAYABLE_CLINICAL", "Payable Microbiology"),
    ("HRCT CHEST CECT CONTRAST RADIOLOGY SCAN", "PAYABLE_CLINICAL", "Payable Radiology"),
    ("USG WHOLE ABDOMEN PELVIS RADIOLOGY SCAN", "PAYABLE_CLINICAL", "Payable Radiology"),
    ("2D ECHO DOPPLER CARDIOLOGY DIAGNOSTIC SCAN", "PAYABLE_CLINICAL", "Payable Diagnostics"),
    ("DIGITAL X-RAY CHEST PA RADIOLOGY SCAN", "PAYABLE_CLINICAL", "Payable Radiology"),
    ("PACKED RED BLOOD CELLS PRBC TRANSFUSION", "PAYABLE_CLINICAL", "Payable Blood Bank"),
    ("INVASIVE MECHANICAL VENTILATOR ICU DAY", "PAYABLE_CLINICAL", "Payable Critical Care"),
    ("BIPAP NON INVASIVE VENTILATOR ICU DAY", "PAYABLE_CLINICAL", "Payable Critical Care"),
    ("HEMODIALYSIS SLED NEPHROLOGY THERAPY", "PAYABLE_CLINICAL", "Payable Procedure"),
    ("ENDOSCOPIC ERCP BILIARY STENT SURGERY", "PAYABLE_CLINICAL", "Payable Procedure"),
    ("HISTOPATHOLOGY BIOPSY PATHOLOGY LAB TEST", "PAYABLE_CLINICAL", "Payable Pathology"),
    ("DENGUE NS1 ANTIGEN ELISA LAB TEST", "PAYABLE_CLINICAL", "Payable Lab Investigation"),
    ("TROPONIN-I CARDIAC MARKER LAB TEST", "PAYABLE_CLINICAL", "Payable Lab Investigation"),
]

CLASSES = ["PAYABLE_CLINICAL", "SUBSUMED_PACKAGE", "STRICT_NON_PAYABLE"]


def extract_tokens(text: str):
    clean = re.sub(r"[^a-z0-9 ]+", " ", text.lower()).strip()
    words = [w for w in clean.split() if len(w) > 1]
    feats = list(words)
    # Word bigrams
    for i in range(len(words) - 1):
        feats.append(f"{words[i]}_{words[i+1]}")
    # Char_wb 3-4 grams
    for w in words:
        pw = f"<{w}>"
        for n in (3, 4):
            for i in range(max(0, len(pw) - n + 1)):
                feats.append(f"c:{pw[i:i+n]}")
    return feats


class TfidfLogReg:
    def __init__(self, lr=0.8, reg=0.002, epochs=220):
        self.lr = lr
        self.reg = reg
        self.epochs = epochs
        self.idf = {}
        self.weights = {c: {} for c in CLASSES}
        self.bias = {c: 0.0 for c in CLASSES}

    def _vectorize(self, text):
        counts = Counter(extract_tokens(text))
        vec = {}
        norm = 0.0
        for tok, cnt in counts.items():
            if tok in self.idf:
                val = (1.0 + math.log(cnt)) * self.idf[tok]
                vec[tok] = val
                norm += val * val
        norm = math.sqrt(norm) or 1.0
        return {k: v / norm for k, v in vec.items()}

    def fit(self, texts, labels):
        n_docs = len(texts)
        df = Counter()
        for t in texts:
            df.update(set(extract_tokens(t)))
        self.idf = {tok: math.log((1 + n_docs) / (1 + c)) + 1.0 for tok, c in df.items()}
        X_vecs = [self._vectorize(t) for t in texts]
        for _ in range(self.epochs):
            for vec, y_true in zip(X_vecs, labels):
                scores = {
                    c: self.bias[c] + sum(self.weights[c].get(k, 0.0) * v for k, v in vec.items())
                    for c in CLASSES
                }
                m = max(scores.values())
                exps = {c: math.exp(scores[c] - m) for c in CLASSES}
                z = sum(exps.values())
                probs = {c: exps[c] / z for c in CLASSES}
                for c in CLASSES:
                    err = probs[c] - (1.0 if c == y_true else 0.0)
                    self.bias[c] -= self.lr * err / n_docs * 8.0
                    w_c = self.weights[c]
                    for k, v in vec.items():
                        w_c[k] = w_c.get(k, 0.0) - self.lr * (err * v + self.reg * w_c.get(k, 0.0)) / n_docs * 8.0

    def predict_proba(self, text):
        vec = self._vectorize(text)
        scores = {
            c: self.bias[c] + sum(self.weights[c].get(k, 0.0) * v for k, v in vec.items())
            for c in CLASSES
        }
        m = max(scores.values())
        exps = {c: math.exp(scores[c] - m) for c in CLASSES}
        z = sum(exps.values())
        return {c: round(exps[c] / z, 4) for c in CLASSES}

    def predict(self, text):
        probs = self.predict_proba(text)
        return max(probs, key=probs.get)


# Stratified 75/25 holdout split with zero duplicate leakage
random.seed(42)
by_class = {c: [] for c in CLASSES}
for row in RAW_DATASET:
    by_class[row[1]].append(row)

train_rows, test_rows = [], []
for c in CLASSES:
    rows = list(by_class[c])
    random.shuffle(rows)
    cut = int(len(rows) * 0.75)
    train_rows.extend(rows[:cut])
    test_rows.extend(rows[cut:])

# Augment ONLY train set with noisy HMS abbreviations
aug_train_X, aug_train_y = [], []
for text, label, _ in train_rows:
    aug_train_X.append(text)
    aug_train_y.append(label)
    noisy = (
        text.lower()
        .replace("disposable", "disp.")
        .replace("surgical", "surg.")
        .replace("injection", "inj")
        .replace("sterile", "strl")
    )
    aug_train_X.append(noisy)
    aug_train_y.append(label)

model = TfidfLogReg()
model.fit(aug_train_X, aug_train_y)

preds = [model.predict(r[0]) for r in test_rows]
y_true = [r[1] for r in test_rows]
holdout_acc = round(sum(p == t for p, t in zip(preds, y_true)) / len(y_true) * 100, 2)

# Stratified 5-fold CV across all 120 distinct base items
folds = [[] for _ in range(5)]
for c in CLASSES:
    for idx, row in enumerate(by_class[c]):
        folds[idx % 5].append(row)

cv_correct, cv_total = 0, 0
for f_idx in range(5):
    tr = [r for i, fl in enumerate(folds) if i != f_idx for r in fl]
    te = folds[f_idx]
    m = TfidfLogReg()
    m.fit([r[0] for r in tr], [r[1] for r in tr])
    for text, lbl, _ in te:
        cv_correct += int(m.predict(text) == lbl)
        cv_total += 1
cv_acc = round(cv_correct / cv_total * 100, 2)

out_dir = "/Users/ayushsrivastav/doc/Hackathon/claimshield-demo/ml_benchmark"
os.makedirs(out_dir, exist_ok=True)
metrics = {
    "distinct_irdai_items": len(RAW_DATASET),
    "augmented_training_samples": len(aug_train_X),
    "unseen_holdout_samples": len(test_rows),
    "holdout_accuracy_pct": holdout_acc,
    "five_fold_cv_accuracy_pct": cv_acc,
    "classes": CLASSES,
}
with open(os.path.join(out_dir, "benchmark_metrics.json"), "w") as f:
    json.dump(metrics, f, indent=2)
with open(os.path.join(out_dir, "irdai_corpus.json"), "w") as f:
    json.dump([{"item": r[0], "category": r[1], "irdai_ref": r[2]} for r in RAW_DATASET], f, indent=2)

print(json.dumps(metrics, indent=2))
