/**
 * Copy for the home, about and demo-frame pages (EN/AR). Server-only.
 * Everything describes a fictional company and a simulated engine; the text
 * says so wherever a reader could otherwise assume a real product.
 */
import type { Lang } from "@/content/kb";

const homeEn = {
  kicker: "Knowledge desk · IYC self-initiated concept",
  title: "From approved knowledge to accountable action.",
  lede: "Quirell is a concept for a knowledge desk that answers only from documents an organisation has approved, quotes the passage it relied on, declines when those documents are silent, and prepares work for a person to approve. This site shows it running on the library of Calder & Sand, a fictional workspace company.",
  primary: "Open the interactive demo",
  secondary: "How it works",
  previewQ: "How long is the warranty on chairs?",
  previewLabel: "Product preview",
  facts: [
    { k: "Library", v: "fictional, bilingual" },
    { k: "Engine", v: "keyword retrieval (BM25) in your browser" },
    { k: "Sent anywhere", v: "nothing — no model, no API, no helpdesk" },
  ],
  flowKicker: "Knowledge → answer → action",
  flowTitle: "Three steps, each one you can check",
  flowLede: "Most assistants hide the path from question to answer. Quirell keeps every step visible, so a reviewer can see what was used and why.",
  flow: [
    { k: "01", t: "Approved knowledge", d: "A small, reviewed library is the only source. Every passage has a stable reference, such as KB-04 §2, that answers and tickets point back to.", tag: "10 documents · 26 passages" },
    { k: "02", t: "Cited answer", d: "Answers are whole sentences copied from the best-matching passage, with the citation attached. When the passage covers too little of the question, the desk declines instead of guessing.", tag: "Quoted, never paraphrased" },
    { k: "03", t: "Prepared action", d: "A customer message is classified by written rules, given a priority, grounded in a policy passage and turned into a ticket preview. It stops there and waits for a person.", tag: "Preview only — nothing is sent" },
  ],
  actionKicker: "From a message to a reviewed ticket",
  actionTitle: "Work arrives prepared, not decided",
  actionLede: "Below is the outcome the demo's rule engine produces for one of its sample inquiries. Queue, priority and the response target come from written rules and the support policy; the draft is for a person to edit and approve.",
  actionPoints: [
    "Personal details such as e-mail addresses and phone numbers are masked before display (pattern-based, so not every identifier is caught).",
    "The response target is quoted from the support policy, so the promise in the draft matches the document.",
    "Every preview ends at “Awaiting human review”. There is no send button because there is nothing to send to.",
  ],
  actionLink: "See the product in detail",
  usesKicker: "Where it fits",
  usesTitle: "One pattern, three kinds of work",
  uses: [
    { id: "support", t: "Customer support", d: "Policy questions answered from the published policy, with the passage attached — and a clear hand-off when the policy is silent.", q: "Can I return a custom-made sofa?" },
    { id: "internal", t: "Internal knowledge", d: "Staff ask how something works and get the approved wording, not a colleague's memory of it.", q: "How are fit-out projects billed?" },
    { id: "operations", t: "Operations intake", d: "Incoming requests are sorted into queues with a priority and the relevant policy, so specialists start from the facts.", q: "" },
  ],
  usesMore: "Explore the use cases",
  honestKicker: "Honest by design",
  honestTitle: "Knowing when not to answer",
  honestLede: "A grounded assistant is only useful if it refuses when the documents don't cover a question. Ask the demo something outside the library and it says so, shows how little of the question it could match, and offers the topics it can help with.",
  honestQ: "What is your CEO's phone number?",
  honestList: [
    "No generated text: answers are quotations.",
    "No hidden model: the matching rules and thresholds are published in the documentation.",
    "No invented sources: refusals cite nothing.",
  ],
  mapKicker: "The library at a glance",
  mapTitle: "Ten documents, three rings, one index",
  mapLede: "Calder & Sand's library is deliberately small so you can read all of it. In the demo the map turns, lights up the documents an answer cited, and lets you ask about any document by selecting it.",
  mapLink: "Read the full library in the demo",
  secKicker: "Security & privacy",
  secTitle: "What happens to what you type",
  secText: "Questions and inquiries are processed by JavaScript in your browser. This site makes no request with them, uses no microphone, and keeps the conversation only in this tab's session storage. Masking is pattern-based and limited. The security page sets out exactly what the demo does — and, separately, what a production deployment would need.",
  secLink: "Read the security & privacy notes",
  ctaTitle: "Considering a grounded assistant or workflow automation?",
  ctaText: "Quirell is not for sale. It is a way to show the behaviour we think matters. IYC can help you decide what to automate, what to keep human, and how to prove it works.",
};
type Home = typeof homeEn;

