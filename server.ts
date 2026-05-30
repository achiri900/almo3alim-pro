import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry user-agent and key
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini SDK successfully initialized.");
  } catch (error) {
    console.error("Failed to initialize Gemini SDK:", error);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is not set. Running in demo fallback mode.");
}

// Pedagogical Mappings for Prompts
const subjectLabels: Record<string, string> = {
  arabic: "اللغة العربية",
  french: "اللغة الفرنسية (Français)",
  math: "الرياضيات",
  science: "النشاط العلمي",
  islamic: "التربية الإسلامية",
  social: "الاجتماعيات"
};

const levelLabels: Record<string, string> = {
  "1": "الأول",
  "2": "الثاني",
  "3": "الثالث",
  "4": "الرابع",
  "5": "الخامس",
  "6": "السادس"
};

const NO_LATEX_DIRECTIVE = "\n\n**تنبيه حاسم للرندرة والتحرير:** يمنع منعاً باتاً تحت أي ظرف من الظروف استخدام أي أكواد LaTeX أو رموز رياضية معقدة أو كتابة تعبيرات محاطة بعلامات الدولار ($ أو $$). يجب كتابة كافة التعبيرات والمسائل والمعادلات والترقيمات والكسور كأرقام ونصوص عربية عادية مباشرة تماماً (على سبيل المثال: اكتب 'زائد' أو 'ضرب' أو الرموز التقليدية المبسطة +، -، =، × دون أي لغة برمجية رياضية أو إشارات LaTeX تفادياً للمشاكل البصرية).";

const USER_STYLE_DIRECTIVE = "\n\n**أسلوب وتنسيق صياغة النصوص (شرط حاسم للغاية لتجنب الإطالة وتحسين الفهم البصري ومساعدة الأستاذ):**\n1. **جمل قصيرة جداً ومركزة:** تجنب نهائياً الفقرات الطويلة أو النصوص الإنشائية المسترسلة. الأستاذ لا يقرأ النصوص الطويلة.\n2. **استعمال الأيقونات والرموز التعبيرية (Emojis):** استخدم أيقونات ورموز بصرية معبرة (مثل: 🎯، ⚡️، 📝، 💡، 👥، 🔄، 🎨) في بداية كل نقطة أو خلية لتبسيط القراءة وجذب الانتباه الفوري.\n3. **فوائد وتوجيهات عملية مباشرة:** ركز على الخطوات الإجرائية والمقاصد البيداغوجية والفوائد الفنية المباشرة المصحوبة بنقاط وعلامات واضحة بدلاً من الشرح النظري المسهب.\n4. **جداول ومنظمات بصرية:** صمم المحتويات والجذاذات والخطوات داخل جداول ماركداون واضحة أو لوائح نقطية شديدة السهولة وبسيطة التصفح.";

