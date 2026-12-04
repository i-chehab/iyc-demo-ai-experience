/**
 * Synthetic bilingual knowledge base for the fictional company "Calder & Sand".
 * Every statement here was written for this demo. None of it describes a real
 * business, policy, product or customer.
 */

export type Lang = "en" | "ar";
export type Bi = Record<Lang, string>;

export interface Passage {
  /** Stable passage id, e.g. "kb-01-2" (document 01, passage 2). */
  id: string;
  heading: Bi;
  text: Bi;
}

export interface KbDoc {
  id: string; // "kb-01"
  code: string; // "KB-01"
  title: Bi;
  short: Bi; // compact label for the knowledge map
  cluster: 0 | 1 | 2; // ring on the knowledge map
  question: Bi; // a question this document can answer
  passages: Passage[];
}

export const COMPANY: Bi = { en: "Calder & Sand", ar: "كالدر وساند" };

export const KB: KbDoc[] = [
  {
    id: "kb-01",
    code: "KB-01",
    cluster: 1,
    title: { en: "Delivery & installation", ar: "التوصيل والتركيب" },
    short: { en: "Delivery", ar: "التوصيل" },
    question: { en: "How long does delivery take?", ar: "كم تستغرق مدة التوصيل؟" },
    passages: [
      {
        id: "kb-01-1",
        heading: { en: "Delivery times", ar: "مواعيد التوصيل" },
        text: {
          en: "Standard orders are delivered within 10 to 14 business days of order confirmation. We confirm a two-hour delivery window by email two days in advance.",
          ar: "تُسلَّم الطلبات العادية خلال 10 إلى 14 يوم عمل من تأكيد الطلب. ونؤكد نافذة توصيل مدتها ساعتان عبر البريد الإلكتروني قبل موعد التوصيل بيومين.",
        },
      },
      {
        id: "kb-01-2",
        heading: { en: "Installation", ar: "التركيب" },
        text: {
          en: "Installation is included for orders of ten or more items. Our team assembles each piece, removes all packaging and leaves the space clean. Smaller orders can add installation at checkout.",
          ar: "التركيب مشمول للطلبات التي تضم عشر قطع أو أكثر. يقوم فريقنا بتجميع كل قطعة وإزالة مواد التغليف كافة وترك المكان نظيفًا. ويمكن إضافة خدمة التركيب للطلبات الأصغر عند إتمام الشراء.",
        },
      },
      {
        id: "kb-01-3",
        heading: { en: "Rescheduling a delivery", ar: "إعادة جدولة التوصيل" },
        text: {
          en: "You can reschedule a delivery free of charge up to 48 hours before the confirmed window, from your account page or through the support desk. Changes made later than that may move the delivery to the next available route.",
          ar: "يمكنك إعادة جدولة التوصيل مجانًا حتى 48 ساعة قبل النافذة المؤكدة، من صفحة حسابك أو عبر مكتب الدعم. أما التغييرات اللاحقة لذلك فقد تنقل التوصيل إلى أقرب مسار متاح.",
        },
      },
    ],
  },
  {
    id: "kb-02",
    code: "KB-02",
    cluster: 1,
    title: { en: "Returns & exchanges", ar: "الإرجاع والاستبدال" },
    short: { en: "Returns", ar: "الإرجاع" },
    question: { en: "Can I return a custom-made sofa?", ar: "هل يمكنني إرجاع أريكة مصنوعة حسب الطلب؟" },
    passages: [
      {
        id: "kb-02-1",
        heading: { en: "Return window", ar: "مدة الإرجاع" },
        text: {
          en: "Unused items in their original packaging can be returned within 30 days of delivery. Custom-made pieces, including upholstery in a fabric you selected, cannot be returned unless they arrive damaged.",
          ar: "يمكن إرجاع القطع غير المستخدمة في تغليفها الأصلي خلال 30 يومًا من التسليم. ولا يمكن إرجاع القطع المصنوعة حسب الطلب، ومنها المفروشات المنجّدة بقماش اخترته، إلا إذا وصلت تالفة.",
        },
      },
      {
        id: "kb-02-2",
        heading: { en: "How refunds work", ar: "آلية استرداد المبلغ" },
        text: {
          en: "To start a return, open a request with your order number. We confirm a collection date within three business days, and the refund is issued to the original payment method within seven business days of inspection.",
          ar: "لبدء الإرجاع، افتح طلبًا مع ذكر رقم الطلب. نؤكد موعد الاستلام خلال ثلاثة أيام عمل، ويُعاد المبلغ إلى وسيلة الدفع الأصلية خلال سبعة أيام عمل من فحص القطعة.",
        },
      },
      {
        id: "kb-02-3",
        heading: { en: "Damaged on arrival", ar: "وصول القطعة تالفة" },
        text: {
          en: "If an item arrives damaged, report it within 72 hours and include photos. We will arrange a repair or a replacement at no cost to you.",
          ar: "إذا وصلت قطعة تالفة، أبلغنا خلال 72 ساعة وأرفق صورًا لها. وسنرتب إصلاحها أو استبدالها دون أي تكلفة عليك.",
        },
      },
    ],
  },
  {
    id: "kb-03",
    code: "KB-03",
    cluster: 1,
    title: { en: "Warranty", ar: "الضمان" },
    short: { en: "Warranty", ar: "الضمان" },
    question: { en: "How long is the warranty on chairs?", ar: "ما مدة الضمان على الكراسي؟" },
    passages: [
      {
        id: "kb-03-1",
        heading: { en: "Coverage periods", ar: "مدد الضمان" },
        text: {
          en: "Seating frames and mechanisms carry a ten-year warranty. Desks and storage carry a five-year warranty, and upholstery and surface finishes carry two years.",
          ar: "تتمتع هياكل المقاعد وآلياتها بضمان لمدة عشر سنوات. وتتمتع المكاتب ووحدات التخزين بضمان لمدة خمس سنوات، أما التنجيد والتشطيبات السطحية فضمانها سنتان.",
        },
      },
      {
        id: "kb-03-2",
        heading: { en: "What is not covered", ar: "ما لا يشمله الضمان" },
        text: {
          en: "The warranty does not cover normal wear, damage caused by misuse, or pieces that have been modified by a third party.",
          ar: "لا يشمل الضمان الاستهلاك الطبيعي، ولا الأضرار الناتجة عن سوء الاستخدام، ولا القطع التي عدّلها طرف ثالث.",
        },
      },
      {
        id: "kb-03-3",
        heading: { en: "Filing a claim", ar: "تقديم مطالبة ضمان" },
        text: {
          en: "To file a warranty claim, send your order number, a short description of the problem and photos. A technician reviews every claim within five business days.",
          ar: "لتقديم مطالبة ضمان، أرسل رقم الطلب ووصفًا موجزًا للمشكلة وصورًا لها. ويراجع فنيّ كل مطالبة خلال خمسة أيام عمل.",
        },
      },
    ],
  },
  {
    id: "kb-04",
    code: "KB-04",
    cluster: 0,
    title: { en: "Support desk & response times", ar: "مكتب الدعم وأوقات الاستجابة" },
    short: { en: "Support", ar: "الدعم" },
    question: { en: "How quickly do you respond to urgent issues?", ar: "ما سرعة الرد على المشكلات العاجلة؟" },
    passages: [
      {
        id: "kb-04-1",
        heading: { en: "Opening hours", ar: "ساعات العمل" },
        text: {
          en: "The support desk is staffed from Sunday to Thursday, 8:00 to 18:00 local time. Messages sent outside these hours are answered on the next working day.",
          ar: "يعمل مكتب الدعم من الأحد إلى الخميس، من الساعة 8:00 حتى 18:00 بالتوقيت المحلي. ويُرد على الرسائل المرسلة خارج هذه الساعات في يوم العمل التالي.",
        },
      },
      {
        id: "kb-04-2",
        heading: { en: "Response targets", ar: "أهداف الاستجابة" },
        text: {
          en: "Urgent issues, such as a safety concern or a blocked delivery, receive a first response within 2 business hours. Standard requests receive a first response within 1 business day, and general questions within 2 business days.",
          ar: "تحصل المشكلات العاجلة، مثل المخاوف المتعلقة بالسلامة أو تعذّر التوصيل، على أول رد خلال ساعتي عمل. وتحصل الطلبات العادية على أول رد خلال يوم عمل واحد، والاستفسارات العامة خلال يومي عمل.",
        },
      },
      {
        id: "kb-04-3",
        heading: { en: "Contact channels", ar: "قنوات التواصل" },
        text: {
          en: "Requests can be opened through the account portal or by email. Every request receives a reference number that you can quote in later messages.",
          ar: "يمكن فتح الطلبات عبر بوابة الحساب أو عبر البريد الإلكتروني. ويحصل كل طلب على رقم مرجعي يمكنك ذكره في رسائلك اللاحقة.",
        },
      },
    ],
  },
  {
    id: "kb-05",
    code: "KB-05",
    cluster: 2,
    title: { en: "Workspace fit-out projects", ar: "مشاريع تجهيز بيئات العمل" },
    short: { en: "Projects", ar: "المشاريع" },
    question: { en: "What are the phases of a fit-out project?", ar: "ما مراحل مشروع التجهيز؟" },
    passages: [
      {
        id: "kb-05-1",
        heading: { en: "Project phases", ar: "مراحل المشروع" },
        text: {
          en: "Every fit-out project follows four phases: discovery, concept design, production and installation. Each phase ends with a review that you approve before the next one begins.",
          ar: "يمر كل مشروع تجهيز بأربع مراحل: الاستكشاف، ثم التصميم المبدئي، ثم التصنيع، ثم التركيب. وتنتهي كل مرحلة بمراجعة توافق عليها قبل بدء المرحلة التالية.",
        },
      },
      {
        id: "kb-05-2",
        heading: { en: "Typical timeline", ar: "المدة المعتادة" },
        text: {
          en: "A typical project for a team of 20 to 60 people takes 8 to 12 weeks from the approved concept to handover.",
          ar: "يستغرق المشروع المعتاد لفريق يتراوح بين 20 و60 شخصًا من 8 إلى 12 أسبوعًا، من اعتماد التصميم المبدئي حتى التسليم.",
        },
      },
      {
        id: "kb-05-3",
        heading: { en: "Site survey", ar: "المسح الميداني" },
        text: {
          en: "Each project starts with a free site survey, where we measure the space and review power, lighting and access routes.",
          ar: "يبدأ كل مشروع بمسح ميداني مجاني، نقيس فيه المساحة ونراجع الكهرباء والإضاءة ومسارات الوصول.",
        },
      },
    ],
  },
  {
    id: "kb-06",
    code: "KB-06",
    cluster: 1,
    title: { en: "Billing & invoices", ar: "الفواتير والدفع" },
    short: { en: "Billing", ar: "الفواتير" },
    question: { en: "How are fit-out projects billed?", ar: "كيف تُفوتر مشاريع التجهيز؟" },
    passages: [
      {
        id: "kb-06-1",
        heading: { en: "Payment terms", ar: "شروط الدفع" },
        text: {
          en: "An invoice is issued when an order is confirmed. Business accounts can pay on 30-day terms after a credit review.",
          ar: "تصدر الفاتورة عند تأكيد الطلب. ويمكن لحسابات الشركات الدفع بأجل 30 يومًا بعد مراجعة ائتمانية.",
        },
      },
      {
        id: "kb-06-2",
        heading: { en: "Project milestones", ar: "دفعات المشاريع" },
        text: {
          en: "Fit-out projects are billed in three milestones: 40% at concept approval, 40% at the start of production and 20% at handover.",
          ar: "تُفوتر مشاريع التجهيز على ثلاث دفعات: 40% عند اعتماد التصميم المبدئي، و40% عند بدء التصنيع، و20% عند التسليم.",
        },
      },
      {
        id: "kb-06-3",
        heading: { en: "Invoice corrections", ar: "تصحيح الفواتير" },
        text: {
          en: "To correct a company name or tax number on an invoice, contact billing within 14 days of the invoice date and we will issue a corrected copy.",
          ar: "لتصحيح اسم الشركة أو الرقم الضريبي في الفاتورة، تواصل مع قسم الفواتير خلال 14 يومًا من تاريخ إصدارها، وسنصدر نسخة مصححة.",
        },
      },
    ],
  },
  {
    id: "kb-07",
    code: "KB-07",
    cluster: 2,
    title: { en: "Care plans", ar: "خطط العناية" },
    short: { en: "Care", ar: "العناية" },
    question: { en: "What does the Care Plan include?", ar: "ماذا تشمل خطة العناية؟" },
    passages: [
      {
        id: "kb-07-1",
        heading: { en: "Care Plan", ar: "خطة العناية" },
        text: {
          en: "The Care Plan includes one inspection visit per year, minor adjustments and re-tensioning of chair mechanisms.",
          ar: "تشمل خطة العناية زيارة فحص واحدة سنويًا، وتعديلات بسيطة، وإعادة شدّ آليات الكراسي.",
        },
      },
      {
        id: "kb-07-2",
        heading: { en: "Care Plus", ar: "خطة العناية المميزة" },
        text: {
          en: "Care Plus adds a second visit each year and priority scheduling for repairs. Both plans can be added at any time during the warranty period.",
          ar: "تضيف خطة العناية المميزة زيارة ثانية كل عام وأولوية في جدولة الإصلاحات. ويمكن إضافة أي من الخطتين في أي وقت خلال فترة الضمان.",
        },
      },
    ],
  },
  {
    id: "kb-08",
    code: "KB-08",
    cluster: 2,
    title: { en: "Materials & take-back", ar: "المواد وإعادة الاستلام" },
    short: { en: "Materials", ar: "المواد" },
    question: { en: "Can you take away our old furniture?", ar: "هل يمكنكم استلام أثاثنا القديم؟" },
    passages: [
      {
        id: "kb-08-1",
        heading: { en: "Materials", ar: "المواد" },
        text: {
          en: "Every product page lists its main materials, where they come from and the finishes used.",
          ar: "تعرض صفحة كل منتج مواده الرئيسية ومصدرها والتشطيبات المستخدمة.",
        },
      },
      {
        id: "kb-08-2",
        heading: { en: "Take-back service", ar: "خدمة إعادة الاستلام" },
        text: {
          en: "When you replace furniture, we can collect the old pieces for refurbishment, donation or recycling. The collection is scheduled together with your new delivery.",
          ar: "عند استبدال أثاثك، يمكننا استلام القطع القديمة لتجديدها أو التبرع بها أو إعادة تدويرها. ويُجدول الاستلام مع موعد توصيل طلبك الجديد.",
        },
      },
    ],
  },
  {
    id: "kb-09",
    code: "KB-09",
    cluster: 2,
    title: { en: "Design consultations", ar: "الاستشارات التصميمية" },
    short: { en: "Design", ar: "التصميم" },
    question: { en: "Are design consultations free?", ar: "هل الاستشارات التصميمية مجانية؟" },
    passages: [
      {
        id: "kb-09-1",
        heading: { en: "Booking a consultation", ar: "حجز استشارة" },
        text: {
          en: "Design consultations are free and last about 45 minutes. You can book one at the showroom or as a video call.",
          ar: "الاستشارات التصميمية مجانية وتستغرق نحو 45 دقيقة. ويمكنك حجزها في صالة العرض أو عبر مكالمة فيديو.",
        },
      },
      {
        id: "kb-09-2",
        heading: { en: "What to bring", ar: "ما الذي تحضره" },
        text: {
          en: "Bring a floor plan or photos of your space. A designer prepares two layout options within five business days.",
          ar: "أحضر مخططًا للمساحة أو صورًا لها، وسيُعدّ مصمم خيارين للتوزيع خلال خمسة أيام عمل.",
        },
      },
    ],
  },
  {
    id: "kb-10",
    code: "KB-10",
    cluster: 0,
    title: { en: "About this assistant", ar: "عن هذا المساعد" },
    short: { en: "About", ar: "عن Quirell" },
    question: { en: "Is my question sent to a server?", ar: "هل يُرسل سؤالي إلى خادم؟" },
    passages: [
      {
        id: "kb-10-1",
        heading: { en: "How answers are chosen", ar: "كيف تُختار الإجابات" },
        text: {
          en: "Quirell answers only from Calder & Sand documents. If the documents do not contain an answer, it says so instead of guessing.",
          ar: "يجيب Quirell فقط من مستندات «كالدر وساند». وإذا لم تتضمن المستندات إجابة، يصرّح بذلك بدلًا من التخمين.",
        },
      },
      {
        id: "kb-10-2",
        heading: { en: "Your privacy in this demo", ar: "خصوصيتك في هذا العرض" },
        text: {
          en: "Questions and inquiries typed into this demo are processed in your browser. They are not sent to any server, and only this tab's session storage keeps the conversation until you reset it or close the tab.",
          ar: "تُعالج الأسئلة والاستفسارات المكتوبة في هذا العرض داخل متصفحك. ولا تُرسل إلى أي خادم، ولا تحتفظ بالمحادثة سوى ذاكرة الجلسة في هذا التبويب إلى أن تعيد تعيينها أو تغلق التبويب.",
        },
      },
    ],
  },
];

export const PASSAGES: { doc: KbDoc; passage: Passage; index: number }[] = KB.flatMap((doc) =>
  doc.passages.map((passage, i) => ({ doc, passage, index: i + 1 })),
);

export function findPassage(id: string) {
  return PASSAGES.find((p) => p.passage.id === id);
}

export function findDoc(id: string) {
  return KB.find((d) => d.id === id);
}

/** "KB-03 §2" */
export function passageLabel(id: string): string {
  const hit = findPassage(id);
  return hit ? `${hit.doc.code} §${hit.index}` : id;
}