const homeAr: Home = {
  kicker: "مكتب معرفة · مفهوم بمبادرة ذاتية من IYC",
  title: "من المعرفة المعتمدة إلى إجراء يمكن مساءلته.",
  lede: "Quirell مفهوم لمكتب معرفة لا يجيب إلا من المستندات التي اعتمدتها المؤسسة، ويقتبس الفقرة التي استند إليها، ويعتذر حين لا تتناول تلك المستندات السؤال، ويُعدّ العمل ليوافق عليه شخص مختص. يعرض هذا الموقع المفهوم وهو يعمل على مكتبة «كالدر وساند»، وهي شركة خيالية لتجهيز بيئات العمل.",
  primary: "افتح العرض التفاعلي",
  secondary: "آلية العمل",
  previewQ: "ما مدة الضمان على الكراسي؟",
  previewLabel: "معاينة المنتج",
  facts: [
    { k: "المكتبة", v: "خيالية وثنائية اللغة" },
    { k: "المحرّك", v: "استرجاع بالكلمات المفتاحية (BM25) داخل متصفحك" },
    { k: "ما يُرسل", v: "لا شيء — لا نموذج ولا واجهة برمجية ولا نظام دعم" },
  ],
  flowKicker: "المعرفة ← الإجابة ← الإجراء",
  flowTitle: "ثلاث خطوات، يمكنك التحقق من كل منها",
  flowLede: "تُخفي معظم المساعدات الطريق من السؤال إلى الإجابة. أما Quirell فيُبقي كل خطوة ظاهرة، ليرى المراجع ما الذي استُخدم ولماذا.",
  flow: [
    { k: "01", t: "معرفة معتمدة", d: "مكتبة صغيرة خضعت للمراجعة هي المصدر الوحيد. لكل فقرة مرجع ثابت مثل KB-04 §2 تعود إليه الإجابات والتذاكر.", tag: "10 مستندات · 26 فقرة" },
    { k: "02", t: "إجابة موثّقة", d: "الإجابات جمل كاملة منسوخة من الفقرة الأكثر تطابقًا، ومعها مرجعها. وإذا غطّت الفقرة جزءًا ضئيلًا من السؤال، يعتذر المكتب بدلًا من التخمين.", tag: "اقتباس حرفي، بلا إعادة صياغة" },
    { k: "03", t: "إجراء مُعدّ مسبقًا", d: "تُصنَّف رسالة العميل وفق قواعد مكتوبة، وتُحدَّد أولويتها، وتُسند إلى فقرة من السياسة، ثم تتحول إلى معاينة تذكرة. وهنا تتوقف بانتظار شخص مختص.", tag: "معاينة فقط — لا يُرسل شيء" },
  ],
  actionKicker: "من الرسالة إلى تذكرة تمت مراجعتها",
  actionTitle: "يصل العمل مُعدًّا، لا مقرَّرًا",
  actionLede: "في ما يلي النتيجة التي يُخرجها محرّك القواعد في العرض لأحد الاستفسارات النموذجية. قائمة المعالجة والأولوية وهدف الرد مستمدة من قواعد مكتوبة ومن سياسة الدعم، والمسودة مُعدّة ليحرّرها شخص مختص ويعتمدها.",
  actionPoints: [
    "تُخفى البيانات الشخصية مثل عناوين البريد الإلكتروني وأرقام الهواتف قبل العرض (بالاعتماد على الأنماط، لذا لا يُلتقط كل مُعرِّف).",
    "يُقتبس هدف الرد من سياسة الدعم، فيتطابق الوعد في المسودة مع المستند.",
    "تنتهي كل معاينة عند «بانتظار المراجعة البشرية». لا يوجد زر إرسال لأنه لا توجد جهة يُرسل إليها.",
  ],
  actionLink: "تعرّف على المنتج بالتفصيل",
  usesKicker: "أين يناسب",
  usesTitle: "نمط واحد لثلاثة أنواع من العمل",
  uses: [
    { id: "support", t: "دعم العملاء", d: "إجابات عن أسئلة السياسات من نص السياسة المنشورة مع الفقرة المرجعية، وتحويل واضح إلى شخص مختص حين لا تتناول السياسة السؤال.", q: "هل يمكنني إرجاع أريكة مصنوعة حسب الطلب؟" },
    { id: "internal", t: "المعرفة الداخلية", d: "يسأل الموظفون عن آلية عمل أمر ما فيحصلون على الصياغة المعتمدة، لا على ما يتذكره زميل.", q: "كيف تُفوتر مشاريع التجهيز؟" },
    { id: "operations", t: "استقبال الطلبات التشغيلية", d: "تُفرز الطلبات الواردة في قوائم معالجة مع أولوية والسياسة ذات الصلة، ليبدأ المختصون من الحقائق.", q: "" },
  ],
  usesMore: "استكشف حالات الاستخدام",
  honestKicker: "الصدق من صميم التصميم",
  honestTitle: "أن يعرف متى لا يجيب",
  honestLede: "لا يكون المساعد المُسند إلى المصادر مفيدًا إلا إذا اعتذر حين لا تغطي المستندات السؤال. اسأل العرض عن شيء خارج المكتبة وسيقول ذلك صراحة، ويُظهر مدى ضآلة ما أمكنه مطابقته، ويعرض الموضوعات التي يستطيع المساعدة فيها.",
  honestQ: "ما رقم هاتف المدير التنفيذي؟",
  honestList: [
    "لا نصوص مولَّدة: الإجابات اقتباسات.",
    "لا نموذج خفي: قواعد المطابقة وعتباتها منشورة في التوثيق.",
    "لا مصادر مختلقة: حالات الاعتذار لا تستشهد بشيء.",
  ],
  mapKicker: "المكتبة في لمحة",
  mapTitle: "عشرة مستندات، وثلاث حلقات، وفهرس واحد",
  mapLede: "مكتبة «كالدر وساند» صغيرة عمدًا لتتمكن من قراءتها كاملة. في العرض التفاعلي تدور الخريطة، وتُضيء المستندات التي استشهدت بها الإجابة، ويمكنك السؤال عن أي مستند باختياره.",
  mapLink: "اقرأ المكتبة كاملة في العرض",
  secKicker: "الأمان والخصوصية",
  secTitle: "ماذا يحدث لما تكتبه",
  secText: "تُعالَج الأسئلة والاستفسارات بلغة JavaScript داخل متصفحك. لا يُجري هذا الموقع أي طلب شبكي يتضمنها، ولا يستخدم الميكروفون، ولا يحتفظ بالمحادثة إلا في ذاكرة الجلسة لهذا التبويب. والإخفاء قائم على الأنماط ومحدود. تشرح صفحة الأمان بدقة ما يفعله العرض، ثم توضّح بشكل منفصل ما تحتاجه النسخة الفعلية.",
  secLink: "اقرأ ملاحظات الأمان والخصوصية",
  ctaTitle: "هل تفكّر في مساعد مُسند إلى المصادر أو في أتمتة سير العمل؟",
  ctaText: "Quirell ليس معروضًا للبيع، بل وسيلة لإظهار السلوك الذي نراه مهمًا. يمكن لـ IYC مساعدتك في تحديد ما يُؤتمت وما يبقى بيد الإنسان، وكيف تُثبت أن الحل يعمل.",
};