// Fallback educational static contents in case Gemini API is not configured or fails
const getFallbackContent = (type: string, title: string, subject: string, level: string, schoolType: string, template: string = 'tariq') => {
  const sLabel = subjectLabels[subject] || subject;
  const lLabel = levelLabels[level] || level;
  const stLabel = schoolType === 'pioneer' ? "مدرسة رائدة" : "مدرسة عادية";
  
  const header = `### جذاذة تربوية ومحتوى تجريبي (نموذج احتياطي)
**المادة:** ${sLabel} | **المستوى:** ${lLabel} ابتدائي | **نوع المؤسسة:** ${stLabel}
**عنوان النشاط / الدرس:** ${title}
***`;

  if (type === 'jadada') {
    if (template === 'french_lang') {
      return `${header}
### FICHE PÉDAGOGIQUE (Modèle Français Actif - Cadre Méthodologique)

| Métadonnées | Détails du plan de la séance |
| :--- | :--- |
| **Thème** | La vie scolaire et environnement relationnel |
| **Activité** | Communication et Actes de langage (CoAL) |
| **Intitulé / Leçon** | ${title} |
| **Supports didactiques** | Livret de l'élève, supports visuels grand format, cartes-mots, objets réels |
| **Durée & Séances** | 4 séances de 30 minutes chacune (Semaine 2 : Étape d'évaluation et consolidation) |

#### [1] Objectifs d'apprentissage
* **Objectif communicatif 1 :** S'exprimer clairement et de façon autonome sur le sujet de la leçon : "${title}".
* **Objectif communicatif 2 :** Comprendre les énoncés oraux formulés par l'enseignant et ses pairs, et interagir efficacement.

---

#### [2] Processus d'enseignement / apprentissage (Activités et Modalités)

| Séance / Étape | Activités de l'enseignant(e) | Activités de l'élève | Modalités |
| :--- | :--- | :--- | :--- |
| **Mise en train & Rituels** | • Propose des énigmes ou fait chanter une comptine liée au thème.<br>• Dirige la prise de parole spontanée des élèves. | • Chante, répond aux énigmes.<br>• S'exprime librement et réactive ses acquis. | Travail collectif / de groupe |
| **Séance 2 : Évaluation et Réinvestissement** | • Fait observer les illustrations de la leçon dans le livret.<br>• Pose des questions guidées pour faire anticiper le sens :<br>1. *Quels sont les personnages ?*<br>2. *Où sont-ils ? Que font-ils ?*<br>• Présente une grille d'évaluation formative. | • Observe les images attentivement.<br>• Formule des phrases simples et correctes pour répondre aux questions.<br>• S'auto-évalue selon les critères de prononciation. | Travail individuel et collectif |
| **Régulation & Soutien immédiat** | • Relève les difficultés de prononciation ou de structure syntaxique.<br>• Met en place des micros-jeux de rôle pour les élèves en difficulté. | • Identifie ses erreurs orales.<br>• Répète les structures correctes et participe activement aux jeux. | Travail en petits groupes (Tarma) |
`;
    }

    if (template === 'math_concept') {
      return `${header}
### جذاذة تربوية نموذجية (مادة الرياضيات وتخطيط بناء المفهوم)

| ترويسة الجذاذة | الجدول التعاوني الموحد والمخطط |
| :--- | :--- |
| **المستوى الدراسي** | ${lLabel} ابتدائي |
| **المكوّن والوحدة** | الرياضيات والعلوم - الوحدة الديداكتيكية |
| **عنوان الدرس** | ${title} |
| **المعينات والوسائل** | بطاقات الحساب الذهني، كراسة التلميذ، أشرطة قياس، مجسمات هندسية ملموسة |
| **الأهداف التعلمية** | • بناء المفهوم الرياضي لـ ${title} بطرق حسية ومناولة مباشرة.<br>• التمكن من استعمال القواعد وتوظيفها بنجاح في مسائل واقعية. |

---

#### تدبير الأنشطة التعليمية التعلمية (الحصتان الأولى والثانية)

| مراحل الدرس ومحطاته الكبرى | سير الأنشطة وبناء المفهوم (أنشطة المدرس وتوجيهاته) | تفاعل المتعلمين والعمل الفردي والجماعي | التقويم والتدخل المدمج |
| :--- | :--- | :--- | :--- |
| **الحصة الأولى: بناء المفهوم** | • **حساب ذهني:** عرض بطاقات مكملات الأعداد وتكليف التلاميذ بكتابة الأجوبة سريعا بلغتهم المألوفة.<br>• **تقويم تشخيصي:** إيجاد المتطلبات السابقة وصياغتها.<br>• **عرض الوضعية الديداكتيكية:** تقديم وضعية مشكلة ملموسة من محيط المتعلم تتطلب مهارة ${title}. | • ينجز المتعلمون الحساب الذهني باستعمال الألواح بنشاط.<br>• يلاحظون الوضعية ويبثون فرضيات الحل المقترحة ثنائيًا. | ملاحظة أدوات المناولة لفرز التلاميذ المتعثرين ومساعدتهم. |
| **التعاقد والعمل الديداكتيكي** | • **التعاقد الديداكتيكي:** شرح المطلوب وتوزيع أدوات العمل والمناولة الحسية.<br>• **الفعل والصياغة:** ترك مسافة زمنية كافية ليبحث المتعلم بمفرده عن الحل ويكتبه.<br>• **التداول والتقاسم:** دعوة المجموعات لعرض النتائج على السبورة ومناقشتها بمرونة والاتفاق على حل رياضي. | • يتقيد المتعلم بشروط التعاقد والزمن المحدد.<br>• يبحث عن الحل بمفرده (صيغة فردية).<br>• يعرض مقرر كل مجموعة حلهم ويدافع عنه مبرهنًا للقسم. | رصد الأخطاء العشوائية وتحويلها إلى رافعة للفهم الجماعي في الصبورة. |
| **البنية والمأسسة** | • تنظيم خلاصة الدرس مع التلاميذ وكتابة القاعدة المفاهيمية باللغة العربية بوضوح بغير معقدات. | • تدوين القواعد المفتاحية وخلاصة المأسسة في الدفاتر المعدة لذلك. | تقويم فوري للمستفاد الحاصل. |
| **الحصة الثانية: الترريض** | • **وضعية الترريض:** طرح تمارين تطبيقية لحل وضعيات مشكلة مشابهة لتعزيز الفهم وتوطين التطبيقات في أذهانهم. | • ينجز التلميذ بمفرده التمارين المقترحة في كراسته. • يفسر طريقته في الحل مقارنة بالنموذج. | دعم فوري مخصص وتحديد لوائح المتعثرين لإعادة البناء عند اللزوم. |
`;
    }

    // Default or 'arabic_reading'
    return `${header}
### جذاذة بيداغوجية نموذجية (مادة اللغة العربية - مكون القراءة والنصوص القرائية)

| الترويسة المنهجية | عناصر تخطيط الجذاذة |
| :--- | :--- |
| **المستوى الدراسي** | ${lLabel} ابتدائي |
| **المكون والفئة** | القراءة والفهم - النص الوظيفي |
| **الموضوع / الدرس** | ${title} |
| **المراجع المعتمدة** | كتابي في اللغة العربية / مفيد في اللغة العربية |
| **الأهداف القرائية** | • قراءة النص قراءة سليمة ومعبرة ومراعية لعلامات الترقيم والوصل الأصيل.<br>• استثمار استراتيجيات الفهم (خريطة الكلمة، شبكة المفردات) لولوج دلالات الدرس. |

---

#### تخطيط الحصتين الديداكتيكيتين (الحصة 3 والقراءة الوظيفية 4)

| محطات الحصة ومراحل الدرس | تدبير الأنشطة التعليمية التعلمية (ممارسات المدرس للتوجيه) | أنشطة المتعلمين وتفاعلهم البيداغوجي المأمول | التدخل التقويمي والملاحظات |
| :--- | :--- | :--- | :--- |
| **الحصة 3: وضعية الانطلاق** | • **الكلمات البصرية:** عرض وقراءة لوحة الكلمات البصرية المقررة لهذا الأسبوع وتكرارها جماعيًا.<br>• **القراءة المشتركة:** تسميع نص قصير مشترك مرتبط بسياق الطفل.<br>• **التمهيد:** إثارة انتباه التلاميذ بوثيقة بصرية أو تساؤل يحفز الملاحظة والتوقع. | • يقرأ المتعلم الكلمات البصرية بطلاقة وضبط للجر والمخارج.<br>• يتفاعل مع أسئلة التمهيد ويقترح فرضيات وموضوع الدرس. | تقويم مدى فاعلية المتعثرين في نطق مخارج الأصوات المعقدة فوراً. |
| **القراءة والفهم** | • **القراءة النموذجية:** تسميع النص بوضوح مع معايير التنغيم والإشارة.<br>• **القراءات الفردية:** توجيه قراءات التلاميذ جماعية وثنائية وفردية متدرجة بصوت مسموع.<br>• **استراتيجية شبكة المفردات:** تكليف التلاميذ ببناء شبكة مفردات درس "${title}". | • يستمع بإنصات ويهمس متابعًا بالإصبع.<br>• يقرأ النص مراعبًا مخارج الحروف وقواعد الوصل الحقيقية.<br>• يبني خريطة الكلمة ويفسر معانيها بمرادفات واضحة. | تصحيح الأخطاء اللغوية والنحوية في الحين وبشكل جماعي ودي وداعم. |
| **الحصة 4: وضعية الانطلاق والاستثمار** | • إعادة قراءة الكلمات البصرية واستحضار ملخص مضامين النص المقروء سابقا عبر تساؤلات متبادلة.<br>• قراءة مجزأة من النص من طرف المتعلمين ذوي مستويات تحصيل متوسطة ومتعثرة.<br>• **الاستثمار:** صياغة وضعيات إدماج سريعة لاستخلاص المعنى القيمي للنص المكتوب. | • يعيد صياغة الفكرة العامة للنص بأسلوبه الخاص المنسق.<br>• يقرأ بطلاقة تضمن الفهم الحقيقي للعبارات.<br>• يعبر عن رأيه في مواقف النص ويحدد قيمه الأخلاقية المكتسبة. | تقويم الاستيعاب الكامل عبر أسئلة الفهم العميقة والمباشرة. |
`;
  } else if (type === 'exercises') {
    return `${header}
#### تمارين تدعيمية بيداغوجية خاصة بدرس: ${title}

##### التمرين الأول (تثبيت الفهم - 4 نقاط)
* حدد الجواب الصحيح مما يلي:
  - [  ] خيار أول ملائم للمكتسبات الأساسية.
  - [  ] خيار ثان يحقق الفهم المباشر.

##### التمرين الثاني (مراعاة الفروق الفردية - 8 نقاط)
* صل المفهوم بما يناسبه لتبسيط الفهم:
  - مفهوم أول ───> المناولة والمشاهدة التفاعلية
  - مفهوم ثان ───> تدريب بالفارقية البيداغوجية

##### التمرين الثالث (وضعية ملموسة - 8 نقاط)
* وضعية قصيرة تتلاءم ومستوى السنة ${lLabel} ابتدائي للعمل بالمجموعات والتعلم الذاتي.
`;
  } else if (type === 'exam') {
    return `${header}
#### فرض المراقبة المستمرة لمستوى ${lLabel} ابتدائي
**الموضوع:** ${title}

##### المكون الأول: الفهم السريع والتعرف المباشر (6 نقاط)
* أجب بعبارات مبسطة وتفاعلية حول موضوع ${title}.

##### المكون الثاني: الاستدلال والوضعية المشكلة (8 نقاط)
* حل وضعية ديداكتيكية ملموسة تعتمد على الملاحظة والمناولة العقلية.

##### المكون الثالث: الاستثمار والإنتاج (6 نقاط)
* توصيات لدعم المتعثرين بالمعالجة والتقييم التكويني المستمر.
`;
  } else if (type === 'mindmap') {
    let mockJson = "";
    let descText = "";

    if (template === 'tariq') {
      descText = `
1. **نموذج دعم طارق (المقاربة العلاجية والتعلمات الأساس):**
- **العقدة المركزية:** ${title}
- **الأهداف (Objectives):** تثبيت الكفايات الأساسية.
- **افتتاح الحصة:** تهيئة وجدانية وبدء الانطلاق.
- **نشاط اعتيادي (Routine):** تفاعل طلاقة الحساب والتهجئة.
- **النشاط الرئيسي:** نمذجة الدرس الصريح وممارساته.
- **نشاط اللعبة:** التعلم النشط باللعب الهادف.
- **اختتام الحصة:** الدعم الفوري والتقييم المستمر.`;
      mockJson = `{
  "id": "root",
  "label": "${title}",
  "description": "برنامج الدعم طارق - السنة الدراسية 2025/2026",
  "children": [
    { "id": "obj", "label": "الأهداف (Objectives)", "description": "تثبيت المفاهيم والتعلمات الأساس" },
    { "id": "opening", "label": "افتتاح الحصة", "description": "تهيئة الأذهان وبناء رغبة التعلم" },
    { "id": "routine", "label": "نشاط اعتيادي (Routine)", "description": "تنشيط الطلاقة والدقة الذهنية" },
    { "id": "main", "label": "النشاط الرئيسي", "description": "النمذجة والممارسة الموجهة والمستقلة" },
    { "id": "game", "label": "نشاط اللعبة", "description": "اللعب التربوي في مجموعات صغيرة" },
    { "id": "closing", "label": "اختتام الحصة (Closing)", "description": "تقييم تحصيلي ودعم فوري بالتكامل" }
  ]
}`;
    } else if (template === 'french') {
      descText = `
1. **Modèle de Carte Mentale - Français (Apprentissage Actif) :**
- **Nœud central :** ${title}
- **Objectifs de la Séance :** Visée communicative de la séance de français.
- **Activité 1 : Découverte :** Observation d'images et prise de parole initiale.
- **Activité 2 : Structuration :** Exercices guidés et formalisation de la règle.
- **Activité 3 : Consolidation :** Jeux de langage en petits groupes.
- **Bilan & Remédiation :** Diagnostics et soutien immédiat différencié.`;
      mockJson = `{
  "id": "root",
  "label": "${title}",
  "description": "Carte Mentale [Français] - Maroc",
  "children": [
    { "id": "obj", "label": "Objectifs de la Séance", "description": "Compétences clés formulées" },
    { "id": "act1", "label": "Activité 1 : Découverte", "description": "Observation, détection et écoute" },
    { "id": "act2", "label": "Activité 2 : Structuration", "description": "Intégration guidée de la notion" },
    { "id": "act3", "label": "Activité 3 : Consolidation", "description": "Productivité orale et jeux interactifs" },
    { "id": "bilan", "label": "Bilan & Remédiation", "description": "Dépistage des erreurs et soutien direct" }
  ]
}`;
    } else {
      descText = `
1. **الخطاطة المنهجية العامة (مقررات المنهاج العام):**
- **العقدة المركزية:** ${title}
- **الأهداف التربوية:** أهداف السلوك والمعرفة بالموضوع.
- **1 - نشاط اعتيادي:** قراءة الكلمات البصرية وتنمية الطلاقة.
- **2 - المعجم:** خريطة وشبكة مفردات الدرس وثراؤه اللغوي.
- **3 - استماع وتحدث:** الملاحظة والتوقع والمحتوى السماعي.
- **4 - القراءة والفهم:** تفصيل القراءة والتطبيقات الدلالية.
- **5 - اختتام الحصة:** الدعم والممارسات الختامية وتدوين الخلاصات.`;
      mockJson = `{
  "id": "root",
  "label": "${title}",
  "description": "الخطاطة المنهجية العامة للدرس",
  "children": [
    { "id": "obj", "label": "الأهداف التربوية", "description": "الأهداف الإجرائية المتكاملة" },
    { "id": "routine", "label": "1 - نشاط اعتيادي", "description": "الطلاقة وقراءة الفهم الصامت البادئ" },
    { "id": "vocab", "label": "2 - التملّك والمعجم", "description": "بناء المفردات وخرائط المعاني" },
    { "id": "listening", "label": "3 - استماع وتحدث", "description": "فهم السماع والملاحظة البصرية الاستكشافية" },
    { "id": "reading", "label": "4 - القراءة والفهم", "description": "القراءة النموذجية والتحليل الهادف" },
    { "id": "closing", "label": "5 - اختتام الحصة", "description": "تقييم نهائي والتحفيز الذاتي بالمنزل" }
  ]
}`;
    }

    return `${header}
#### خطاطة ذهنية تصورية لـ: ${title}
${descText}

##### [ب] الكود الهيكلي للتوليد:
\`\`\`json
${mockJson}
\`\`\`
`;
  } else {
    return `${header}
#### ملخص درس متكامل: ${title}

##### تمهيد ووضعية انطلاق مشوقة:
نثير فضول المتعلمين الصغار بسؤال وجيه حول موضوع "${title}" لجذب اهتمامهم وتنشيط المكتسبات.
`;
  }
};

