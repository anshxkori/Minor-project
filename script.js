/* ─────────────────────────────────────────────────────────────
   GLOBAL STATE
───────────────────────────────────────────────────────────── */
let userData = {
  name: "User",
  age: "—",
  gender: "—",
  lastMsg: "None",
  caregiverPhone: "",
  sessionLog: [],
  prefs: { diet: "", fitness: "", lang: "en" },
};

let triageState = { active: false, topic: null, step: 0, answers: {} };
let voiceRecognition = null;
let isListening = false;
let ttsEnabled = true;
let sessionStartTime = new Date();
let currentLang = "en";
let lastExplainData = null; // store latest SHAP-style data for PDF

/* ─────────────────────────────────────────────────────────────
   FEATURE 6: MULTI-LANGUAGE STRINGS
───────────────────────────────────────────────────────────── */
const I18N = {
  en: {
    welcome: (name, gender, age) =>
      `Systems online. Welcome, <b>${name}</b>. I am RIVION, your AI health specialist${age !== "—" ? ` — calibrated for a <b>${gender}, age ${age}</b>` : ""}.<br><br>Describe your symptoms and I'll guide you through a structured health assessment. Tap 🎤 to speak.`,
    triage_intro: (label, total) =>
      `<b>TRIAGE PROTOCOL: ${label.toUpperCase()}</b><br><br>I'll ask ${total} targeted questions to assess your condition accurately.`,
    q_label: (n, total) => `<b>Question ${n} of ${total}:</b>`,
    report_label: "CONSULTATION REPORT",
    assessed: "Assessed Condition",
    clinical: "Clinical Recommendations",
    based_on: (gender, age) =>
      `Based on your responses for ${gender !== "—" ? gender + ", " : ""}age ${age}.`,
    other_or_report:
      "Do you have <b>other symptoms</b> to discuss, or would you like me to <b>generate your health report</b>?",
    other_sym_prompt:
      "Please <b>describe your next symptom</b> and I'll begin a fresh assessment.",
    fine_msg:
      "Glad to hear that! 🩺 Rest well, stay hydrated, and follow the recommendations. Stay healthy!",
    caregiver_sent: (phone) =>
      `📲 <b>Caregiver Alert Sent</b> to ${phone}. They have been notified.`,
    ambulance_msg:
      "🚑 <b>Ambulance Requested.</b> RIVION is triggering emergency protocol. Please stay calm.",
    high_risk_msg:
      "Your symptoms suggest a potentially serious condition. Do you want Rivion to help contact emergency services or notify your caregiver?",
    dismiss_msg:
      "Understood. Please monitor your symptoms closely. If they worsen, use the <b>SOS button</b> or call <b>112</b>.",
    hosp_loading: "🔍 Searching for nearby hospitals...",
    hosp_none: "No hospitals found. Try a different city name.",
    general_note:
      "I've noted your concern. Let me do a brief structured assessment.",
    explain_title: "WHY THIS RISK LEVEL?",
    personalized_tip: "💡 Personalized tip",
  },
  hi: {
    welcome: (name, gender, age) =>
      `सिस्टम ऑनलाइन है। स्वागत है, <b>${name}</b>। मैं RIVION हूँ, आपका AI स्वास्थ्य विशेषज्ञ${age !== "—" ? ` — <b>${gender}, आयु ${age}</b> के लिए कैलिब्रेट किया गया` : ""}.<br><br>अपने लक्षण बताएं और मैं आपका मूल्यांकन करूँगा। 🎤 टैप करके बोलें।`,
    triage_intro: (label, total) =>
      `<b>ट्राइएज प्रोटोकॉल: ${label.toUpperCase()}</b><br><br>मैं आपकी स्थिति का सटीक आकलन करने के लिए ${total} प्रश्न पूछूँगा।`,
    q_label: (n, total) => `<b>प्रश्न ${n} / ${total}:</b>`,
    report_label: "परामर्श रिपोर्ट",
    assessed: "अनुमानित स्थिति",
    clinical: "चिकित्सीय सुझाव",
    based_on: (gender, age) =>
      `${gender !== "—" ? gender + ", " : ""}आयु ${age} के आधार पर।`,
    other_or_report:
      "क्या आपके <b>अन्य लक्षण</b> हैं, या मैं आपकी <b>स्वास्थ्य रिपोर्ट</b> बनाऊँ?",
    other_sym_prompt:
      "कृपया अपना <b>अगला लक्षण बताएं</b> और मैं नया आकलन शुरू करूँगा।",
    fine_msg:
      "बहुत अच्छा! 🩺 आराम करें, पर्याप्त पानी पिएं और सुझावों का पालन करें।",
    caregiver_sent: (phone) =>
      `📲 <b>देखभालकर्ता को अलर्ट भेजा गया</b> ${phone} पर।`,
    ambulance_msg: "🚑 <b>एम्बुलेंस अनुरोध किया गया।</b> शांत रहें और न हिलें।",
    high_risk_msg:
      "आपके लक्षण गंभीर हो सकते हैं। क्या आप आपातकालीन सेवाओं से संपर्क करना चाहते हैं?",
    dismiss_msg:
      "ठीक है। लक्षणों पर नज़र रखें। अगर स्थिति बिगड़े तो <b>SOS</b> दबाएं या <b>112</b> डायल करें।",
    hosp_loading: "🔍 नज़दीकी अस्पताल खोज रहे हैं...",
    hosp_none: "कोई अस्पताल नहीं मिला। दूसरा शहर आज़माएं।",
    general_note:
      "आपकी चिंता नोट कर ली गई है। एक संक्षिप्त मूल्यांकन शुरू करते हैं।",
    explain_title: "यह जोखिम स्तर क्यों?",
    personalized_tip: "💡 व्यक्तिगत सुझाव",
  },
  hinglish: {
    welcome: (name, gender, age) =>
      `Systems online. Welcome, <b>${name}</b>! Main RIVION hoon, aapka AI health specialist${age !== "—" ? ` — <b>${gender}, age ${age}</b> ke liye calibrated` : ""}.<br><br>Apne symptoms batao aur main aapka assessment karunga. 🎤 tap karke bolo.`,
    triage_intro: (label, total) =>
      `<b>Triage Protocol: ${label}</b><br><br>Main ${total} targeted questions poochunga aapki condition accurately assess karne ke liye.`,
    q_label: (n, total) => `<b>Question ${n} of ${total}:</b>`,
    report_label: "Consultation Report",
    assessed: "Assessed Condition",
    clinical: "Clinical Recommendations",
    based_on: (gender, age) =>
      `Aapke responses ke basis par, ${gender !== "—" ? gender + ", " : ""}age ${age}.`,
    other_or_report:
      "Kya aapke <b>aur symptoms</b> hain, ya main aapki <b>health report generate</b> karun?",
    other_sym_prompt:
      "Theek hai! <b>Agla symptom batao</b> aur main fresh assessment shuru karunga.",
    fine_msg:
      "Bahut achha! 🩺 Rest karo, paani piyo, aur recommendations follow karo. Stay healthy!",
    caregiver_sent: (phone) =>
      `📲 <b>Caregiver ko alert bhej diya gaya</b> ${phone} par.`,
    ambulance_msg:
      "🚑 <b>Ambulance request kar di gayi hai.</b> Shant raho aur mat hilo.",
    high_risk_msg:
      "Aapke symptoms serious lag rahe hain. Kya aap emergency services contact karna chahte hain?",
    dismiss_msg:
      "Theek hai. Symptoms monitor karte raho. Agar bura lage toh <b>SOS</b> dabao ya <b>112</b> dial karo.",
    hosp_loading: "🔍 Nearby hospitals dhundh rahe hain...",
    hosp_none: "Koi hospital nahi mila. Dusra city naam try karo.",
    general_note:
      "Aapki baat note kar li. Ek chhoti assessment shuru karte hain.",
    explain_title: "Yeh risk level kyun?",
    personalized_tip: "💡 Personalized tip",
  },
};