const aboutEn = {
  kicker: "About",
  title: "A concept that is plain about what it is.",
  lede: "Quirell is a self-initiated IYC concept. Nobody commissioned it, nobody uses it in production, and it is not for sale. It exists to make one idea tangible: an assistant earns trust by showing its sources and by declining when it has none.",
  whyTitle: "Why IYC built it",
  why: [
    "Conversations about AI assistants tend to start with what a model can say. We think they should start with what an organisation is prepared to stand behind. A knowledge desk that can only quote approved text, and says so, is easier to review, easier to test and easier to explain to the people who will rely on it.",
    "We built Quirell small on purpose. The whole engine is under a thousand lines of deterministic TypeScript and the library fits on a few pages. That makes it possible to check every answer by hand, which is the habit we would want any real deployment to keep.",
  ],
  companyTitle: "Calder & Sand, the fictional company",
  company: [
    "Calder & Sand is an invented workspace furniture and fit-out company. Its ten documents — delivery, returns, warranty, support hours, projects, billing, care plans, materials, consultations and a note about the assistant itself — were written for this concept in English and Arabic.",
    "We chose furniture because its policies are concrete: days, percentages, warranty years and response targets. A reader can tell at a glance whether an answer matches its source. Any resemblance to a real company's terms is coincidental; none of these policies should be relied on.",
  ],
  principlesTitle: "Principles the concept follows",
  principles: [
    { t: "Quote, don't compose", d: "Answers are copied from a passage, so nothing is said that the documents don't say." },
    { t: "Cite every claim", d: "Each answer carries the reference of the passage it came from, and the passage is one click away." },
    { t: "Decline openly", d: "When coverage is too low, the desk says it won't guess and offers the topics it does know." },
    { t: "Keep people in charge", d: "Workflow output is a preview awaiting review. Nothing is created, sent or decided automatically." },
    { t: "Publish the limits", d: "Thresholds, rules and known failure modes are documented in the same place as the features." },
  ],
  notTitle: "What Quirell is not",
  not: [
    "Not a product or service you can buy, subscribe to or sign up for — so there is no pricing and no account.",
    "Not client work, and not a case study: no customer, result, metric or testimonial is implied.",
    "Not a live language model, a retrieval-augmented generation (RAG) service or an embedding search.",
    "Not certified, audited or assessed for compliance with any standard or regulation.",
  ],
  contactKicker: "Contact",
  contactTitle: "Discuss a real project with IYC",
  contactText: "There is no form on this site and nothing is submitted from it. If you are weighing a knowledge assistant or workflow automation for your own organisation, the link below opens IYC's website in a new tab.",
  bringTitle: "Useful to have ready for a first conversation",
  bring: [
    "The documents you would trust an assistant to quote, and who owns them",
    "A sample of real questions — including ones it should refuse",
    "Which steps must always stay with a person",
    "The languages and channels your customers or staff use",
  ],
  creditsTitle: "Credits",
  credits: "Concept, writing, code and visuals by IYC for this demonstration. Typefaces are used under the SIL Open Font License; details are in the repository's asset licence file. No stock imagery, generated photography or third-party services are used.",
};
type About = typeof aboutEn;