// --- API ENDPOINTS ---

// EndPoint: Generate Jadada
app.post("/api/generate-jadada", async (req, res) => {
  const { title, subject, level, schoolType, template } = req.body;
  if (!title) return res.status(400).json({ status: "error", message: "عنوان الدرس مطلوب" });

  const sText = subjectLabels[subject] || subject;
  const lText = levelLabels[level] || level;
  const stText = schoolType === 'pioneer' 
    ? "المدرسة الرائدة (تعتمد مقاربة التدريس وفق المستوى المناسب TaRL والتدريس الصريح/pédagogie explicite والبطاقات التفاعلية والتعلمات الأساس)" 
    : "المدرسة العادية الطريقة التقليدية القياسية";

  // Auto-detect template based on settings if not explicitly selected
  let activeTemplate = template;
  if (!activeTemplate) {
    if (subject === 'french') {
      activeTemplate = 'french_lang';
    } else if (subject === 'math') {
      activeTemplate = 'math_concept';
    } else {
      activeTemplate = 'arabic_reading';
    }
  }

  let pioneerInstructions = "";
  if (schoolType === 'pioneer') {
    pioneerInstructions = `
ملاحظة هامة وحاسمة: المؤسسة عبارة عن "مدرسة رائدة (École Pionnière)" تتبنى استراتيجيات التدريس الصريح (Pédagogie Explicite) ومقاربة التدريس وفق المستوى المناسب (TaRL):
1. الالتزام الصارم بمراحل التدريس الصريح الثلاثة داخل جدول تخطيط التدبير المنهجي:
   - **النمذجة (Modeling / Je fais - الأستاذ ينمذج ويشرح بصوت عالي):** يقوم الأستاذ ببناء المفهوم بحضور الألواح والوسائط وشرح صريح للخطوات والآليات أمام أنظار الجميع.
   - **الممارسة الموجهة (Guided practice / Nous faisons - ممارسة موجهة معاً):** يتعاون التلاميذ ثنائياً أو في مجموعات مع تنشيط وتوجيه مستمر ومحفز من الأستاذ لتقديم تغذية راجعة فورية.
   - **الممارسة المستقلة (Independent practice / Vous faites - ممارسة مستقلة):** يشتغل التلميذ بمفرده وبشكل فردي ومستقل تماماً لترسيخ التعلمات والتمكن الشخصي.
2. توجيه الأنشطة تماماً للتمركز حول "المهارات والتعلمات الأساسية (Core skills)" والتدرج من البساطة للتمكين وبناء القدرات الذاتية للمتعلمين بفعالية.
3. التضمين الدائم للمناولة الملموسة والبطاقات التفاعلية لتفعيل التعلم الحركي والبصري.
`;
  }

  let templatePromptPart = "";
  let systemInstruction = "";

  if (activeTemplate === 'french_lang') {
    systemInstruction = "You are an expert Moroccan primary education inspector. You design and generate state-of-the-art French lesson plans (Fiche Pédagogique - Cadre de Français) conforming with official standards in French language. All generated text must be in premium, pedagogical French.";
    templatePromptPart = `
Generate a highly detailed, professional, and directly printable French lesson plan (Fiche Pédagogique) based on the official Moroccan Ministry of National Education curriculum. 
You must structure the lesson plan strictly using Markdown tables for optimal reading and alignment.

It must contain exactly:

1. **Tableau 1 : Métadonnées et Cadre Pédagogique (Header Table)**:
   - Thème & Activité / Theme & Activity type conforming to level
   - Intitulé de la leçon / Lesson Title: "${title}"
   - Niveau scolaire / Level: ${lText}
   - Context / Context educational system: ${schoolType === 'pioneer' ? "École de Pionniers (Explicit teaching / TaRL)" : "École Standard / Classique"}
   - Compétences visées / Targeted Competencies: (Formulate high-level pedagogic competencies)
   - Objectifs d'apprentissage / Specific Learning Objectives: (Smart, clear, and actionable objectives)
   - Prérequis / Prior Learnings & Prerequisites: (Specify past lessons and structures needed)
   - Supports didactiques / Materials & Resources: (Livret de l'élève, images de découverte, ardoises, flashcards, objects, etc.)
   - Durée / Duration: (Conforming with Moroccan standards)

2. **Tableau 2 : Déroulement Enseignement - Apprentissage (Instructional Delivery Table)**:
   You must structure this table with these exact columns:
   | Séance / Étape | Activités de l'enseignant(e) (Consignes et Méthodes) | Activités de l'élève (Actions et Productions) | Évaluation formative et Soutien immédiat (Remédiation) |
   
   Ensure you detail the following rows:
   - **Mise en train & Situation de départ (Warm-up & Engaging Starting Situation):** Trigger interest connected to "${title}", check prerequisites, and prompt with an active discovery question.
   - **Séance/Phase 1: Découverte & Modélisation (Discovery & Modeling / Je fais):** If Pioneer, use complete explicit modeling (Modeling step-by-step). If standard, use interactive constructivist discovery. Explain the concepts of "${title}" clearly.
   - **Séance/Phase 2: Mutilation & Pratique guidée (Guided Practice / Nous faisons):** Direct collaborative group exercises, correcting mistakes immediately via instant formative loops.
   - **Séance/Phase 3: Pratique Autonome (Independent Practice / Vous faites):** Individual work where students solve application tasks in their booklet or on slates.
   - **Évaluation formative, Régulation & Remédiation (Remediation & Diagnostic support):** Formulate concrete remedial activities for students with learning gaps and prompt actions to address persistent misconceptions.
`;
  } else if (activeTemplate === 'math_concept') {
    systemInstruction = "أنت مفتش تربوي مغربي ومصمم ديداكتيكي متميز في تدريس مادة الرياضيات والعلوم بالطور الابتدائي. تكتب بلغة عربية فصحى دقيقة وبنيوية بالكامل.";
    templatePromptPart = `
قم بصياغة جذاذة رياضيات نموذجية احترافية متكاملة مستوحاة من التوجيهات الرسمية للمنهاج المغربي المحدث ومعدة للاستخدام المباشر والطباعة الفورية.
يجب هيكلة الجذاذة بالكامل داخل جداول ماركداون واضحة وبالمصطلحات المغربية المعتمدة رسمياً دون تداخل أو تعقيد.

يجب أن تحتوى الجذاذة على ما يلي:

1. **الجدول الأول: المحددات البيداغوجية والترويسة والوسائل (Table 1: Card Meta-data)**
   يجب أن يتضمن الأسطر التالية ببيان دقيق:
   - المادة والمكون / عنوان الدرس: "${title}"
   - المستوى الدراسي والخصائص: ${lText}
   - سياق المؤسسة: ${schoolType === 'pioneer' ? "مؤسسات الريادة (التدريس الصريح وبناء المهارات الأساسية)" : "مدرسة عمومية قياسية"}
   - الكفايات المستهدفة: (صياغة الكفاية الرياضية الكبرى بدقة علمية)
   - الأهداف التعلمية الإجرائية: (رسم أهداف إجرائية ذكية وعملية للدرس)
   - التعلمات القبلية / المكتسبات السابقة للاستحضار: (تحديد الدروس والمهام الرياضية السابقة الضرورية لبناء مفهوم "${title}")
   - المعينات والوسائل الديداكتيكية اللازمة: (بطاقات تفريدية، الألواح، مجسمات هندسية ملموسة، كراسة المتعلم، أدوات القياس)

2. **الجدول الثاني: تدبير الأنشطة وصناعة المفهوم والترويض (Table 2: Activity Flow & Methods)**
   يجب صياغة جدول تدبير الحصص بأعمدة تخصصية حاسمة:
   | محطة الدرس ومراحل الإنجاز | وضعية الأنشطة وتوجيهات الأستاذ(ة) (السيناريو والمهام) | تفاعل المتعلمين والإنتاج المنتظر (العمل والأفعال البصرية) | التقويم التكويني والدعم الفوري والمعالجة المدمجة |
   
   يجب أن تفصل الأسطر التالية بالترتيب المنهجي المعتمد:
   - **التمهيد وحساب ذهني سريع (الحصة الأولى):** تحفيز الحساب السريع بالبطاقات وعبر الألواح وتفعيل الانتباه لربط المكتسبات.
   - **وضعية الانطلاق والتقويم التشخيصي:** طرح وضعية ملموسة مشكلة ومحفزة مرتبطة بـ "${title}" قريبة من واقع المتعلم وتشخيص مكتسباته القبلية.
   - **أنشطة بناء المفهوم ونمذجة الأستاذ(ة):** (النمذجة - Je fais) الأستاذ ينمذج بناء المفهوم وقواعده بصوت واضح وعبر المناولة الحسية المفهومة للجميع.
   - **الممارسة الموجهة والمناولة المشتركة:** (الممارسة الموجهة - Nous faisons) أنشطة وتطبيقات في مجموعات صغيرة أو ثنائيات بمساعدة وتغذية راجعة فورية من الأستاذ لتخطي اللبس.
   - **الترريض والممارسة المستقلة (الحصة الثانية):** (الممارسة المستقلة - Vous faites) ينجز التلاميذ بشكل معزول وفردي في كراساتهم تطبيقات واضحة لتثبيت وإقرار مفهوم "${title}".
   - **التقويم التكويني وتتبع الثغرات ومحطة الدعم والمعالجة:** (المعالجة والتمايز) رصد الأخطاء الشائعة في حل التمرين وصياغة أنشطة معالجة مدمجة متميزة فورية للمتعثرين لتمكين كامل للقسم.
`;
  } else {
    systemInstruction = "أنت أفضل مساعد ذكاء اصطناعي ومفتش تربوي متميز لمعلمي اللغة العربية بالتعليم الابتدائي المغربي. تتقن صياغة جذاذات القراءة الوظيفية والنصوص والأنشطة اللغوية بأسلوب بيداغوجي رفيع.";
    templatePromptPart = `
قم بصياغة جذاذة بيداغوجية احترافية، متميزة، وجاهزة للطباعة والعمل المباشر داخل الفصل لمكون اللغة العربية ومستخرجة تماشياً مع المنهاج الوطني المغربي بأسلوب مميز رسمي ولغة راقية رفيعة.
يجب هيكلة الجذاذة بالكامل داخل جداول ماركداون واضحة وبالمصطلحات المغربية المعتمدة رسمياً دون تداخل أو تعقيد.

يجب أن تحتوى الجذاذة على ما يلي:

1. **الجدول الأول: محددات التخطيط والترويسة (Table 1: Meta-data & Planning Setup)**
   يجب أن يتضمن الأسطر التالية ببيان دقيق:
   - المادة والمكون / عنوان الدرس: "${title}"
   - المستوى الدراسي والخصائص: ${lText}
   - سياق المؤسسة الحالي: ${schoolType === 'pioneer' ? "مؤسسة ريادة (التركيز على التعلمات الأساس بأدوات تفعيلة وتدريس صريح)" : "مدرسة عمومية معتادة"}
   - الكفايات المستهدفة: (صياغة كفايات إقراء وتعبئة اللسان واللغة بدقة بيداغوجية)
   - الأهداف التعلمية الإجرائية المحددة: (وضع أهداف إجرائية صريحة للقراءة والاستيعاب اللغوي)
   - التعلمات القبلية والمكتسبات السابقة الملائمة: (الوصل مع الدروس اللغوية والكلمات المدروسة سابقاً)
   - المعينات والمراجع البيداغوجية المعتمدة: (كراسة المتعلم، لوحات الكلمات البصرية، النصوص المشتركة، أشرطة تسجيل، الموارد الرقمية)

2. **الجدول الثاني: السيناريو البيداغوجي وتدبير حصص التعلم والطلاقة (Table 2: Scenario Flow)**
   يجب هيلكة الجدول بأعمدته التنظيمية الاحترافية:
   | مراحل الحصة وبناء الدرس | وضعية الأنشطة وممارسات الأستاذ(ة) بالتفصيل | أنشطة المتعلمين وتفاعلهم البيداغوجي والإنتاج | التقويم والدعم المدمج وخطة المعالجة الفورية |
   
   يجب تفصيل الأسطر التالية بشكل دقيق وشامل:
   - **وضعية الانطلاق والتمهيد القرائي:** قراءة جماعية للكلمات البصرية المقررة لهذا الأسبوع، تسميع نص القراءة المشتركة المحفزة، وتمهيد جذاب لدرس "${title}" وملاحظة صور الدرس وربطها بالتوقعات السليمة.
   - **القرءة والنمذجة الصوتية (قراءة الأستاذ):** (النمذجة - Je fais) قراءة جهرية معبرة وممتعة تراعي مخارج الحروف والنغمة والترتيل المنهجي، وتوضيح طريقة التلفظ السليمة للجميع.
   - **الممارسة الموجهة والقراءات الجماعية:** (الممارسة الموجهة - Nous faisons) مشاركة التلاميذ قراءة ثنائية وفقرات متدرجة لبناء طلاقة اللسان لدرس "${title}"، والشرح البيداغوجي باستراتيجيات شبكة المفردات وتوضيح الكلمة وخارطتها.
   - **الممارسة المستقلة وتحليل المعاني:** (الممارسة المستقلة - Vous faites) قراءات صامتة وفردية يتبعها الإجابة الفردية على أسئلة الفهم والتحليل واستخلاص المعنى القيمي للنص بوعي تلميذ الابتدائي.
   - **تقويم القراءة التكويني والدعم والمعالجة المدمجة:** وضع خطة مباشرة لرصد الأخطاء الشائعة (مثل تراكب المقاطع، الخلط بين الحروف المتقاربة) وتطبيق تقنيات دعم فورية لتمكين التلاميذ المتعثرين من الطلاقة بيسر.
`;
  }

  const prompt = `أنت مفتش تربوي خبير وموجه بوزارة التربية الوطنية المغربية.
قم بإنشاء جذاذة تربوية احترافية نموذجية ومفصلة متكاملة للدرس الحالي بأسلوب غاية في الرقي، الدقة، والوضوح، لكي يقرأها المدرس ويطبعها بشكل فوري ومستوفية لشروط المنهاج الرسمي بفعالية:
- عنوان الدرس: ${title}
- المادة والمكون: ${sText}
- المستوى الدراسي: ${lText} ابتدائي
- نظام التعلم للمؤسسة: ${stText}
${pioneerInstructions}

${templatePromptPart}

اجعل الجذاذة والجدول بتنسيق ماركداون (Markdown) رائع ومقروء جداً، منظم للغاية مع علامات واضحة، تفاصيل تربوية ثرية، لتكون ذات قيمة بيداغوجية رفيعة للأستاذ المغربي في فصله الدراسي.`;

  if (!ai) {
    return res.json({ result: getFallbackContent('jadada', title, subject, level, schoolType, activeTemplate) });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE,
      config: {
        systemInstruction: systemInstruction + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE
      }
    });
    res.json({ result: response.text });
  } catch (error) {
    console.error("Gemini call failed for Jadzada, fallback used.", error);
    res.json({ result: getFallbackContent('jadada', title, subject, level, schoolType, activeTemplate), isFallback: true });
  }
});