function t(key, ...args) {
  const lang = I18N[currentLang] || I18N.en;
  const val = lang[key] || I18N.en[key];
  if (typeof val === "function") return val(...args);
  return val || key;
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 9: DATASET AUGMENTATION — SMOTE-style risk scorer
   Simulates weighted feature scoring to refine risk levels
   beyond simple keyword matching. Each symptom combo is scored
   with weighted features then normalised 0-100.
───────────────────────────────────────────────────────────── */
const SMOTE_WEIGHTS = {
  // cardiac
  squeezing: 35,
  spreading: 25,
  sweating: 20,
  nausea_cardiac: 15,
  shortness: 20,
  // respiratory
  severe_breath: 30,
  cyanosis: 40,
  asthma_attack: 25,
  // fever
  very_high_temp: 30,
  long_duration: 20,
  stiff_neck: 40,
  rash: 25,
  // headache
  worst_headache: 45,
  thunderclap: 45,
  vision_aura: 20,
  // stomach
  lower_right: 40,
  blood_stool: 45,
  obstruction: 35,
  // general modifiers
  age_elderly: 15,
  age_child: 10,
  female_cardiac: 5,
  sedentary_fitness: 8,
  worsening: 10,
};

function computeSMOTEScore(topic, answers, userAge, userGender, userFitness) {
  let score = 0;
  const age = parseInt(userAge) || 30;
  const a = Object.values(answers).join(" ").toLowerCase();

  // Age modifiers
  if (age >= 60) score += SMOTE_WEIGHTS.age_elderly;
  if (age <= 12) score += SMOTE_WEIGHTS.age_child;
  if (userGender === "Female" && topic === "chest_pain")
    score += SMOTE_WEIGHTS.female_cardiac;
  if (userFitness === "low") score += SMOTE_WEIGHTS.sedentary_fitness;
  if (a.includes("worse")) score += SMOTE_WEIGHTS.worsening;

  if (topic === "chest_pain") {
    if (a.includes("pressure") || a.includes("squeezing"))
      score += SMOTE_WEIGHTS.squeezing;
    if (a.includes("spreads")) score += SMOTE_WEIGHTS.spreading;
    if (a.includes("sweating") || a.includes("sweat"))
      score += SMOTE_WEIGHTS.sweating;
    if (a.includes("nausea")) score += SMOTE_WEIGHTS.nausea_cardiac;
    if (a.includes("breath")) score += SMOTE_WEIGHTS.shortness;
  } else if (topic === "breathing") {
    if (a.includes("severe") || a.includes("sudden"))
      score += SMOTE_WEIGHTS.severe_breath;
    if (a.includes("blue") || a.includes("bluish"))
      score += SMOTE_WEIGHTS.cyanosis;
    if (a.includes("asthma")) score += SMOTE_WEIGHTS.asthma_attack;
  } else if (topic === "fever") {
    if (a.includes("103") || a.includes("above"))
      score += SMOTE_WEIGHTS.very_high_temp;
    if (a.includes("more than 3")) score += SMOTE_WEIGHTS.long_duration;
    if (a.includes("stiff neck")) score += SMOTE_WEIGHTS.stiff_neck;
    if (a.includes("rash")) score += SMOTE_WEIGHTS.rash;
  } else if (topic === "headache") {
    if (a.includes("worst") || a.includes("severe"))
      score += SMOTE_WEIGHTS.worst_headache;
    if (a.includes("sudden") || a.includes("thunder"))
      score += SMOTE_WEIGHTS.thunderclap;
    if (a.includes("vision") || a.includes("aura"))
      score += SMOTE_WEIGHTS.vision_aura;
  } else if (topic === "stomach") {
    if (a.includes("lower right")) score += SMOTE_WEIGHTS.lower_right;
    if (a.includes("blood") || a.includes("black"))
      score += SMOTE_WEIGHTS.blood_stool;
    if (a.includes("unable to pass")) score += SMOTE_WEIGHTS.obstruction;
  }

  // Normalise to 0-100
  return Math.min(100, score);
}

/* Override risk level with SMOTE score */
function smoteOverrideRisk(baseRisk, score) {
  if (score >= 65) return "high";
  if (score >= 35) return "medium";
  return "low";
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 7: MODEL EXPLAINABILITY
   Returns top contributing symptom factors with % weights
───────────────────────────────────────────────────────────── */
function buildExplainData(topic, answers, score) {
  const a = Object.values(answers).join(" ").toLowerCase();
  const factors = [];

  const push = (label, weight, color) => {
    if (weight > 0) factors.push({ label, weight, color });
  };

  const age = parseInt(userData.age) || 30;
  if (age >= 60) push("Age (60+)", SMOTE_WEIGHTS.age_elderly, "#7c3aed");
  if (userData.prefs.fitness === "low")
    push("Sedentary lifestyle", SMOTE_WEIGHTS.sedentary_fitness, "#6d28d9");
  if (a.includes("worse"))
    push("Worsening symptoms", SMOTE_WEIGHTS.worsening, "#ea580c");

  if (topic === "chest_pain") {
    if (a.includes("pressure") || a.includes("squeezing"))
      push("Squeezing/Pressure pain", SMOTE_WEIGHTS.squeezing, "#dc2626");
    if (a.includes("spreads"))
      push("Pain radiation to arm/jaw", SMOTE_WEIGHTS.spreading, "#dc2626");
    if (a.includes("sweating") || a.includes("sweat"))
      push("Diaphoresis (sweating)", SMOTE_WEIGHTS.sweating, "#b45309");
    if (a.includes("nausea"))
      push("Nausea", SMOTE_WEIGHTS.nausea_cardiac, "#b45309");
    if (a.includes("breath"))
      push("Shortness of breath", SMOTE_WEIGHTS.shortness, "#b45309");
  } else if (topic === "breathing") {
    if (a.includes("severe") || a.includes("sudden"))
      push("Severe/sudden onset", SMOTE_WEIGHTS.severe_breath, "#dc2626");
    if (a.includes("blue") || a.includes("bluish"))
      push("Cyanosis (blue tinge)", SMOTE_WEIGHTS.cyanosis, "#dc2626");
    if (a.includes("asthma"))
      push("Known asthma/COPD", SMOTE_WEIGHTS.asthma_attack, "#b45309");
  } else if (topic === "fever") {
    if (a.includes("103") || a.includes("above"))
      push("High fever >103°F", SMOTE_WEIGHTS.very_high_temp, "#dc2626");
    if (a.includes("more than 3"))
      push("Duration >3 days", SMOTE_WEIGHTS.long_duration, "#b45309");
    if (a.includes("stiff neck"))
      push("Stiff neck", SMOTE_WEIGHTS.stiff_neck, "#dc2626");
    if (a.includes("rash")) push("Skin rash", SMOTE_WEIGHTS.rash, "#b45309");
  } else if (topic === "headache") {
    if (a.includes("worst") || a.includes("severe"))
      push("Severe intensity", SMOTE_WEIGHTS.worst_headache, "#dc2626");
    if (a.includes("sudden") || a.includes("thunder"))
      push("Thunderclap onset", SMOTE_WEIGHTS.thunderclap, "#dc2626");
    if (a.includes("vision") || a.includes("aura"))
      push("Visual aura/changes", SMOTE_WEIGHTS.vision_aura, "#b45309");
  } else if (topic === "stomach") {
    if (a.includes("lower right"))
      push("Lower-right pain (appendix)", SMOTE_WEIGHTS.lower_right, "#dc2626");
    if (a.includes("blood") || a.includes("black"))
      push("Blood/dark stools", SMOTE_WEIGHTS.blood_stool, "#dc2626");
    if (a.includes("unable to pass"))
      push("Bowel obstruction signs", SMOTE_WEIGHTS.obstruction, "#dc2626");
  }

  if (factors.length === 0) push("Reported symptoms", score || 10, "#6d28d9");

  // Sort by weight desc, keep top 4
  factors.sort((a, b) => b.weight - a.weight);
  return factors.slice(0, 4);
}

function renderExplainBlock(factors, totalScore) {
  if (!factors || factors.length === 0) return "";
  const maxW = Math.max(...factors.map((f) => f.weight), 1);
  const rows = factors
    .map((f) => {
      const pct = Math.round((f.weight / maxW) * 100);
      return `<div class="explain-row">
            <span class="explain-label">${f.label}</span>
            <div class="explain-bar-bg"><div class="explain-bar-fill" style="width:${pct}%;background:${f.color};"></div></div>
            <span class="explain-pct">${pct}%</span>
        </div>`;
    })
    .join("");
  return `<div class="explain-block">
        <div class="explain-title">${t("explain_title")}</div>
        ${rows}
        <div style="margin-top:8px;font-size:11px;color:#94a3b8;font-family:var(--font-mono);">Risk Score: ${totalScore}/100</div>
    </div>`;
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 8: PERSONALIZED RECOMMENDATIONS
   Generates tailored advice based on age, gender, diet, fitness
───────────────────────────────────────────────────────────── */
function getPersonalizedTip(topic, riskLevel) {
  const age = parseInt(userData.age) || 30;
  const gender = userData.gender;
  const diet = userData.prefs.diet;
  const fitness = userData.prefs.fitness;
  const tips = [];

  // Age-based
  if (age >= 60) {
    tips.push(
      "As a senior patient, ensure a caregiver is informed of your current symptoms.",
    );
    if (topic === "chest_pain")
      tips.push(
        "Older adults have atypical heart attack symptoms — fatigue and jaw pain can be the only signs.",
      );
  } else if (age <= 18) {
    tips.push(
      "For younger patients, hydration and rest are especially critical during illness.",
    );
  } else if (age >= 40 && topic === "chest_pain") {
    tips.push(
      "Patients aged 40+ have increased cardiac risk — do not delay seeking care.",
    );
  }

  // Gender-based
  if (gender === "Female" && topic === "chest_pain") {
    tips.push(
      "Women often present with atypical cardiac symptoms like fatigue, nausea, or back pain instead of classic chest pain.",
    );
  }
  if (gender === "Female" && topic === "stomach") {
    tips.push(
      "Gynaecological causes (e.g. ovarian cysts) can mimic stomach pain — mention your menstrual cycle to your doctor.",
    );
  }

  // Diet-based
  if (diet === "vegetarian" || diet === "vegan") {
    if (topic === "stomach")
      tips.push(
        "Ensure adequate B12 and iron intake — deficiencies can cause fatigue and GI discomfort.",
      );
    if (topic === "general")
      tips.push(
        "Plant-based diets are protective, but ensure protein and micronutrient balance during illness recovery.",
      );
  }
  if (diet === "non-vegetarian" && topic === "stomach") {
    tips.push(
      "Avoid all meat during acute GI illness. Stick to the BRAT diet (Bananas, Rice, Applesauce, Toast).",
    );
  }

  // Fitness-based
  if (fitness === "low" && riskLevel === "medium") {
    tips.push(
      "A sedentary lifestyle increases recovery time. Light walking once symptoms improve can speed healing.",
    );
  }
  if (fitness === "active" && topic === "chest_pain") {
    tips.push(
      "Even in fit individuals, cardiac events can occur. Do NOT exercise until a doctor clears you.",
    );
  }

  if (tips.length === 0) return "";
  return `<div style="margin-top:10px;padding:10px 12px;background:#fefce8;border:1px solid #fde047;border-radius:12px;font-size:12.5px;color:#713f12;line-height:1.6;">
        <b>${t("personalized_tip")}:</b><br>${tips[0]}
    </div>`;
}

/* ─────────────────────────────────────────────────────────────
   TRIAGE DECISION TREES
───────────────────────────────────────────────────────────── */
const TRIAGE_TREES = {
  chest_pain: {
    label: "Chest Pain",
    steps: [
      {
        q: "Is the chest pain <b>sharp/stabbing</b> or <b>pressure-like/squeezing</b>?",
        options: [
          "Sharp / Stabbing",
          "Pressure / Squeezing",
          "Burning / Aching",
          "Not sure",
        ],
      },
      {
        q: "Does the pain <b>spread to your arm, jaw, or neck</b>?",
        options: ["Yes, it spreads", "No, stays in chest", "Maybe slightly"],
      },
      {
        q: "Are you also experiencing <b>shortness of breath, sweating, or nausea</b>?",
        options: [
          "Yes — all or some of these",
          "No other symptoms",
          "Only shortness of breath",
          "Only nausea",
        ],
      },
    ],
    evaluate(answers) {
      const isSqueezing = answers[0]?.includes("Pressure");
      const spreads = answers[1]?.includes("Yes");
      const secondary = answers[2]?.includes("Yes");
      if (isSqueezing && spreads)
        return {
          risk: "high",
          condition: "Possible Cardiac Event (Heart Attack)",
          precaution:
            "Call emergency services immediately. Do NOT drive. Chew 325mg aspirin if available and not allergic. Keep the patient calm and still.",
        };
      if (spreads || secondary)
        return {
          risk: "medium",
          condition: "Possible Angina or Musculoskeletal Strain",
          precaution:
            "Rest immediately. Avoid exertion. Take slow deep breaths. If pain persists over 20 minutes or worsens, call emergency services.",
        };
      return {
        risk: "low",
        condition: "Likely Musculoskeletal or Acid Reflux",
        precaution:
          "Rest, apply warm compress. Avoid heavy lifting. If pain is after eating, try antacids. Monitor for 24 hours.",
      };
    },
  },
  breathing: {
    label: "Breathing Difficulty",
    steps: [
      {
        q: "How severe is your breathing difficulty?",
        options: [
          "Mild — slightly uncomfortable",
          "Moderate — effort to breathe",
          "Severe — struggling to breathe",
          "Sudden attack",
        ],
      },
      {
        q: "Do you have a known condition like <b>asthma or COPD</b>?",
        options: [
          "Yes — asthma",
          "Yes — COPD",
          "Yes — other",
          "No known condition",
        ],
      },
      {
        q: "Is there <b>wheezing, chest tightness, or a blue tinge</b> on lips/fingertips?",
        options: [
          "Yes, wheezing",
          "Yes, chest tightness",
          "Yes, bluish tinge",
          "None of these",
        ],
      },
    ],
    evaluate(answers) {
      const severe =
        answers[0]?.includes("Severe") || answers[0]?.includes("Sudden");
      const blue = answers[2]?.includes("bluish");
      if (severe || blue)
        return {
          risk: "high",
          condition: "Acute Respiratory Distress",
          precaution:
            "Call emergency services. Sit upright, loosen clothing. Use rescue inhaler if prescribed. Do NOT lie down.",
        };
      if (answers[0]?.includes("Moderate"))
        return {
          risk: "medium",
          condition: "Moderate Respiratory Impairment",
          precaution:
            "Sit upright. Use inhaler if prescribed. Avoid triggers. Seek medical help if no improvement in 30 minutes.",
        };
      return {
        risk: "low",
        condition: "Mild Respiratory Discomfort",
        precaution:
          "Rest in a well-ventilated area. Practice diaphragmatic breathing. Stay hydrated.",
      };
    },
  },
  fever: {
    label: "Fever",
    steps: [
      {
        q: "What is your approximate temperature?",
        options: [
          "Below 101°F / 38.3°C",
          "101–103°F / 38.3–39.4°C",
          "Above 103°F / 39.4°C",
          "No thermometer",
        ],
      },
      {
        q: "How long have you had the fever?",
        options: [
          "Less than 24 hours",
          "1–3 days",
          "More than 3 days",
          "Comes and goes",
        ],
      },
      {
        q: "Any <b>stiff neck, severe headache, or skin rash</b> with the fever?",
        options: [
          "Stiff neck",
          "Severe headache",
          "Skin rash",
          "None of these",
        ],
      },
    ],
    evaluate(answers) {
      const highTemp = answers[0]?.includes("Above 103");
      const longFever = answers[1]?.includes("More than 3");
      const danger = !answers[2]?.includes("None");
      if (highTemp && danger)
        return {
          risk: "high",
          condition:
            "High Fever with Danger Signs (possible Meningitis/Sepsis)",
          precaution:
            "Seek emergency care immediately. These symptoms may indicate meningitis or sepsis. Do NOT delay.",
        };
      if (highTemp || longFever)
        return {
          risk: "medium",
          condition: "Persistent or High Fever",
          precaution:
            "Take paracetamol as directed. Stay hydrated. Cool compresses. Visit a doctor if no improvement in 24 hours.",
        };
      return {
        risk: "low",
        condition: "Mild Fever — likely viral",
        precaution:
          "Rest and hydrate. Take paracetamol if uncomfortable. Monitor temperature every 4 hours.",
      };
    },
  },
  headache: {
    label: "Headache / Migraine",
    steps: [
      {
        q: "Describe the headache intensity:",
        options: [
          "Mild — doesn't stop activity",
          "Moderate — hard to concentrate",
          "Severe — worst of my life",
          "Throbbing on one side (migraine)",
        ],
      },
      {
        q: "Did the headache come on <b>suddenly like a thunderclap</b>?",
        options: [
          "Yes — extremely sudden",
          "No — gradual onset",
          "Woke me from sleep",
        ],
      },
      {
        q: "Any other symptoms?",
        options: [
          "Vision changes / aura",
          "Vomiting / nausea",
          "Sensitivity to light/sound",
          "No other symptoms",
        ],
      },
    ],
    evaluate(answers) {
      const worst =
        answers[0]?.includes("worst") || answers[0]?.includes("Severe");
      const thunder = answers[1]?.includes("sudden");
      if (worst || thunder)
        return {
          risk: "high",
          condition: "Possible Subarachnoid Hemorrhage (Brain Bleed)",
          precaution:
            "Call emergency services IMMEDIATELY. Do NOT take painkillers as it may mask the diagnosis.",
        };
      if (answers[0]?.includes("Throbbing"))
        return {
          risk: "medium",
          condition: "Migraine Episode",
          precaution:
            "Move to a dark quiet room. Take prescribed migraine medication. Apply cold compress. Stay hydrated.",
        };
      return {
        risk: "low",
        condition: "Tension Headache",
        precaution:
          "Rest in a quiet area. Drink 500ml water. OTC pain reliever if needed. Gentle neck stretches.",
      };
    },
  },
  stomach: {
    label: "Stomach / Digestive",
    steps: [
      {
        q: "Where is the pain located?",
        options: [
          "Upper abdomen / stomach",
          "Lower right abdomen",
          "Around the navel",
          "Entire abdomen",
        ],
      },
      {
        q: "Is the pain <b>constant or in waves</b>?",
        options: [
          "Constant and worsening",
          "Comes in waves / cramps",
          "After eating only",
          "Random",
        ],
      },
      {
        q: "Any accompanying symptoms?",
        options: [
          "Fever above 101°F",
          "Vomiting blood or black stool",
          "Unable to pass gas or stool",
          "Just nausea / mild discomfort",
        ],
      },
    ],
    evaluate(answers) {
      const lowerRight = answers[0]?.includes("Lower right");
      const danger =
        answers[2]?.includes("blood") || answers[2]?.includes("Unable");
      if (lowerRight || danger)
        return {
          risk: "high",
          condition: "Possible Appendicitis or GI Emergency",
          precaution:
            "Go to the ER immediately. Avoid eating/drinking. Do NOT apply heat to the abdomen.",
        };
      if (answers[2]?.includes("Fever") || answers[1]?.includes("Constant"))
        return {
          risk: "medium",
          condition: "Acute Gastroenteritis",
          precaution:
            "Hydrate with ORS. Bland BRAT diet. See a doctor if fever persists.",
        };
      return {
        risk: "low",
        condition: "Indigestion / Mild GI Upset",
        precaution:
          "Avoid spicy/fatty foods. Small portions. Peppermint tea or antacid. Rest after eating.",
      };
    },
  },
  general: {
    label: "General Symptom",
    steps: [
      {
        q: "How long have you been experiencing this?",
        options: [
          "Just started (< 2 hours)",
          "Few hours to 1 day",
          "2–7 days",
          "Over a week",
        ],
      },
      {
        q: "Is it getting <b>better, worse, or same</b>?",
        options: [
          "Noticeably worse",
          "About the same",
          "Slightly better",
          "Comes and goes",
        ],
      },
      {
        q: "How much is it affecting your daily life?",
        options: [
          "Can function normally",
          "Mild disruption",
          "Struggling with basic tasks",
          "Completely incapacitated",
        ],
      },
    ],
    evaluate(answers) {
      const worsening = answers[1]?.includes("worse");
      const incapacitated = answers[2]?.includes("Completely");
      if (worsening && incapacitated)
        return {
          risk: "medium",
          condition: "Significant Health Disruption",
          precaution:
            "Schedule a doctor visit today. Track symptoms with timestamps. Stay hydrated and rest.",
        };
      if (worsening)
        return {
          risk: "medium",
          condition: "Progressively Worsening Condition",
          precaution:
            "Monitor closely every 2 hours. Note all changes. If alarming symptoms appear, seek urgent care.",
        };
      return {
        risk: "low",
        condition: "Mild Health Concern",
        precaution:
          "Rest well, hydrate, and monitor. If symptoms persist beyond 3 days, consult a physician.",
      };
    },
  },
};

function detectTopic(msg) {
  const m = msg.toLowerCase();
  if (/chest.?(pain|tight|pressure|hurt)|heart|cardiac|angina/.test(m))
    return "chest_pain";
  if (/breath|asthma|wheez|inhale|oxygen|lung|copd/.test(m)) return "breathing";
  if (/fever|temperature|hot|chills|shiver|temp/.test(m)) return "fever";
  if (/headache|migraine|head.?(pain|ache|hurt)/.test(m)) return "headache";
  if (/stomach|nausea|digest|abdomen|bowel|vomit|gastro|diarrhea/.test(m))
    return "stomach";
  return null;
}

/* ─────────────────────────────────────────────────────────────
   AUTH & NAVIGATION
───────────────────────────────────────────────────────────── */
function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("active");
  document.getElementById("overlay").classList.toggle("active");
}

function switchForm(target) {
  document
    .querySelectorAll(".auth-screen")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById(target + "-screen").classList.remove("hidden");
  document
    .querySelectorAll(".val-error")
    .forEach((e) => e.classList.remove("show"));
  document
    .querySelectorAll(".input-box")
    .forEach((i) => i.classList.remove("error"));
}

function authenticate(type) {
  if (type === "signup") {
    const name = document.getElementById("s-name").value.trim();
    const age = document.getElementById("s-age").value.trim();
    const email = document.getElementById("s-email").value.trim();
    const pass = document.getElementById("s-pass").value.trim();
    const gender = document.getElementById("s-gender").value;
    ["s-name", "s-age", "s-email", "s-pass", "s-gender"].forEach((id) =>
      document.getElementById(id).classList.remove("error"),
    );
    if (!name || !age || !email || !pass || !gender) {
      if (!name) document.getElementById("s-name").classList.add("error");
      if (!age) document.getElementById("s-age").classList.add("error");
      if (!email) document.getElementById("s-email").classList.add("error");
      if (!pass) document.getElementById("s-pass").classList.add("error");
      if (!gender) document.getElementById("s-gender").classList.add("error");
      document.getElementById("signup-error").innerText =
        "⚠ Please fill in all fields.";
      document.getElementById("signup-error").classList.add("show");
      return;
    }
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      document.getElementById("s-age").classList.add("error");
      document.getElementById("signup-error").innerText =
        "⚠ Please enter a valid age (1–120).";
      document.getElementById("signup-error").classList.add("show");
      return;
    }
    userData.name = name;
    userData.age = age;
    userData.gender = gender;
    launchChat();
  } else if (type === "login") {
    const email = document.getElementById("l-email").value.trim();
    const pass = document.getElementById("l-pass").value.trim();
    ["l-email", "l-pass"].forEach((id) =>
      document.getElementById(id).classList.remove("error"),
    );
    if (!email || !pass) {
      if (!email) document.getElementById("l-email").classList.add("error");
      if (!pass) document.getElementById("l-pass").classList.add("error");
      document.getElementById("login-error").classList.add("show");
      return;
    }
    userData.name = email.split("@")[0];
    userData.age = "—";
    launchChat();
  }
}

function sendRecovery() {
  const email = document.getElementById("f-email").value.trim();
  document.getElementById("f-email").classList.remove("error");
  if (!email) {
    document.getElementById("f-email").classList.add("error");
    document.getElementById("forgot-error").classList.add("show");
    return;
  }
  alert("Recovery link transmitted to " + email);
  switchForm("login");
}

function launchChat() {
  document
    .querySelectorAll(".auth-screen")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById("chat-interface").classList.remove("hidden");
  document.getElementById("footer-bar").classList.remove("hidden");
  document.getElementById("menu-icon").classList.remove("hidden");
  document.getElementById("header-actions").classList.remove("hidden");

  document.getElementById("nav-avatar").innerText =
    userData.name[0].toUpperCase();
  document.getElementById("nav-name").innerText = userData.name;
  document.getElementById("nav-age").innerText =
    userData.age !== "—"
      ? `${userData.gender !== "—" ? userData.gender + " · " : ""}Age: ${userData.age}`
      : "Login session";

  sessionStartTime = new Date();
  userData.sessionLog = [];
  updatePrefsDisplay();
  addBotBubble(
    t("welcome", userData.name, userData.gender, userData.age),
    null,
    false,
  );
  initVoiceRecognition();
}

/* ─────────────────────────────────────────────────────────────
   CHAT UTILITIES
───────────────────────────────────────────────────────────── */
function getTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
function scrollBottom() {
  const s = document.getElementById("scroll-box");
  setTimeout(() => {
    s.scrollTop = s.scrollHeight;
  }, 60);
}

function logEntry(role, text, risk = null) {
  userData.sessionLog.push({
    role,
    text: text.replace(/<[^>]*>/g, ""),
    time: getTime(),
    risk,
  });
}

function addBotBubble(html, risk = null, log = true) {
  const area = document.getElementById("chat-area");
  const labelMap = {
    high: "🔴 HIGH RISK",
    medium: "🟡 MEDIUM RISK",
    low: "🟢 LOW RISK",
  };
  const riskHtml = risk
    ? `<div class="risk-badge risk-${risk}">${labelMap[risk]}</div>`
    : "";
  area.innerHTML += `<div class="bubble bot">${html}${riskHtml}<div class="bubble-time">${getTime()}</div></div>`;
  scrollBottom();
  if (log) logEntry("bot", html, risk);
  if (ttsEnabled && risk) speakText(html.replace(/<[^>]*>/g, ""));
  if (risk === "high") setTimeout(() => showRiskModal(), 1200);
}

function addUserBubble(msg) {
  document.getElementById("chat-area").innerHTML +=
    `<div class="bubble user">${msg}<div class="bubble-time">${getTime()}</div></div>`;
  scrollBottom();
  logEntry("user", msg);
}

function addTypingIndicator() {
  const id = "type-" + Date.now();
  document.getElementById("chat-area").innerHTML +=
    `<div class="typing-container" id="${id}"><div class="bio-pulse"></div><span class="typing-text">RIVION ANALYZING...</span></div>`;
  scrollBottom();
  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function showQuickReplies(options) {
  const id = "qr-" + Date.now();
  const btns = options
    .map(
      (opt, i) =>
        `<button class="qr-btn" onclick="selectOption('${id}',${i},'${encodeURIComponent(opt)}')">${opt}</button>`,
    )
    .join("");
  document.getElementById("chat-area").innerHTML +=
    `<div class="quick-replies" id="${id}">${btns}</div>`;
  scrollBottom();
}

function selectOption(qrId, idx, encodedOpt) {
  const opt = decodeURIComponent(encodedOpt);
  const el = document.getElementById(qrId);
  if (el) el.remove();
  addUserBubble(opt);
  updateHistory(opt);
  userData.lastMsg = opt;

  if (triageState.active) {
    handleTriageStep(opt);
  } else {
    routeMessage(opt);
  }
}

/* ─────────────────────────────────────────────────────────────
   SEND MESSAGE
───────────────────────────────────────────────────────────── */
function sendMessage() {
  const input = document.getElementById("user-input");
  const msg = input.value.trim();
  if (!msg) return;
  input.value = "";
  userData.lastMsg = msg;
  updateHistory(msg);
  addUserBubble(msg);

  if (triageState.active) {
    handleTriageStep(msg);
    return;
  }
  routeMessage(msg);
}

function routeMessage(msg) {
  const low = msg.toLowerCase();
  const isCommand =
    (low.includes("generate") &&
      (low.includes("report") || low.includes("health"))) ||
    low.includes("other symptom") ||
    low.includes("feeling fine") ||
    low.includes("i'm fine") ||
    low.includes("fine now") ||
    low.includes("feeling better") ||
    low.includes("nearby hospital") ||
    low.includes("find hospital") ||
    low.includes("hospital near");

  if (isCommand) {
    generalResponse(msg);
    return;
  }
  const topic = detectTopic(msg);
  if (topic) startTriage(topic);
  else generalResponse(msg);
}

/* ─────────────────────────────────────────────────────────────
   TRIAGE FLOW
───────────────────────────────────────────────────────────── */
function startTriage(topic) {
  triageState = { active: true, topic, step: 0, answers: {} };
  const tree = TRIAGE_TREES[topic];
  const typeId = addTypingIndicator();
  setTimeout(() => {
    removeTyping(typeId);
    addBotBubble(
      `${t("triage_intro", tree.label, tree.steps.length)}<br><br>${t("q_label", 1, tree.steps.length)}<br>${tree.steps[0].q}`,
      null,
      true,
    );
    showQuickReplies(tree.steps[0].options);
  }, 1600);
}

function handleTriageStep(answer) {
  if (!triageState.active) return;
  const tree = TRIAGE_TREES[triageState.topic];
  triageState.answers[triageState.step] = answer;
  triageState.step++;

  if (triageState.step < tree.steps.length) {
    const qIdx = triageState.step;
    const typeId = addTypingIndicator();
    setTimeout(() => {
      removeTyping(typeId);
      addBotBubble(
        `${t("q_label", qIdx + 1, tree.steps.length)}<br>${tree.steps[qIdx].q}`,
        null,
        true,
      );
      showQuickReplies(tree.steps[qIdx].options);
    }, 900);
  } else {
    // Evaluate with SMOTE scoring
    const baseResult = tree.evaluate(triageState.answers);
    const smoteScore = computeSMOTEScore(
      triageState.topic,
      triageState.answers,
      userData.age,
      userData.gender,
      userData.prefs.fitness,
    );
    const finalRisk = smoteOverrideRisk(baseResult.risk, smoteScore);
    const factors = buildExplainData(
      triageState.topic,
      triageState.answers,
      smoteScore,
    );
    lastExplainData = { factors, smoteScore, condition: baseResult.condition };
    triageState.active = false;

    const typeId = addTypingIndicator();
    setTimeout(() => {
      removeTyping(typeId);
      const precautionLines = baseResult.precaution
        .split(".")
        .filter((s) => s.trim())
        .map((s) => `• ${s.trim()}.`)
        .join("<br>");
      const personalTip = getPersonalizedTip(
        triageState.topic || "general",
        finalRisk,
      );
      const explainHtml = renderExplainBlock(factors, smoteScore);
      const report = `
                <b>${t("report_label")} — ${tree.label.toUpperCase()}</b><br><br>
                <b>${t("assessed")}:</b><br>${baseResult.condition}<br><br>
                <b>${t("clinical")}:</b><br>${precautionLines}
                ${personalTip}
                ${explainHtml}
                <br><small style="color:#94a3b8;">${t("based_on", userData.gender, userData.age)}</small>
            `;
      addBotBubble(report, finalRisk);

      setTimeout(() => {
        addBotBubble(t("other_or_report"), null, false);
        showQuickReplies([
          "I have other symptoms",
          "Generate Health Report",
          "Find Nearby Hospitals",
          "I'm feeling fine now",
        ]);
      }, 1000);
    }, 2400);
  }
}

/* ─────────────────────────────────────────────────────────────
   GENERAL RESPONSE
───────────────────────────────────────────────────────────── */
function generalResponse(msg) {
  const low = msg.toLowerCase();
  const typeId = addTypingIndicator();
  setTimeout(() => {
    removeTyping(typeId);
    if (
      low.includes("generate") &&
      (low.includes("report") || low.includes("health"))
    ) {
      openReportModal();
      return;
    }
    if (low.includes("other symptom")) {
      addBotBubble(t("other_sym_prompt"), null, false);
      return;
    }
    if (low.includes("hospital") || low.includes("clinic")) {
      openHospitalsModal();
      return;
    }
    if (
      low.includes("fine now") ||
      low.includes("feeling fine") ||
      low.includes("i'm fine") ||
      low.includes("feeling better")
    ) {
      addBotBubble(t("fine_msg"), null, false);
      return;
    }
    addBotBubble(t("general_note"), null, false);
    setTimeout(() => startTriage("general"), 900);
  }, 1100);
}

/* ─────────────────────────────────────────────────────────────
   HISTORY SIDEBAR
───────────────────────────────────────────────────────────── */
function updateHistory(msg) {
  const hBox = document.getElementById("history-box");
  if (hBox.innerText.includes("No consultations")) hBox.innerHTML = "";
  const time = getTime();
  hBox.innerHTML =
    `<div class="history-card" onclick="recallMessage('${encodeURIComponent(msg)}')">
        <b>${msg.substring(0, 22)}${msg.length > 22 ? "…" : ""}</b><br>
        <small style="color:#94a3b8;">${time}</small>
    </div>` + hBox.innerHTML;
}

function recallMessage(enc) {
  const msg = decodeURIComponent(enc);
  document.getElementById("chat-area").innerHTML +=
    `<div class="bubble bot" style="border-color:var(--rivion-purple);border-width:2px;">Recalling: <i>"${msg}"</i></div>`;
  document.getElementById("scroll-box").scrollTop = 99999;
  if (window.innerWidth < 480) toggleSidebar();
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 1: VOICE ASSISTANT
───────────────────────────────────────────────────────────── */
function initVoiceRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    document.getElementById("voice-btn").style.display = "none";
    return;
  }
  voiceRecognition = new SR();
  voiceRecognition.continuous = false;
  voiceRecognition.interimResults = false;
  voiceRecognition.lang = "en-US";
  voiceRecognition.onresult = (e) => {
    document.getElementById("user-input").value = e.results[0][0].transcript;
    stopVoice();
    setTimeout(sendMessage, 400);
  };
  voiceRecognition.onerror = () => stopVoice();
  voiceRecognition.onend = () => {
    if (isListening) stopVoice();
  };
}
function toggleVoice() {
  if (isListening) {
    stopVoice();
    return;
  }
  if (!voiceRecognition) {
    alert("Voice recognition requires Chrome.");
    return;
  }
  isListening = true;
  voiceRecognition.start();
  document.getElementById("voice-btn").classList.add("listening");
  document.getElementById("voice-btn").textContent = "🔴";
  document.getElementById("voice-status").classList.add("active");
}
function stopVoice() {
  isListening = false;
  if (voiceRecognition) voiceRecognition.stop();
  const btn = document.getElementById("voice-btn");
  btn.classList.remove("listening");
  btn.textContent = "🎤";
  document.getElementById("voice-status").classList.remove("active");
}
function speakText(text) {
  if (!window.speechSynthesis || !ttsEnabled) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.substring(0, 300));
  u.rate = 1.05;
  u.pitch = 1;
  u.volume = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const pref =
    voices.find((v) => v.lang === "en-US" && v.name.includes("Google")) ||
    voices[0];
  if (pref) u.voice = pref;
  window.speechSynthesis.speak(u);
}
if (window.speechSynthesis)
  window.speechSynthesis.onvoiceschanged = () =>
    window.speechSynthesis.getVoices();