const aboutAr: About = {
  kicker: "عن Quirell",
  title: "مفهوم يصرّح بوضوح بما هو عليه.",
  lede: "Quirell مفهوم بمبادرة ذاتية من IYC. لم يطلبه أحد، ولا يستخدمه أحد في بيئة إنتاج، وليس معروضًا للبيع. وُجد ليجسّد فكرة واحدة: يكسب المساعد الثقة حين يُظهر مصادره، وحين يعتذر إذا لم تكن لديه مصادر.",
  whyTitle: "لماذا بنته IYC",
  why: [
    "تبدأ النقاشات حول المساعدات الذكية عادةً بما يستطيع النموذج قوله. ونرى أنها ينبغي أن تبدأ بما تستعد المؤسسة لتحمّل مسؤوليته. فمكتب المعرفة الذي لا يقتبس إلا نصًا معتمدًا، ويصرّح بذلك، أسهل في المراجعة والاختبار، وأسهل في شرحه لمن سيعتمدون عليه.",
    "بنينا Quirell صغيرًا عن قصد. فالمحرّك كله أقل من ألف سطر من شيفرة TypeScript الحتمية، والمكتبة تتسع لبضع صفحات. وهذا يتيح التحقق من كل إجابة يدويًا، وهي العادة التي نريد لأي تطبيق فعلي أن يحافظ عليها.",
  ],
  companyTitle: "«كالدر وساند»، الشركة الخيالية",
  company: [
    "«كالدر وساند» شركة مُختلَقة لأثاث بيئات العمل وتجهيزها. كُتبت مستنداتها العشرة — التوصيل، والإرجاع، والضمان، وساعات الدعم، والمشاريع، والفواتير، وخطط العناية، والمواد، والاستشارات، وملاحظة عن المساعد نفسه — لهذا المفهوم بالعربية والإنجليزية.",
    "اخترنا الأثاث لأن سياساته ملموسة: أيام ونسب مئوية وسنوات ضمان وأهداف استجابة. يستطيع القارئ أن يرى بنظرة واحدة إن كانت الإجابة تطابق مصدرها. وأي تشابه مع شروط شركة حقيقية محض مصادفة، ولا يصح الاعتماد على أي من هذه السياسات.",
  ],
  principlesTitle: "المبادئ التي يتبعها المفهوم",
  principles: [
    { t: "يقتبس ولا يؤلّف", d: "الإجابات منسوخة من فقرة، فلا يُقال شيء لا تقوله المستندات." },
    { t: "يُسند كل ادعاء", d: "تحمل كل إجابة مرجع الفقرة التي أُخذت منها، والفقرة على بُعد نقرة واحدة." },
    { t: "يعتذر علنًا", d: "حين تكون التغطية ضئيلة، يصرّح المكتب بأنه لن يخمّن ويعرض الموضوعات التي يعرفها." },
    { t: "يُبقي القرار للإنسان", d: "مُخرجات سير العمل معاينة بانتظار المراجعة. لا شيء يُنشأ أو يُرسل أو يُقرَّر تلقائيًا." },
    { t: "ينشر حدوده", d: "العتبات والقواعد وحالات الإخفاق المعروفة موثّقة في المكان نفسه الذي تُوثّق فيه الميزات." },
  ],
  notTitle: "ما ليس عليه Quirell",
  not: [
    "ليس منتجًا أو خدمة يمكن شراؤها أو الاشتراك فيها أو التسجيل بها — لذلك لا أسعار ولا حسابات.",
    "ليس عملًا لعميل ولا دراسة حالة: لا يُلمَّح إلى أي عميل أو نتيجة أو مؤشر أو شهادة.",
    "ليس نموذجًا لغويًا حيًّا، ولا خدمة توليد معزز بالاسترجاع (RAG)، ولا بحثًا بالتضمينات الدلالية.",
    "ليس حاصلًا على أي شهادة، ولم يخضع لتدقيق أو تقييم امتثال لأي معيار أو تشريع.",
  ],
  contactKicker: "التواصل",
  contactTitle: "ناقش مشروعًا فعليًا مع IYC",
  contactText: "لا يوجد نموذج تواصل في هذا الموقع ولا يُرسل منه أي شيء. إذا كنت تدرس اعتماد مساعد معرفي أو أتمتة سير العمل في مؤسستك، فالرابط أدناه يفتح موقع IYC في تبويب جديد.",
  bringTitle: "ما يفيد تجهيزه لأول محادثة",
  bring: [
    "المستندات التي تثق بأن يقتبس منها المساعد، ومن يملكها",
    "عيّنة من الأسئلة الحقيقية — بما فيها أسئلة يجب أن يعتذر عنها",
    "الخطوات التي يجب أن تبقى دائمًا بيد الإنسان",
    "اللغات والقنوات التي يستخدمها عملاؤك أو موظفوك",
  ],
  creditsTitle: "الإسهامات",
  credits: "الفكرة والكتابة والشيفرة والرسوم من إعداد IYC لهذا العرض. الخطوط مستخدمة بموجب رخصة SIL للخطوط المفتوحة، والتفاصيل في ملف تراخيص الأصول في المستودع. لا صور جاهزة ولا صور فوتوغرافية مولّدة ولا خدمات خارجية.",
};

const demoEn = {
  eyebrow: "Interactive sandbox · simulated, local",
  subnavLabel: "Demo sections",
  nextLabel: "Continue reading",
};
const demoAr: typeof demoEn = {
  eyebrow: "بيئة تجريبية تفاعلية · محاكاة محلية",
  subnavLabel: "أقسام العرض",
  nextLabel: "تابع القراءة",
};

export const HOME: Record<Lang, Home> = { en: homeEn, ar: homeAr };
export const ABOUT: Record<Lang, About> = { en: aboutEn, ar: aboutAr };
export const DEMO: Record<Lang, typeof demoEn> = { en: demoEn, ar: demoAr };