// EndPoint: Generate Exercises
app.post("/api/generate-exercises", async (req, res) => {
  const { title, subject, level, schoolType } = req.body;
  if (!title) return res.status(400).json({ status: "error", message: "عنوان الدرس مطلوب" });

  const sText = subjectLabels[subject] || subject;
  const lText = levelLabels[level] || level;

  let exerciseInstructions = "";
  if (schoolType === 'pioneer') {
    exerciseInstructions = `
بما أن المتعلم يدرس في "المدرسة الرائدة (Pioneer School)"، يرجى بالضرورة صياغة سلسلة التمارين وفق المعايير والتوجهات الديداكتيكية التالية:
- أن تكون التمارين "تفاعلية، قصيرة، ومباشرة للغاية (أنشطة قصيرة ومتدرجة)" لتجنب إحباط المتعلمين أو نفورهم.
- اعتماد مبدأ "المناولة واللمس والملموس (manipulation)" وإنجاز الحساب أو بناء المفاهيم الحركية والبصرية (مثل ربط، شطب، تلوين، استخدام الألواح والبطاقات).
- مراعاة "المقاربة الفارقية والتمايز (différenciation / différenciation pédagogique)" بوضوح مبرز (تقسيم التمارين لتناسب مستويات مختلفة من التحصيل: متمكن، متوسط، متعثر).
- وضع أهداف دقيقة ومحددة بوضوح لكل تمرين (objectifs précis) مع إشارة إلى "مراحل التعلم (phases d’apprentissage)".
- التركيز الشديد على الكفايات والتعلمات الأساس (Core skills / التعلمات الأساس).
- تفعيل "التقويم التكويني (évaluation formative)" المستمر مع دمج إشارات سريعة لكيفية "الدعم والمعالجة الفورية المدمجة (remédiation)".
- صياغة أنشطة ملائمة لـ "العمل الجماعي والتعاوني (travail collaboratif)" والتعلم الذاتي النشط.
`;
  } else {
    exerciseInstructions = `
صمم سلسلة التمارين لتتضمن:
1. تمارين بسيطة في الفهم والاسترجاع (للتلاميذ المتعثرين لتمكينهم من المفهوم).
2. تمارين تطبيقية متوسطة مستوحاة من البيئة اليومية للطفل في المغرب.
3. تمرين متقدم أو وضعية مركبة بسيطة للمتميزين لتدريب حس التحليل والإنتاج.
`;
  }

  const prompt = `أنت أستاذ مغربي خبير وبناء للتقويمات المدرسية الممتعة. قم بإنشاء سلسلة تمارين تطبيقية ودعم تربوي متوافقة تماما مع مستوى المتعلمين لدرس:
- العنوان: ${title}
- المادة: ${sText}
- المستوى: ${lText} ابتدائي 
- نوع المؤسسة: ${schoolType === 'pioneer' ? 'المدرسة الرائدة' : 'مدرسة عمومية عادية'}
${exerciseInstructions}

يجب تقديم عناصر الإجابة والحلول النموذجية المقترحة لكل دقة مع مقترح لتوزيع النقط (سلم التنقيط).
نسق في Markdown مميز وواضح جدا ليسهل نسخ التمارين وتعديلها وطباعتها برصانة ووزن إرشادي رائق الأثر.`;

  if (!ai) {
    return res.json({ result: getFallbackContent('exercises', title, subject, level, schoolType) });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE,
      config: {
        systemInstruction: "أنت خبير في التقييم والتعليم الابتدائي المغربي. تصوغ سلاسل تمارين وتطبيقات تناسب المرحلة السنية لطلاب الابتدائي بلغة عربية ونظام ممتاز." + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE
      }
    });
    res.json({ result: response.text });
  } catch (error) {
    res.json({ result: getFallbackContent('exercises', title, subject, level, schoolType), isFallback: true });
  }
});