/* ─────────────────────────────────────────────────────────────
   MODAL MANAGER — always close all before opening one
───────────────────────────────────────────────────────────── */
const MODAL_IDS = [
  "risk-modal",
  "caregiver-modal",
  "report-modal",
  "hospitals-modal",
  "settings-modal",
];

function closeAllModals() {
  MODAL_IDS.forEach((id) =>
    document.getElementById(id).classList.remove("active"),
  );
}

function openModal(id) {
  closeAllModals();
  document.getElementById(id).classList.add("active");
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 2: EMERGENCY ALERT SYSTEM
───────────────────────────────────────────────────────────── */
function showRiskModal() {
  document.getElementById("risk-modal-msg").innerText = t("high_risk_msg");
  openModal("risk-modal");
}
function dismissRiskModal() {
  closeAllModals();
  addBotBubble(t("dismiss_msg"), null, false);
}
function requestAmbulance() {
  closeAllModals();
  addBotBubble(t("ambulance_msg"), null, false);
  setTimeout(triggerSOS, 800);
}
function notifyCaregiver() {
  closeAllModals();
  if (userData.caregiverPhone) sendCaregiverSMS(userData.caregiverPhone);
  else openModal("caregiver-modal");
}
function sendCaregiverAlert() {
  const phone = document.getElementById("caregiver-phone").value.trim();
  if (!phone) {
    alert("Please enter a valid phone number.");
    return;
  }
  userData.caregiverPhone = phone;
  closeAllModals();
  sendCaregiverSMS(phone);
}
function sendCaregiverSMS(phone) {
  const msg = encodeURIComponent(
    `RIVION HEALTH ALERT 🚨\n\nPatient: ${userData.name} (${userData.gender}, ${userData.age})\nLast Symptom: ${userData.lastMsg}\nTime: ${new Date().toLocaleString()}\n\nPlease check on them or call 112.`,
  );
  window.open(`sms:${phone}?body=${msg}`, "_blank");
  addBotBubble(t("caregiver_sent", phone), null, false);
}
function saveCaregiverFromSidebar() {
  const phone = document.getElementById("sidebar-caregiver").value.trim();
  if (!phone) return;
  userData.caregiverPhone = phone;
  const msg = document.getElementById("caregiver-saved-msg");
  msg.style.display = "block";
  setTimeout(() => {
    msg.style.display = "none";
  }, 3000);
}
function openHospitalsFromRisk() {
  openModal("hospitals-modal");
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 5: NEARBY HOSPITALS LOCATOR
───────────────────────────────────────────────────────────── */

// Static hospital database per major Indian cities + generic fallback
// In production this would use Google Places API or similar
const HOSPITAL_DB = {
  delhi: [
    {
      name: "All India Institute of Medical Sciences (AIIMS)",
      addr: "Ansari Nagar East, New Delhi, 110029",
      phone: "011-26588500",
      dist: "~2.1 km",
      open: true,
    },
    {
      name: "Safdarjung Hospital",
      addr: "Safdarjung, New Delhi, 110029",
      phone: "011-26707444",
      dist: "~3.4 km",
      open: true,
    },
    {
      name: "Ram Manohar Lohia Hospital",
      addr: "Baba Kharak Singh Marg, New Delhi, 110001",
      phone: "011-23365525",
      dist: "~4.8 km",
      open: true,
    },
    {
      name: "Apollo Hospital Delhi",
      addr: "Sarita Vihar, Mathura Road, New Delhi, 110076",
      phone: "011-71791090",
      dist: "~7.2 km",
      open: true,
    },
    {
      name: "Fortis Hospital Shalimar Bagh",
      addr: "A Block, Shalimar Bagh, New Delhi, 110088",
      phone: "011-42776222",
      dist: "~9.5 km",
      open: true,
    },
  ],
  mumbai: [
    {
      name: "KEM Hospital",
      addr: "Acharya Donde Marg, Parel, Mumbai, 400012",
      phone: "022-24136051",
      dist: "~1.8 km",
      open: true,
    },
    {
      name: "Tata Memorial Hospital",
      addr: "Dr E Borges Rd, Parel, Mumbai, 400012",
      phone: "022-24177000",
      dist: "~2.3 km",
      open: true,
    },
    {
      name: "Lilavati Hospital",
      addr: "A-791, Bandra Reclamation, Bandra West, Mumbai, 400050",
      phone: "022-26751000",
      dist: "~5.1 km",
      open: true,
    },
    {
      name: "Hinduja Hospital",
      addr: "Veer Savarkar Marg, Mahim, Mumbai, 400016",
      phone: "022-24445555",
      dist: "~3.6 km",
      open: true,
    },
    {
      name: "Jaslok Hospital",
      addr: "15 Dr G Deshmukh Marg, Pedder Road, Mumbai, 400026",
      phone: "022-66573333",
      dist: "~6.9 km",
      open: true,
    },
  ],
  bangalore: [
    {
      name: "Nimhans (NIMHANS)",
      addr: "Hosur Rd, Lakkasandra, Bengaluru, 560029",
      phone: "080-46110007",
      dist: "~3.2 km",
      open: true,
    },
    {
      name: "Manipal Hospital Old Airport Road",
      addr: "98, HAL Airport Rd, Kodihalli, Bengaluru, 560017",
      phone: "080-25024444",
      dist: "~4.5 km",
      open: true,
    },
    {
      name: "St. John's Medical College Hospital",
      addr: "Sarjapur Rd, Koramangala, Bengaluru, 560034",
      phone: "080-22065000",
      dist: "~5.8 km",
      open: true,
    },
    {
      name: "Narayana Health City",
      addr: "258/A Bommasandra Industrial Area, Bengaluru, 560099",
      phone: "1800-425-8080",
      dist: "~12.1 km",
      open: true,
    },
  ],
  chennai: [
    {
      name: "Government General Hospital",
      addr: "EVR Periyar Salai, Park Town, Chennai, 600003",
      phone: "044-25305000",
      dist: "~2.0 km",
      open: true,
    },
    {
      name: "Apollo Hospitals Chennai",
      addr: "21 Greams Lane, Off Greams Rd, Chennai, 600006",
      phone: "044-28290200",
      dist: "~3.7 km",
      open: true,
    },
    {
      name: "Fortis Malar Hospital",
      addr: "52 1st Main Rd, Gandhi Nagar, Adyar, Chennai, 600020",
      phone: "044-42892222",
      dist: "~6.4 km",
      open: true,
    },
  ],
  hyderabad: [
    {
      name: "Nizam's Institute of Medical Sciences",
      addr: "Punjagutta, Hyderabad, 500082",
      phone: "040-23489000",
      dist: "~2.6 km",
      open: true,
    },
    {
      name: "KIMS Hospital",
      addr: "1-8-31/1 Krishna Institute, Minister Rd, Secunderabad, 500003",
      phone: "040-44885000",
      dist: "~4.1 km",
      open: true,
    },
    {
      name: "Apollo Hospitals Jubilee Hills",
      addr: "Jubilee Hills, Hyderabad, 500033",
      phone: "040-23607777",
      dist: "~5.9 km",
      open: true,
    },
  ],
  kolkata: [
    {
      name: "SSKM Hospital (PG Hospital)",
      addr: "244 AJC Bose Rd, Bhowanipore, Kolkata, 700020",
      phone: "033-22041734",
      dist: "~1.9 km",
      open: true,
    },
    {
      name: "Medica Superspecialty Hospital",
      addr: "127 Mukundapur, Kolkata, 700099",
      phone: "033-66520000",
      dist: "~7.3 km",
      open: true,
    },
    {
      name: "Apollo Gleneagles Kolkata",
      addr: "58 Canal Circular Rd, Kadapara, Kolkata, 700054",
      phone: "033-23203040",
      dist: "~5.5 km",
      open: true,
    },
  ],
  pune: [
    {
      name: "Sassoon General Hospital",
      addr: "Near Railway Station, Pune, 411001",
      phone: "020-26128000",
      dist: "~2.2 km",
      open: true,
    },
    {
      name: "Ruby Hall Clinic",
      addr: "40 Sassoon Rd, Sangamvadi, Pune, 411001",
      phone: "020-66455000",
      dist: "~3.1 km",
      open: true,
    },
    {
      name: "KEM Hospital Pune",
      addr: "489 Rasta Peth, Pune, 411011",
      phone: "020-26128000",
      dist: "~4.8 km",
      open: true,
    },
  ],
  ahmedabad: [
    {
      name: "Civil Hospital Ahmedabad",
      addr: "Asarwa, Ahmedabad, 380016",
      phone: "079-22681611",
      dist: "~2.4 km",
      open: true,
    },
    {
      name: "Sterling Hospital",
      addr: "Gurukul Rd, Memnagar, Ahmedabad, 380052",
      phone: "079-40011000",
      dist: "~5.2 km",
      open: true,
    },
  ],
};

const FALLBACK_HOSPITALS = [
  {
    name: "City General Hospital",
    addr: "Central District, Near Main Market",
    phone: "Call 112 for referral",
    dist: "~1-5 km",
    open: true,
  },
  {
    name: "District Medical Centre",
    addr: "Health Quarter, Main Road",
    phone: "Call 112 for referral",
    dist: "~2-6 km",
    open: true,
  },
  {
    name: "Emergency Care Clinic",
    addr: "Near City Centre",
    phone: "Call 108 (Ambulance)",
    dist: "~3-8 km",
    open: true,
  },
];

function openHospitalsModal() {
  openModal("hospitals-modal");
}

function searchHospitals() {
  const city = document.getElementById("city-input").value.trim().toLowerCase();
  const list = document.getElementById("hospitals-list");
  if (!city) {
    list.innerHTML =
      '<p style="text-align:center;color:#ef4444;font-size:13px;padding:10px;">Please enter a city name.</p>';
    return;
  }

  list.innerHTML = `<p style="text-align:center;color:#94a3b8;font-size:13px;padding:20px 0;"> ${t("hosp_loading")}</p>`;
  setTimeout(() => {
    // Match city key
    let key = null;
    for (const k of Object.keys(HOSPITAL_DB)) {
      if (city.includes(k) || k.includes(city.split(" ")[0])) {
        key = k;
        break;
      }
    }
    const hospitals = key ? HOSPITAL_DB[key] : null;
    if (!hospitals) {
      list.innerHTML =
        `<p style="text-align:center;color:#64748b;font-size:13px;padding:10px;">${t("hosp_none")}</p>` +
        renderHospitalCards(FALLBACK_HOSPITALS, city);
    } else {
      list.innerHTML = renderHospitalCards(hospitals, city);
    }
  }, 900);
}

function searchHospitalsByGPS() {
  const list = document.getElementById("hospitals-list");
  if (!navigator.geolocation) {
    list.innerHTML =
      '<p style="text-align:center;color:#ef4444;font-size:13px;padding:10px;">GPS not supported on this device.</p>';
    return;
  }
  list.innerHTML = `<p style="text-align:center;color:#94a3b8;font-size:13px;padding:20px 0;">📡 Acquiring GPS location...</p>`;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      // Detect approximate Indian city from lat/lng
      const city = detectCityFromCoords(lat, lng);
      document.getElementById("city-input").value = city;
      const key = Object.keys(HOSPITAL_DB).find((k) =>
        city.toLowerCase().includes(k),
      );
      const hospitals = key ? HOSPITAL_DB[key] : FALLBACK_HOSPITALS;
      list.innerHTML =
        `<p style="font-size:11px;color:#10b981;margin-bottom:10px;font-weight:700;">📍 GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)} — Showing results for ${city}</p>` +
        renderHospitalCards(hospitals, city);
    },
    (err) => {
      list.innerHTML = `<p style="text-align:center;color:#ef4444;font-size:13px;padding:10px;">Could not get location: ${err.message}. Please type your city instead.</p>`;
    },
    { timeout: 8000, enableHighAccuracy: true },
  );
}