// EndPoint: Generate Exam
app.post("/api/generate-exam", async (req, res) => {
  const { title, subject, level, schoolType } = req.body;
  if (!title) return res.status(400).json({ status: "error", message: "عنوان الدرس أو الوحدة مطلوب" });

  const sText = subjectLabels[subject] || subject;
  const lText = levelLabels[level] || level;

  let examInstructions = "";
  if (schoolType === 'pioneer') {
    examInstructions = `
بما أن المتعلم يدرس في "المدرسة الرائدة (Pioneer School)"، يجب إعادة مواءمة الاختبار ليركز على:
- أهداف بيداغوجية واضحة ومحددة بدقة (objectifs précis) قابلة للقياس والتقويم الفوري.
- أسئلة تفاعلية قصيرة ومتدرجة تقيس تملّك "التعلمات الأساس" والقدرة على "التعلم الذاتي".
- دمج بنود دقيقة حول الوضعيات الواقعية والملموسة التي تتطلب "المناولة والتحليل الحركي أو البصري (manipulation)".
- تذييل الاختبار بشبكة مخصصة لـ "التقويم التكويني (évaluation formative)" والتشخيص المستمر، مع وضع توجيهات للأستاذ تحدد خطة "الدعم والمعالجة (remédiation)" بالفارقية البيداغوجية تبعا لنتائج الامتحان.
`;
  }

  const prompt = `قم بإعداد نموذج فرض محروس واختبار للمراقبة المستمرة متكامل باللغة العربية حول وحدة أو درس: 
- موضوع الفرض: ${title}
- المادة: ${sText}
- المستوى الدراسي: ${lText} ابتدائي المغربي
- نوع المؤسسة: ${schoolType === 'pioneer' ? 'المدرسة الرائدة' : 'مدرسة عمومية عادية'}
${examInstructions}

اجعل الفرض يحتوي على:
1. ترويسة اختبارية رسمية أنيقة تتضمن خانة للاسم ومعدل المراقبة المستمرة.
2. المكون الأول: مهارات الفهم والاستذكار السريع (أسئلة مباشرة وأكمل بخيار).
3. المكون الثاني: مهارات التحليل والاستدلال المنهجي الموجه (رسم أو وضعية تطبيقية سلسة).
4. المكون الثالث: وضعية إدماجية بسيطة تتحدى التلاميذ وتوضح مكتسباتهم العميقة.
5. عناصر التصحيح التفصيلية مع شبكة تنقيط واضحة لكل تمرين ومكون.
6. توصيات بيداغوجية خاصة بالمعالجة للأستاذ تبرز الفارقية البيداغوجية في التمايز الداعم والدعم والمعالجة (remédiation).
التنسيق في ماركداون نظيف ومحترف جدا لتظهر الجداول والخطوات بأبهى صورة.`;

  if (!ai) {
    return res.json({ result: getFallbackContent('exam', title, subject, level, schoolType) });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE,
      config: {
        systemInstruction: "أنت معد امتحانات وفروض موحد لوزارة التربية الوطنية المغربية. تقدم نماذج فروض مع عناصر الإجابة بالتنقيط الدقيق متماشية مع الأطر البيداغوجية والتوجهات الرسمية." + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE
      }
    });
    res.json({ result: response.text });
  } catch (error) {
    res.json({ result: getFallbackContent('exam', title, subject, level, schoolType), isFallback: true });
  }
});

// EndPoint: Generate Lesson Outline
app.post("/api/generate-lesson", async (req, res) => {
  const { title, subject, level, schoolType } = req.body;
  if (!title) return res.status(400).json({ status: "error", message: "عنوان الدرس مطلوب" });

  const sText = subjectLabels[subject] || subject;
  const lText = levelLabels[level] || level;

  let lessonInstructions = "";
  if (schoolType === 'pioneer') {
    lessonInstructions = `
بما أن الدرس موجه لـ "المدرسة الرائدة (Pioneer School)":
- صمم الملخص ليعكس هيكل "التدريس الصريح (pédagogie explicite)" بمراحله الثلاث: النمذجة (Je fais)، الممارسة الموجهة (Nous faisons)، والممارسة المستقلة (Vous faites).
- إبراز "التعلمات الأساس" المفتاحية في الدرس بشكل مباشر وممركز جداً.
- توفير "وضعيات تعليمية تمهيدية تفاعلية" مستندة على "التعلم النشط والعمل بالمجموعات والتعاون (travail collaboratif) والتعلم الذاتي".
- تضمين أنشطة ديداكتيكية قصيرة وسريعة ومتدرجة الفهم، تحتوي على أفكار للمناولة (manipulation) بالألواح أو البطاقات.
- إبراز استراتيجيات التقويم التكويني المدمج (évaluation formative) وكيفية المعالجة والدعم الفوري (remédiation) لتثبيت التعلم الأساس.
`;
  } else {
    lessonInstructions = `
1. وضعية انطلاق استكشافية مثيرة للفضول أو قصة تربوية لربط الدرس بالواقع المغربي التفاعلي.
2. تفصيل وشرح محاور الدرس بشكل بسيط وميسر لذهن أطفال السنة ${lText} ابتدائي.
3. فقرة 'أستخلص / ما يجب حفظه' في نسق رصين لسهولة الكتابة في الدفتر.
4. نشاط 'أطبق معارفي' المنزلي لتعزيز المراجعة الذاتية.
`;
  }

  const prompt = `صمم خلاصة وملخص درس تربوي شامل، سهل الفهم ومحفز للبصر بخصوص:
- موضوع الدرس: ${title}
- المادة: ${sText}
- المستوى الدراسي: ${lText} ابتدائي بالمنهاج المغربي
- نوع المؤسسة: ${schoolType === 'pioneer' ? 'المدرسة الرائدة' : 'مدرسة عمومية عادية'}

${lessonInstructions}

الأسلوب مشوق وسلس بالماركداون الممتاز والرموز التعبيرية المناسبة للتشجيع.`;

  if (!ai) {
    return res.json({ result: getFallbackContent('lesson', title, subject, level, schoolType) });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE,
      config: {
        systemInstruction: "أنت خبير صياغة وملخصات الدروس ومؤلف ومعد كتب مدرسية مغربية لوزارة التربية الوطنية." + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE
      }
    });
    res.json({ result: response.text });
  } catch (error) {
    res.json({ result: getFallbackContent('lesson', title, subject, level, schoolType), isFallback: true });
  }
});