function detectCityFromCoords(lat, lng) {
  // Bounding boxes for major Indian cities
  if (lat >= 28.4 && lat <= 28.9 && lng >= 76.8 && lng <= 77.4) return "Delhi";
  if (lat >= 18.8 && lat <= 19.3 && lng >= 72.7 && lng <= 73.1) return "Mumbai";
  if (lat >= 12.7 && lat <= 13.2 && lng >= 77.4 && lng <= 77.8)
    return "Bangalore";
  if (lat >= 12.8 && lat <= 13.3 && lng >= 80.0 && lng <= 80.4)
    return "Chennai";
  if (lat >= 17.2 && lat <= 17.7 && lng >= 78.2 && lng <= 78.8)
    return "Hyderabad";
  if (lat >= 22.3 && lat <= 22.7 && lng >= 88.2 && lng <= 88.6)
    return "Kolkata";
  if (lat >= 18.3 && lat <= 18.7 && lng >= 73.7 && lng <= 74.0) return "Pune";
  if (lat >= 22.9 && lat <= 23.2 && lng >= 72.4 && lng <= 72.7)
    return "Ahmedabad";
  return "Nearby Area";
}

function renderHospitalCards(hospitals, cityLabel) {
  if (!hospitals || hospitals.length === 0)
    return `<p style="text-align:center;color:#64748b;font-size:13px;padding:10px;">No results found.</p>`;
  return hospitals
    .map(
      (h) => `
        <div class="hospital-card">
            <div class="hospital-name">🏥 ${h.name}</div>
            <div class="hospital-addr">📍 ${h.addr}</div>
            <div class="hospital-meta">
                <span class="hospital-dist">📏 ${h.dist}</span>
                <a href="tel:${h.phone.replace(/[^0-9+]/g, "")}" class="hospital-phone">📞 ${h.phone}</a>
                <span class="hospital-open ${h.open ? "open-yes" : "open-no"}">${h.open ? "● Open 24h" : "● Closed"}</span>
            </div>
        </div>`,
    )
    .join("");
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 3: HEALTH REPORT PDF GENERATOR
───────────────────────────────────────────────────────────── */
function openReportModal() {
  if (userData.sessionLog.length === 0) {
    alert("No consultation data yet. Please describe your symptoms first.");
    return;
  }
  const preview = document.getElementById("report-preview");
  const log = userData.sessionLog;
  let html = `<b>RIVION HEALTH REPORT</b><br>Patient: ${userData.name} | ${userData.gender} | Age: ${userData.age}<br>Date: ${new Date().toLocaleDateString()}<br><br><b>Log:</b><br>`;
  log.forEach((e) => {
    html += `[${e.time}] ${e.role === "user" ? "You" : "RIVION"}: ${e.text.substring(0, 80)}${e.text.length > 80 ? "…" : ""}<br>`;
  });
  preview.innerHTML = html;
  openModal("report-modal");
}

function downloadReport() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20,
    usableW = pageW - margin * 2;
  let y = 20;

  const addLine = (text, fs = 11, bold = false, color = [30, 41, 59]) => {
    doc.setFontSize(fs);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setTextColor(...color);
    doc.splitTextToSize(text, usableW).forEach((line) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += fs * 0.45;
    });
    y += 3;
  };

  doc.setFillColor(109, 40, 217);
  doc.rect(0, 0, pageW, 36, "F");
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("RIVION", margin, 18);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("HEALTH TECHNOLOGY SPECIALIST", margin, 26);
  doc.text("CONFIDENTIAL HEALTH REPORT", pageW - margin, 22, {
    align: "right",
  });
  y = 46;

  addLine("PATIENT INFORMATION", 13, true, [109, 40, 217]);
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y - 1, pageW - margin, y - 1);
  y += 5;
  addLine(`Full Name:   ${userData.name}`);
  addLine(`Gender:      ${userData.gender}`);
  addLine(`Age:         ${userData.age}`);
  addLine(`Diet:        ${userData.prefs.diet || "Not specified"}`);
  addLine(`Fitness:     ${userData.prefs.fitness || "Not specified"}`);
  addLine(
    `Report Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}`,
  );
  addLine(
    `Session:     ${sessionStartTime.toLocaleTimeString()} – ${new Date().toLocaleTimeString()}`,
  );
  y += 4;

  if (lastExplainData) {
    addLine("RISK EXPLAINABILITY", 13, true, [109, 40, 217]);
    doc.line(margin, y - 1, pageW - margin, y - 1);
    y += 5;
    addLine(`Condition: ${lastExplainData.condition}`, 11, true, [30, 41, 59]);
    addLine(
      `SMOTE Risk Score: ${lastExplainData.smoteScore}/100`,
      10,
      false,
      [109, 40, 217],
    );
    lastExplainData.factors.forEach((f) =>
      addLine(
        `  • ${f.label}: ${Math.round(f.weight)} pts`,
        10,
        false,
        [71, 85, 105],
      ),
    );
    y += 4;
  }

  const log = userData.sessionLog;
  const highRisks = log.filter((e) => e.risk === "high"),
    medRisks = log.filter((e) => e.risk === "medium"),
    lowRisks = log.filter((e) => e.risk === "low");
  addLine("RISK SUMMARY", 13, true, [109, 40, 217]);
  doc.line(margin, y - 1, pageW - margin, y - 1);
  y += 5;
  if (highRisks.length) {
    addLine(`⚠ HIGH RISK (${highRisks.length})`, 11, true, [190, 18, 60]);
    highRisks.forEach((e) =>
      addLine(`  • ${e.text.substring(0, 70)}`, 10, false, [190, 18, 60]),
    );
  }
  if (medRisks.length) {
    addLine(`▲ MEDIUM RISK (${medRisks.length})`, 11, true, [180, 83, 9]);
    medRisks.forEach((e) =>
      addLine(`  • ${e.text.substring(0, 70)}`, 10, false, [180, 83, 9]),
    );
  }
  if (lowRisks.length) {
    addLine(`✓ LOW RISK (${lowRisks.length})`, 11, true, [5, 150, 105]);
    lowRisks.forEach((e) =>
      addLine(`  • ${e.text.substring(0, 70)}`, 10, false, [5, 150, 105]),
    );
  }
  y += 4;

  addLine("CONSULTATION LOG", 13, true, [109, 40, 217]);
  doc.line(margin, y - 1, pageW - margin, y - 1);
  y += 5;
  log.forEach((e) => {
    const lbl =
      e.role === "user" ? `[${e.time}] PATIENT:` : `[${e.time}] RIVION:`;
    const clr = e.role === "user" ? [30, 41, 59] : [109, 40, 217];
    addLine(lbl, 9.5, true, clr);
    addLine(e.text, 9.5, false, [71, 85, 105]);
    y += 1;
  });

  y += 6;
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, usableW, 22, "F");
  doc.setDrawColor(226, 232, 240);
  doc.rect(margin, y, usableW, 22);
  y += 6;
  addLine("DISCLAIMER", 9, true, [148, 163, 184]);
  addLine(
    "This report is AI-generated and NOT a substitute for professional medical advice. Consult a licensed physician.",
    8.5,
    false,
    [148, 163, 184],
  );

  const total = doc.internal.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `RIVION Report — ${userData.name} — Page ${p}/${total}`,
      pageW / 2,
      292,
      { align: "center" },
    );
  }

  doc.save(
    `RIVION_Report_${userData.name.replace(/\s/g, "_")}_${new Date().toISOString().slice(0, 10)}.pdf`,
  );
  closeAllModals();
}