// EndPoint: Generate Mindmap (with direct JSON output parsing)
app.post("/api/generate-mindmap", async (req, res) => {
  const { title, subject, level, schoolType, template } = req.body;
  if (!title) return res.status(400).json({ status: "error", message: "عنوان الدرس مطلوب" });

  const sText = subjectLabels[subject] || subject;
  const lText = levelLabels[level] || level;

  // Choose a default template based on schoolType & subject if not provided
  let activeTemplate = template;
  if (!activeTemplate) {
    if (subject === 'french') {
      activeTemplate = 'french';
    } else if (schoolType === 'pioneer') {
      activeTemplate = 'tariq';
    } else {
      activeTemplate = 'general';
    }
  }

  let mindmapInstructions = "";
  if (activeTemplate === 'tariq') {
    mindmapInstructions = `
سيكون هيكل الخطاطة مبنياً بالكامل على نموذج "برنامج الدعم طارق (Tariq Support Program Model)" لوزارة التربية الوطنية المغربية لدمج الدعم التربوي. 
يجب أن يحتوي هيكل الشجرة المتولدة في الـ JSON (داخل children لـ root) على العقد الست التالية حصرياً لتطابق الصورة تماماً مع تفصيلها لكل عنوان درس:
1. "الأهداف (Objectives)": تصف القدرات والتعلمات الأساسية المستهدفة من الدرس لملاءمة مستويات التلاميذ.
2. "افتتاح الحصة": تصف تهيئة الأذهان وبناء الرغبة والوجدان للتلاميذ الصغار لبدء النشاط.
3. "نشاط اعتيادي (Routine)": تصف نشاط سريع ومحفز (مثال: الحساب الذهني السريع أو قراءة لوحة الحروف/الكلمات أو طلاقة القراءة).
4. "النشاط الرئيسي": تصف سير مراحل الدرس الديداكتيكية باعتماد التدريس الصريح والنمذجة (النمذجة/Je fais، الممارسة الموجهة/Nous faisons، الممارسة المستقلة/Vous faites).
5. "نشاط اللعبة": تصف لعبة تربوية تفاعلية مشوقة بالبطاقات أو الألواح لترسيخ التعلمات في مجموعات صغيرة.
6. "اختتام الحصة (Closing)": تصف التقويم التكويني السريع، رصد أخطاء المتعلمين وتقديم المعالجة والدعم الفوري والأنشطة الإثرائية.

اجعل الحقول "label" و"description" تصف هذه المراحل بنصوص تعليمية مناسبة تماماً لعنوان الدرس "${title}" والمادة "${sText}" والمستوى "${lText} ابتدائي".
`;
  } else if (activeTemplate === 'french') {
    mindmapInstructions = `
Le modèle de la carte mentale doit adopter strictement le format "Carte Mentale de Français" (Moroccan primary French curriculum).
Le nœud central (root) doit représenter la leçon "${title}".
Les nœuds enfants (children) doivent être formulés en langue française et comprendre obligatoirement les 5 sections d'apprentissage suivantes adaptées à la leçon :
1. "Objectifs de la Séance" (Définir clairement les compétences langagières et communicatives cibles).
2. "Activité 1 : Découverte" (Phase d'observation, d'écoute attentive, d'analyse à l'aide d'outils visuels ou textuels).
3. "Activité 2 : Structuration" (Conceptualisation des notions clés, modélisation de la règle, exercices écrits dirigés).
4. "Activité 3 : Consolidation" (Jeux de langage, production orale collaborative en équipes ou jeux de cartes interactifs).
5. "Bilan & Remédiation" (Évaluation formative instantanée, repérage des erreurs des apprenants en difficulté et soutien immédiat).

Formulez tous les labels et descriptions en français de manière professionnelle et pédagogique en relation directe avec le sujet de la leçon "${title}".
`;
  } else {
    mindmapInstructions = `
سيكون هيكل الخطاطة مبنياً بالكامل على نموذج "الخطاطة المنهجية العامة" المتطابقة مع مقرر وزارة التربية الوطنية للتعليم العام.
يجب أن تحتوي فروع الخطاطة المتولدة في الـ JSON (children لـ root) على العقد الخمس التالية مرتبة ومفصلة لعنوان الدرس الحالي:
1. "الأهداف التربوية": تصف الأهداف العامة والخاصة والكفايات العرضانية المستهدفة بالحصة.
2. "1 - نشاط اعتيادي": يركز على تنشيط المكتسبات (مثال: قراءة لوحة الكلمات البصرية أو مراجعة سريعة للمكتسب السابق).
3. "2 - التملّك والمعجم": يركز على شرح بنيات الدرس وتوطين المفردات اللغوية الجديدة (خريطة الكلمة، شبكة المفردات، عائلة الكلمة).
4. "3 - استماع وتحدث": يركز على التحليل اللفظي والسماعي التفاعلي وسيناريوهات الفهم الشفاهي السلس.
5. "4 - القراءة والفهم": يركز على طرائق القراءة المتدرجة واستخراج القيم العميقة والأفكار الضمنية للدرس.
6. "5 - اختتام الحصة": يحدد التقويم الختامي للدعم، وكيفية دمج المتعثرين وتلخيص مستفاد الدرس بالدفاتر.

طوّع هذه العقد لتفصل بدقة متناهية وبأسلوب بيداغوجي رفيع موضوع الدرس الحالي "${title}" ليتمكن المدرس من تطبيقه مباشرة في الفصل.
`;
  }

  const prompt = `أريد تصميم خطاطة ذهنية تصورية هيكلية وعقدية لدرس:
- درس: ${title}
- المادة: ${sText}
- المستوى الدراسي: ${lText} ابتدائي المغربي
- نوع المؤسسة: ${schoolType === 'pioneer' ? 'المدرسة الرائدة' : 'مدرسة عمومية عادية'}

${mindmapInstructions}

قم بإنشاء مخرجين في نفس الرد الخاص بك:
1. شرح تربوي نظري لهيكل الخطاطة بالماركداون ومحاورها الأساسية.
2. بناء الشجرة في شفرة JSON واضحة لتشغيلها برمجيا لرسم الشجرة التفاعلية بالفرونت آند.
يجب أن ترجع الـ JSON في نهايات الرد داخل كود بلوك يبدأ بـ \`\`\`json وينتهي بـ \`\`\`
ولا تدمج معه أي نصوص أخرى، مطبقا البنية المعيارية التالية تماما:
{
  "id": "root",
  "label": "${title}",
  "description": "${activeTemplate === 'french' ? 'Soutien Marocain - Français' : activeTemplate === 'tariq' ? 'برنامج الدعم طارق - وزارة التربية' : 'خطاطة ذهنية تصورية - المنهاج المغربي'}",
  "children": [
    {
      "id": "child1",
      "label": "المفهوم الأساسي الأول",
      "description": "شرح توضيحي",
      "children": [
        { "id": "subchild1", "label": "تفصيل فرعي", "description": "توضيح دقيق" }
      ]
    }
  ]
}

تأكد من صحة الـ JSON تماما لكي يمكن تحليله (JSON.parse) برمجياً دون أخطاء.`;

  if (!ai) {
    return res.json({ result: getFallbackContent('mindmap', title, subject, level, schoolType, activeTemplate) });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE,
      config: {
        systemInstruction: "أنت مصمم تعليمي وموجه بصري للدروس متمكن من توليد البيانات الهيكلية بتنسيق JSON نظيف بالإضافة للوصف التربوي الدقيق باللغة العربية والفرنسية حسب الاقتضاء." + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE
      }
    });
    res.json({ result: response.text });
  } catch (error) {
    res.json({ result: getFallbackContent('mindmap', title, subject, level, schoolType, activeTemplate), isFallback: true });
  }
});