/* ─────────────────────────────────────────────────────────────
   SOS SYSTEM
───────────────────────────────────────────────────────────── */
function triggerSOS() {
  const card = document.getElementById("sos-data");
  card.innerHTML = `
        <div class="sos-row"><div class="sos-lbl">Name</div><div class="sos-val">${userData.name.toUpperCase()}</div></div>
        <div class="sos-row"><div class="sos-lbl">Age / Gender</div><div class="sos-val">${userData.age} yrs / ${userData.gender}</div></div>
        <div class="sos-row"><div class="sos-lbl">Last Symptom</div><div class="sos-val">${userData.lastMsg}</div></div>
        <hr class="sos-divider">
        <div class="sos-gps" id="gps-status">📡 Acquiring GPS location...</div>`;
  document.getElementById("sos-screen").classList.add("active-flex");
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const el = document.getElementById("gps-status");
        if (el)
          el.innerHTML = `📍 ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}<br>Accuracy: ±${Math.round(pos.coords.accuracy)}m<br>Rescue Status: En Route`;
      },
      (err) => {
        const el = document.getElementById("gps-status");
        const r = { 1: "Permission denied", 2: "Unavailable", 3: "Timed out" };
        if (el)
          el.innerHTML = `⚠ ${r[err.code] || "Unknown"}<br>Rescue Status: Dispatched`;
      },
      { timeout: 8000, enableHighAccuracy: true },
    );
  } else {
    document.getElementById("gps-status").innerHTML =
      "⚠ GPS not supported<br>Rescue Status: Dispatched";
  }
}
function closeSOS() {
  document.getElementById("sos-screen").classList.remove("active-flex");
}

/* ─────────────────────────────────────────────────────────────
   FEATURE 6: LANGUAGE & SETTINGS
───────────────────────────────────────────────────────────── */
function openSettings() {
  openModal("settings-modal");
}

function setLanguage(lang) {
  currentLang = lang;
  userData.prefs.lang = lang;
  document
    .querySelectorAll('.lang-btn[id^="lang-"]')
    .forEach((b) => b.classList.remove("active"));
  const btn = document.getElementById("lang-" + lang);
  if (btn) btn.classList.add("active");
  document.getElementById("user-input").placeholder =
    lang === "hi"
      ? "अपने लक्षण बताएं..."
      : lang === "hinglish"
        ? "Apne symptoms batao..."
        : "Describe your symptoms...";
}

function setPref(key, val) {
  userData.prefs[key] = val;
  document
    .querySelectorAll(`[id^="${key === "diet" ? "diet" : "fit"}-"]`)
    .forEach((b) => b.classList.remove("active"));
  const id = key === "diet" ? `diet-${val}` : `fit-${val}`;
  const btn = document.getElementById(id);
  if (btn) btn.classList.add("active");
}

function saveSettings() {
  updatePrefsDisplay();
  closeAllModals();
  const msg =
    currentLang === "hi"
      ? "सेटिंग्स सहेजी गईं ✓"
      : currentLang === "hinglish"
        ? "Settings save ho gayi ✓"
        : "Settings saved ✓";
  addBotBubble(
    `<b>${msg}</b> Language: <b>${currentLang}</b>${userData.prefs.diet ? " · Diet: <b>" + userData.prefs.diet + "</b>" : ""}${userData.prefs.fitness ? " · Fitness: <b>" + userData.prefs.fitness + "</b>" : ""}`,
    null,
    false,
  );
}

function updatePrefsDisplay() {
  const el = document.getElementById("prefs-display");
  const pills = [];
  if (userData.prefs.diet) pills.push(userData.prefs.diet);
  if (userData.prefs.fitness) pills.push(userData.prefs.fitness);
  if (userData.prefs.lang && userData.prefs.lang !== "en")
    pills.push(userData.prefs.lang);
  el.innerHTML = pills
    .map((p) => `<span class="pref-pill">${p}</span>`)
    .join("");
}