// EndPoint: Pedagogical Assistant Chatbot
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ status: "error", message: "سجل الرسائل غير صالح" });
  }

  // Format memory context for the chat API
  const conversation = messages.map(msg => {
    return `${msg.sender === "user" ? "الأستاذ" : "المرشد البيداغوجي"}: ${msg.text}`;
  }).join("\n");

  const prompt = `${conversation}
المرشد البيداغوجي:`;

  const systemInstruction = `أنت 'المرشد البيداغوجي الآلي'، مستشار بيداغوجي متميز وخبير في المنهاج الدراسي المغربي للتعليم الابتدائي والتوجهات التربوية ومقاربات التدريس (مثل التدريس الصريح، مقاربة التدريس وفق المستوى المناسب TaRL، مدارس الريادة، الفارقية، اللعب البداغوجي، تقنيات التنشيط التربوي، صياغة سيناريوهات بيداغوجية).
  ساعد الأستاذ المغربي في الإجابة على استفساراته التربوية، تخطيط الأنشطة الصعبة، معالجة صعوبات القراءة أو الحساب عند التلاميذ، أو تقديم أفكار مبتكرة لتسيير الفصل. ضع نفسك دائما في موقف المرشد الودود، المحب والمتعاون جداً لتشذيب ممارستنا الصفية. أجب بصيغة منسقة ومنظمة دائما ومريحة جدا، وباللغة العربية الفصحى الأنيقة والموجزة والملهمة.`;

  if (!ai) {
    return res.json({
      text: "مرحباً بك أستاذي الفاضل! أنا مرشدك البيداغوجي الآلي، يسعدني التفاعل معك وتقديم الأفكار والمقترحات للتدريس وفق المستجدات ومنهاج وزارة التربية الوطنية. (تنبيه: أنت الآن تعمل في الوضع التجريبي دون مفتاح API الخاص بالذكاء الاصطناعي، ولكن يمكنني تقديم نصائح افتراضية مفيدة جداً!)"
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE,
      config: {
        systemInstruction: systemInstruction + NO_LATEX_DIRECTIVE + USER_STYLE_DIRECTIVE
      }
    });
    res.json({ text: response.text });
  } catch (error) {
    console.error("Chat call failed, default response used.", error);
    res.json({
      text: "عذراً أستاذي الكريم، واجهت مشكلة فنية عند الاتصال بالخادم الذكي. لنتأمل معاً طرق تدبير الفصل وكيف نصلح الصعوبات القرائية عن طريق بطاقات الحروف المقاربة لـ TaRL بالتكرار والالعاب الديداكتيكية حتى يستتب الحل الميسر!"
    });
  }
});


// --- INTEGRATING VITE DEV SERVER / PRODUCTION STATIC FILES AS PER INSTRUCTIONS ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Middlewares of Vite initialized in development mode.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving static production built assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
