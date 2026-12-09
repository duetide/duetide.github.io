/* Duetide interactive demo: the demo's own words (English and Arabic), the demo bar, the
 * "Demo controls" panel, the guided journeys and the step runner (Next/Back, Autoplay).
 * Captions describe only what the product does; where the demo simplifies, they say so. */
(function () {
  "use strict";
  const SQ = window.SQ;
  const h = SQ.h;

  /* ---------------------------------------------------------------- words */
  const W = {
    en: {
      badge: "Demo · sample data",
      controls: "Demo controls",
      closeControls: "Close demo controls",
      reset: "Reset demo",
      resetDone: "The demo is back to its starting state.",
      website: "Website",
      backToSite: "Back to the Duetide website",
      theme: "Theme",
      themeAuto: "Auto",
      themeLight: "Light",
      themeDark: "Dark",
      language: "Language",
      viewAs: "View as",
      panelIntro: "Use Duetide's screens with sample data, or follow a guided journey over them. Nothing you do here is sent anywhere, and Reset demo puts everything back.",
      journeys: "Guided journeys",
      startHere: "Start here",
      forWho: "For: {who}",
      steps: "{count, plural, one {# step} other {# steps}}",
      minutes: "about {count, plural, one {# min} other {# min}}",
      seconds: "about {count} s",
      start: "Start",
      autoplay: "Autoplay",
      startLabel: "Start the journey “{title}”",
      autoplayLabel: "Play the journey “{title}” automatically",
      aboutData: "About this demo",
      dataNote: "Nothing here is a Duetide customer's data or live business data. The invoices are public research data: UCI Online Retail II, an anonymised UK online retailer's invoices from November and December 2011, with the dates moved to 2026 and customers shown as their ID numbers. Contact addresses, the cash balance, the payments, the customer's reply and the scan are example inputs. Every figure on these screens was produced by Duetide's own engine on this data on 6 December 2026 and saved; the demo plays those results back.",
      credit: "Data: Chen, D. (2012). Online Retail II. UCI Machine Learning Repository, CC BY 4.0.",
      simplified: "Simplified in the demo: the screens show saved results, so a new run, your own files, new assistant questions and most settings are not available. Sending is simulated.",
      stepOf: "Step {i} of {n}",
      back: "Back",
      next: "Next",
      done: "Done",
      pause: "Pause",
      resume: "Resume",
      stop: "Stop the journey",
      playing: "Autoplay",
      demoTag: "Demo",
      notInDemo: "{what} is not part of this demo.",
      whatNewRun: "Starting a new run",
      whatUpload: "Uploading your own files",
      whatKey: "Creating API keys",
      replyToast: "New reply from {name}: a promised payment date.",
      fastForward: "Skip ahead to the sending window",
      sentNotice: "{count, plural, one {# message} other {# messages}} accepted by the mail server in the sending window. In the demo nothing is really sent.",
      replyLinkTitle: "The customer's personal reply link. It does not open in the demo.",
      customerNotCaptured: "The demo has the full page of the twelve largest balances only. This customer's figures come from the same saved data.",
      contactReadOnly: "Editing contact details is not part of this demo.",
      assistantRecorded: "Recorded answer. This question was asked once, through Duetide's assistant, on the sample data on 6 December 2026. The demo plays the answer back and cannot ask new questions.",
      assistantOneAnswer: "This demo plays back the one recorded answer below. It does not send new questions.",
      cashScenarioLabel: "Cash in the bank (sample balances)",
      cashScenarioHint: "Three balances, each planned by Duetide's engine on the same invoices and payments. The demo switches between the saved plans; it does not recalculate them.",
      examplePayments: "The three payments are example inputs typed in for this demo.",
      sectionNotInDemo: "Not in this demo",
      sectionNotInDemoBody: "The demo includes Team & roles, API keys and Connections.",
      samplesIntro: "In the demo you choose one of two sample files. In Duetide you upload your own, and it is read on Duetide's server.",
      sampleCsv: "Sample ledger (CSV)",
      sampleScan: "Example scan (JPG)",
      scanAlt: "A printed report titled Accounts receivable, open invoices, marked EXAMPLE INPUT, with eight invoices in AED.",
      scanCaption: "The example scan: a rendered report marked EXAMPLE INPUT, not a real company's ledger.",
      ocrText: "What the OCR read (shown in the demo)",
      importCsvDone: "The sample ledger is already loaded in this demo, so the other screens do not change.",
      importScanDone: "This result is the real import of the scan into a separate sample organisation. The scan's invoices are not added to the sample ledger on the other screens.",
      columnsLocked: "In the demo the columns are read as shown. In Duetide you can change any of them.",
      langNote: "This demo has English and Arabic. Duetide has 28 languages.",
      loading: "Loading the demo…",
      loadFailed: "The demo could not load its data. It needs to be opened from a web server, not from a file.",
      skipToDemo: "Skip to the demo controls",
      tourRegion: "Guided journey",
    },
    ar: {
      badge: "عرض تجريبي · بيانات نموذجية",
      controls: "أدوات العرض",
      closeControls: "إغلاق أدوات العرض",
      reset: "إعادة ضبط العرض",
      resetDone: "عاد العرض إلى حالته الأولى.",
      website: "الموقع",
      backToSite: "العودة إلى موقع Duetide",
      theme: "المظهر",
      themeAuto: "تلقائي",
      themeLight: "فاتح",
      themeDark: "داكن",
      language: "اللغة",
      viewAs: "اعرض بصفتك",
      panelIntro: "استخدم شاشات Duetide ببيانات نموذجية، أو اتبع جولة موجّهة عليها. لا يُرسَل أي شيء تفعله هنا إلى أي جهة، وزر «إعادة ضبط العرض» يعيد كل شيء كما كان.",
      journeys: "جولات موجّهة",
      startHere: "ابدأ من هنا",
      forWho: "لمن: {who}",
      steps: "{count, plural, zero {# خطوة} one {خطوة واحدة} two {خطوتان} few {# خطوات} many {# خطوة} other {# خطوة}}",
      minutes: "نحو {count, plural, one {دقيقة} two {دقيقتين} few {# دقائق} other {# دقيقة}}",
      seconds: "نحو {count} ثانية",
      start: "ابدأ",
      autoplay: "تشغيل تلقائي",
      startLabel: "ابدأ جولة «{title}»",
      autoplayLabel: "شغّل جولة «{title}» تلقائيًا",
      aboutData: "عن هذا العرض",
      dataNote: "لا شيء هنا من بيانات عملاء Duetide ولا من بيانات أعمال حية. الفواتير بيانات بحثية عامة: «Online Retail II» من مستودع UCI، وهي فواتير متجر إلكتروني بريطاني مجهول الهوية من نوفمبر وديسمبر 2011، نُقلت تواريخها إلى 2026 ويظهر العملاء بأرقامهم. عناوين التواصل ورصيد النقد والمدفوعات ورد العميل والمستند الممسوح مدخلات مثالية. كل رقم على هذه الشاشات أنتجه محرك Duetide نفسه على هذه البيانات في 6 ديسمبر 2026 وحُفظ؛ والعرض يعيد تشغيل تلك النتائج.",
      credit: "البيانات: Chen, D. (2012). Online Retail II. UCI Machine Learning Repository، برخصة CC BY 4.0.",
      simplified: "ما بُسّط في العرض: الشاشات تعرض نتائج محفوظة، فلا تتوفر دورة جديدة ولا ملفاتك ولا أسئلة جديدة للمساعد ولا معظم الإعدادات. الإرسال محاكاة.",
      stepOf: "الخطوة {i} من {n}",
      back: "السابق",
      next: "التالي",
      done: "تم",
      pause: "إيقاف مؤقت",
      resume: "متابعة",
      stop: "إنهاء الجولة",
      playing: "تشغيل تلقائي",
      demoTag: "عرض تجريبي",
      notInDemo: "{what} ليس جزءًا من هذا العرض.",
      whatNewRun: "بدء دورة جديدة",
      whatUpload: "رفع ملفاتك الخاصة",
      whatKey: "إنشاء مفاتيح API",
      replyToast: "رد جديد من {name}: موعد سداد موعود.",
      fastForward: "انتقل إلى نافذة الإرسال",
      sentNotice: "{count, plural, one {قبِل خادم البريد رسالة واحدة} two {قبِل خادم البريد رسالتين} few {قبِل خادم البريد # رسائل} other {قبِل خادم البريد # رسالة}} في نافذة الإرسال. في العرض لا يُرسل شيء فعلًا.",
      replyLinkTitle: "رابط الرد الشخصي للعميل. لا يُفتح في العرض.",
      customerNotCaptured: "يتضمن العرض الصفحة الكاملة لأكبر اثني عشر رصيدًا فقط. أرقام هذا العميل من البيانات المحفوظة نفسها.",
      contactReadOnly: "تعديل بيانات التواصل ليس جزءًا من هذا العرض.",
      assistantRecorded: "إجابة مسجّلة. طُرح هذا السؤال مرة واحدة عبر مساعد Duetide على البيانات النموذجية في 6 ديسمبر 2026. يعيد العرض تشغيل الإجابة ولا يستطيع طرح أسئلة جديدة.",
      assistantOneAnswer: "يعيد هذا العرض تشغيل الإجابة المسجّلة الوحيدة أدناه، ولا يرسل أسئلة جديدة.",
      cashScenarioLabel: "النقد في البنك (أرصدة نموذجية)",
      cashScenarioHint: "ثلاثة أرصدة، خطّط محرك Duetide لكلٍّ منها على الفواتير والمدفوعات نفسها. ينتقل العرض بين الخطط المحفوظة ولا يعيد حسابها.",
      examplePayments: "المدفوعات الثلاث مدخلات مثالية أُدخلت لهذا العرض.",
      sectionNotInDemo: "ليس في هذا العرض",
      sectionNotInDemoBody: "يتضمن العرض: الفريق والأدوار، ومفاتيح API، والاتصالات.",
      samplesIntro: "في العرض تختار أحد ملفين نموذجيين. في Duetide ترفع ملفك أنت، ويُقرأ على خادم Duetide.",
      sampleCsv: "دفتر نموذجي (CSV)",
      sampleScan: "مستند ممسوح مثالي (JPG)",
      scanAlt: "تقرير مطبوع بعنوان الذمم المدينة، الفواتير المفتوحة، موسوم EXAMPLE INPUT، فيه ثماني فواتير بالدرهم.",
      scanCaption: "المستند الممسوح المثالي: تقرير مُنشأ موسوم EXAMPLE INPUT، وليس دفتر شركة حقيقية.",
      ocrText: "ما قرأه التعرف الضوئي (يُعرض في العرض التجريبي)",
      importCsvDone: "الدفتر النموذجي محمَّل مسبقًا في هذا العرض، فلا تتغير الشاشات الأخرى.",
      importScanDone: "هذه النتيجة هي الاستيراد الفعلي للمستند الممسوح إلى مؤسسة نموذجية منفصلة. لا تُضاف فواتيره إلى الدفتر النموذجي في الشاشات الأخرى.",
      columnsLocked: "في العرض تُقرأ الأعمدة كما هي معروضة. في Duetide يمكنك تغيير أيٍّ منها.",
      langNote: "يتضمن هذا العرض العربية والإنجليزية. وفي Duetide 28 لغة.",
      loading: "جارٍ تحميل العرض…",
      loadFailed: "تعذّر تحميل بيانات العرض. يجب فتحه من خادم ويب، لا من ملف.",
      skipToDemo: "انتقل إلى أدوات العرض",
      tourRegion: "جولة موجّهة",
    },
  };
  SQ.T = (key, params) => {
    const src = (W[SQ.locale] && W[SQ.locale][key]) || W.en[key] || key;
    return SQ.formatMessage(src, params, { plural: SQ.locale, num: SQ.locale === "en" ? "en-US" : SQ.locale });
  };

  /* ---------------------------------------------------------------- journeys */
  const cardOf = (name, inner) => '[data-tour="card-' + name + '"]' + (inner ? ' [data-tour="' + inner + '"]' : "");
  const J = () => {
    const D = SQ.data;
    const run = "/runs/" + D.run.id;
    const c14096 = "/customers/" + D.actions[0].target;
    const editWrong = (sheetSel) => () => {
      const a = SQ.S.actions[0];
      const s = SQ.openEdit(a, a.payload.body.replace("GBP 23,980.22", "GBP 23,890.22"));
      s.save();
      return sheetSel;
    };
    const ensureApproved = () => SQ.S.actions[0].status === "awaiting_approval" && SQ.approve([SQ.S.actions[0].id]) && (SQ.S.ui.runNotice = { tone: "ok", text: SQ.t("runs")("approve.ok", { head: SQ.t("runs")("approve.headWhat", { count: 1, what: SQ.t("runs")("approve.scheduled", { count: 1 }) }) }), fastForward: true }) && (SQ.S.ui.runTab = "results");
    const ensureSent = () => {
      ensureApproved();
      if (SQ.S.actions[0].status === "approved") {
        SQ.sendScheduled();
        SQ.S.ui.runNotice = { tone: "ok", text: SQ.T("sentNotice", { count: 1 }) };
      }
    };
    const csv = () => Object.assign(SQ.S.ui, { importItem: "csv", importState: "ready", importAck: false, importChecked: false, importResult: null });
    const scan = () => Object.assign(SQ.S.ui, { importItem: "scan", importState: "ready", importAck: false, importChecked: false, importResult: null });
    return [
      {
        id: "story", featured: true,
        title: { en: "Full story", ar: "القصة كاملة" },
        who: { en: "finance managers", ar: "مديرو المالية" },
        desc: { en: "From the ledger to a customer's reply: who to chase and why, checked drafts in English and Arabic, approval, sending and results.", ar: "من الدفتر إلى رد العميل: من نتابع ولماذا، ومسودات مدقّقة بالعربية والإنجليزية، ثم الموافقة والإرسال والنتائج." },
        steps: [
          { route: "/settings?section=connections", target: '[data-tour="import-samples"]', do: () => Object.assign(SQ.S.ui, { importItem: null }),
            en: "It starts with your ledger: an export from your accounting system (CSV, Excel, PDF, or a scan or photo of a report), or a read-only Odoo or Zoho Books (beta) connection. Here we use the sample ledger.",
            ar: "تبدأ القصة بدفترك: ملف مُصدَّر من نظامك المحاسبي (CSV أو إكسل أو PDF أو صورة ممسوحة لتقرير)، أو اتصال للقراءة فقط مع Odoo أو Zoho Books (تجريبي). هنا نستخدم الدفتر النموذجي." },
          { route: "/settings?section=connections", target: '[data-tour="import-preview"]', do: csv,
            en: "Before anything is imported, Duetide shows what it read: 1,799 invoices for 1,212 customers, GBP 767,755.74 still owed. Nothing is imported until you press Import.",
            ar: "قبل استيراد أي شيء تعرض Duetide ما قرأته: 1,799 فاتورة لـ 1,212 عميلًا، والمستحق GBP 767,755.74. لا يُستورد شيء حتى تضغط «استيراد»." },
          { route: "/settings?section=connections", target: '[data-tour="import-checks"]', do: csv,
            en: "It says what to check first: the invoices are in GBP while the company is set to SAR (nothing is converted), customer names are ID numbers, and there are no contact details. For this demo, email addresses for eight customers were added as example inputs.",
            ar: "وتذكر ما يجب التحقق منه أولًا: الفواتير بالجنيه الإسترليني والشركة مضبوطة على الريال (لا يُحوَّل شيء)، وأسماء العملاء أرقام، ولا توجد بيانات تواصل. لهذا العرض أُضيفت عناوين بريد لثمانية عملاء كمدخلات مثالية." },
          { route: "/", target: '[data-tour="today-banner"]',
            en: "A run then reads the ledger, scores every open invoice, decides who to contact by fixed rules, and drafts the messages. Today shows what needs you: 8 messages waiting for your approval.",
            ar: "ثم تقرأ الدورة الدفتر وتقيّم كل فاتورة مفتوحة وتقرر من تتواصل معه بقواعد ثابتة وتكتب مسودات الرسائل. تعرض «اليوم» ما ينتظرك: 8 رسائل بانتظار موافقتك." },
          { route: "/", target: '[data-tour="cash-expected"]',
            en: "And the cash the open invoices are likely to bring in over 4 weeks, with a range. This data has no payment history, so Duetide says it uses due dates and that the range has not been tested yet.",
            ar: "والنقد المتوقع من الفواتير المفتوحة خلال 4 أسابيع مع نطاقه. لا يوجد سجل سداد في هذه البيانات، فتقول Duetide إنها تعتمد تواريخ الاستحقاق وإن النطاق لم يُختبر بعد." },
          { route: run, target: '[data-tour="timeline"]',
            en: "The run's stages. It stops at “Waiting for you”: nothing reaches a customer until a person approves it.",
            ar: "مراحل الدورة. تتوقف عند «بانتظارك»: لا يصل شيء إلى أي عميل حتى يوافق عليه شخص." },
          { route: run, target: cardOf("14096", "why-now"),
            en: "Why this customer, and why now: 29 days overdue, 3 open invoices. The stage (a statement) and the send time come from your collection policy, not from an AI.",
            ar: "لماذا هذا العميل ولماذا الآن: متأخر 29 يومًا، و3 فواتير مفتوحة. المرحلة (كشف حساب) ووقت الإرسال يأتيان من سياسة التحصيل لديك، لا من ذكاء اصطناعي." },
          { route: run, target: cardOf("14096", "action-evidence"),
            en: "Every figure in the draft was re-read from the ledger: each invoice line and the total. “How is this calculated?” lists the checks that ran.",
            ar: "أُعيدت قراءة كل رقم في المسودة من الدفتر: كل سطر فاتورة والإجمالي. ويعرض «كيف يُحسب هذا؟» الفحوص التي أُجريت." },
          { route: run, target: cardOf("14646", "preview"),
            en: "A customer set to Arabic gets the same statement in Arabic, from a fixed template with the same figures.",
            ar: "العميل المضبوط على العربية يتلقى الكشف نفسه بالعربية، من قالب ثابت بالأرقام نفسها." },
          { route: run, target: '[data-tour="edit-error"]', ui: editWrong(),
            en: "You can change the wording, but not the figures. Change the total to GBP 23,890.22 and the ledger check refuses it, as the real API did on this draft.",
            ar: "يمكنك تغيير الصياغة لا الأرقام. غيّر الإجمالي إلى GBP 23,890.22 فيرفضه فحص الدفتر، كما فعلت الواجهة البرمجية الحقيقية مع هذه المسودة." },
          { route: run, target: '[data-tour="approve-14096"]',
            en: "Approve. Only a signed-in owner, admin or approver can do this.",
            ar: "وافِق. لا يستطيع ذلك إلا مالك أو مدير أو مُعتمِد مسجّل الدخول." },
          { route: run, target: '[data-tour="run-notice"]', do: ensureApproved,
            en: "It is after midnight in Riyadh, outside the sending hours, so the message is scheduled for 09:00, the start of the sending window. This is the answer the real API gave.",
            ar: "الوقت بعد منتصف الليل في الرياض، خارج ساعات الإرسال، فتُجدوَل الرسالة للساعة 09:00، بداية نافذة الإرسال. هذا ما أجابت به الواجهة البرمجية الحقيقية." },
          { route: run, target: '[data-tour="result-14096"]', do: ensureSent,
            en: "The demo skips ahead to 09:00. “Sent” means the mail server accepted the message. Nothing is really sent from this page.",
            ar: "ينتقل العرض إلى الساعة 09:00. «أُرسلت» تعني أن خادم البريد قبِل الرسالة. لا يُرسَل شيء فعلًا من هذه الصفحة." },
          { route: "/replies", target: '[data-tour="reply-card"]', do: () => {
            ensureSent();
            SQ.replyArrives();
          },
            en: "The customer answers through the personal link in the message, without logging in: they will pay on Thursday 10 December. This reply was made through the real reply link on the sample data.",
            ar: "يرد العميل عبر الرابط الشخصي في الرسالة دون تسجيل دخول: سيسدد يوم الخميس 10 ديسمبر. أُرسل هذا الرد عبر رابط الرد الحقيقي على البيانات النموذجية." },
          { route: "/customers", target: '[data-tour="customer-14096"]', do: () => {
            ensureSent();
            SQ.replyArrives();
          },
            en: "The customer list shows the contact and the promise. A promise holds reminders for those invoices until its date.",
            ar: "تعرض قائمة العملاء التواصل والوعد. والوعد يوقف التذكيرات لتلك الفواتير حتى موعده." },
          { route: "/results", target: '[data-tour="results-kpis"]', do: () => {
            ensureSent();
            SQ.replyArrives();
          },
            en: "Results are measured from your ledger: messages sent, days sales outstanding, overdue by age. A payment after a reminder is shown as timing, not as proof the reminder caused it.",
            ar: "تُقاس النتائج من دفترك: الرسائل المرسلة، ومتوسط أيام التحصيل، والمتأخرات حسب العمر. والسداد بعد التذكير يُعرض توقيتًا، لا دليلًا على أن التذكير سببه." },
        ],
      },
      {
        id: "import",
        title: { en: "Import a ledger", ar: "استيراد دفتر" },
        who: { en: "whoever keeps the books", ar: "من يمسك الدفاتر" },
        desc: { en: "A file and a scan, and the review step before anything is imported.", ar: "ملف ومستند ممسوح، وخطوة المراجعة قبل استيراد أي شيء." },
        steps: [
          { route: "/settings?section=connections", target: '[data-tour="import-samples"]', do: () => Object.assign(SQ.S.ui, { importItem: null }),
            en: "Your ledger stays in your accounting system. Duetide reads an export (CSV, Excel, PDF, or a scan or photo), or connects read-only to Odoo or Zoho Books (beta). In the demo, pick one of two sample files.",
            ar: "يبقى دفترك في نظامك المحاسبي. تقرأ Duetide ملفًا مُصدَّرًا (CSV أو إكسل أو PDF أو صورة ممسوحة)، أو تتصل للقراءة فقط بـ Odoo أو Zoho Books (تجريبي). في العرض اختر أحد ملفين نموذجيين." },
          { route: "/settings?section=connections", target: '[data-tour="import-preview"]', do: csv,
            en: "Duetide reads the file and shows what importing it would do. Nothing is imported yet.",
            ar: "تقرأ Duetide الملف وتعرض ما سيحدث عند استيراده. لم يُستورد شيء بعد." },
          { route: "/settings?section=connections", target: '[data-tour="import-columns"]', do: csv,
            en: "Each column, what it was read as, and a few of its values. In Duetide you can change any column that was read wrongly.",
            ar: "كل عمود، وكيف قُرئ، وبعض قيمه. في Duetide يمكنك تغيير أي عمود قُرئ خطأً." },
          { route: "/settings?section=connections", target: '[data-tour="import-button"]', do: () => {
            csv();
            SQ.S.ui.importAck = true;
          },
            en: "Points that change what is imported must be read and ticked before Import is enabled.",
            ar: "النقاط التي تغيّر ما يُستورد يجب قراءتها وتأكيدها قبل تفعيل زر «استيراد»." },
          { route: "/settings?section=connections", target: '[data-tour="import-document"]', do: scan,
            en: "A scan or a photo is read by OCR on Duetide's own server. An AI model reads scans only if your organisation has turned the AI assistant on; here it was off.",
            ar: "يُقرأ المستند الممسوح أو الصورة بالتعرف الضوئي على خادم Duetide نفسه. ولا يقرأ نموذج ذكاء اصطناعي المستندات إلا إذا فعّلت مؤسستك المساعد الذكي؛ وكان هنا معطّلًا." },
          { route: "/settings?section=connections", target: '[data-tour="import-button"]', do: scan,
            en: "Import stays off until a person confirms the amounts, dates and invoice numbers against the document. Without that confirmation the API refuses the import, as it did here (409, import_needs_review).",
            ar: "يبقى «استيراد» معطّلًا حتى يؤكد شخص المبالغ والتواريخ وأرقام الفواتير مقابل المستند. ومن دون هذا التأكيد ترفض الواجهة البرمجية الاستيراد، كما حدث هنا (409، import_needs_review)." },
          { route: "/settings?section=connections", target: '[data-tour="import-result"]', do: () => {
            scan();
            SQ.S.ui.importChecked = true;
            SQ.S.ui.importResult = SQ.data.import.scan_result;
            SQ.S.ui.importState = "done";
          },
            en: "Imported: 8 invoices and 8 customers, AED 112,381.50 owed. This was done in a separate sample organisation, so the sample ledger is unchanged.",
            ar: "تم الاستيراد: 8 فواتير و8 عملاء، والمستحق AED 112,381.50. جرى ذلك في مؤسسة نموذجية منفصلة، فلم يتغير الدفتر النموذجي." },
        ],
      },
      {
        id: "morning",
        title: { en: "Morning routine", ar: "روتين الصباح" },
        who: { en: "credit controllers", ar: "مسؤولو الائتمان والتحصيل" },
        desc: { en: "Today, who to chase and why.", ar: "شاشة اليوم: من نتابع ولماذا." },
        steps: [
          { route: "/", target: '[data-tour="today-banner"]',
            en: "Each morning Today answers one question first: what needs me? Here, 8 drafted messages with GBP 125,522.38 overdue in them.",
            ar: "كل صباح تجيب «اليوم» أولًا عن سؤال واحد: ما الذي ينتظرني؟ هنا 8 رسائل مكتوبة فيها GBP 125,522.38 متأخرة." },
          { route: "/", target: '[data-tour="cash-at-risk"]',
            en: "Cash at risk: in a low case, at least GBP 222,089.75 still arrives in the next 4 weeks. It is labelled an estimate, with its method one tap away.",
            ar: "النقد المعرّض للخطر: في الحالة المنخفضة يصل GBP 222,089.75 على الأقل خلال 4 أسابيع. وهو موسوم «تقدير» وطريقته على بُعد نقرة." },
          { route: "/", target: '[data-tour="credit-alerts"]',
            en: "Credit alerts: customers whose open balance is above a recommended limit. It is advice: Duetide never blocks an order or changes your ledger.",
            ar: "تنبيهات الائتمان: عملاء رصيدهم المفتوح فوق الحد الموصى به. إنها نصيحة: لا تمنع Duetide أي طلب ولا تغيّر دفترك." },
          { route: "/customers", target: '[data-tour="customer-14096"]',
            en: "Customers are ordered by what is at risk, each with the reason in words.",
            ar: "يُرتَّب العملاء حسب ما هو معرّض للخطر، ولكلٍّ منهم السبب مكتوبًا." },
          { route: c14096, target: '[data-tour="customer-stats"]',
            en: "One customer: what is overdue, how they usually pay (this data has no payment history yet), and the likely pay date with its range.",
            ar: "عميل واحد: المتأخر عليه، وكيف يسدد عادةً (لا سجل سداد في هذه البيانات بعد)، وتاريخ السداد المرجّح ونطاقه." },
          { route: c14096, target: '[data-tour="credit-limit"]',
            en: "A recommended credit limit, worked out from the customer's own sales, with the reasoning shown.",
            ar: "حد ائتمان موصى به، محسوب من مبيعات العميل نفسه، مع عرض الأسباب." },
          { route: run, target: cardOf("14096"),
            en: "Then the drafts, highest priority first: the overdue amount weighted by the chance it stays unpaid.",
            ar: "ثم المسودات، الأعلى أولوية أولًا: المبلغ المتأخر مرجَّحًا باحتمال بقائه غير مسدد." },
        ],
      },
      {
        id: "approve",
        title: { en: "Approve and send", ar: "الموافقة والإرسال" },
        who: { en: "approvers", ar: "المُعتمِدون" },
        desc: { en: "English and Arabic drafts, an edit the ledger check refuses, approve, skip with a reason, sent with a receipt.", ar: "مسودات بالعربية والإنجليزية، وتعديل يرفضه فحص الدفتر، وموافقة، وتخطٍّ مع سبب، وإرسال بإيصال." },
        steps: [
          { route: run, target: cardOf("14096", "preview"),
            en: "The English draft: a statement of the unpaid invoices, the total, and a personal reply link. It is written from a template, not by AI.",
            ar: "المسودة الإنجليزية: كشف بالفواتير غير المسددة والإجمالي ورابط رد شخصي. تُكتب من قالب لا بالذكاء الاصطناعي." },
          { route: run, target: cardOf("14646", "preview"),
            en: "The Arabic draft for a customer set to Arabic: the same figures, from the Arabic template.",
            ar: "المسودة العربية لعميل مضبوط على العربية: الأرقام نفسها من القالب العربي." },
          { route: run, target: '[data-tour="edit-error"]', ui: editWrong(),
            en: "Edit the wording freely. Change an amount and the ledger check refuses to save: GBP 23,890.22 is not in the ledger.",
            ar: "عدّل الصياغة بحرية. أما إن غيّرت مبلغًا فيرفض فحص الدفتر الحفظ: GBP 23,890.22 غير موجود في الدفتر." },
          { route: run, target: '[data-tour="skip-confirm"]', ui: () => {
            const a = SQ.S.actions.find((x) => x.customer_name === "17511");
            const s = SQ.openSkip([a]);
            s.setWhy("spoke");
            s.note.value = SQ.locale === "ar" ? "سيحوّل المبلغ هذا الأسبوع" : "Will pay by bank transfer this week";
          },
            en: "Skip with a reason. The reason is kept with the decision, and the customer is considered again in the next run.",
            ar: "تخطَّ مع ذكر السبب. يُحفظ السبب مع القرار، ويُنظر في العميل مجددًا في الدورة التالية." },
          { route: run, target: '[data-tour="approve-14096"]', do: () => {
            const a = SQ.S.actions.find((x) => x.customer_name === "17511");
            if (a.status === "awaiting_approval") SQ.skip([a.id], SQ.t("actionSheets")("skip.reason.spoke") + ": " + (SQ.locale === "ar" ? "سيحوّل المبلغ هذا الأسبوع" : "Will pay by bank transfer this week"));
            SQ.S.ui.runNotice = { tone: "ok", text: SQ.t("runs")("skip.done", { count: 1 }) };
          },
            en: "Now approve the first message.",
            ar: "الآن وافِق على الرسالة الأولى." },
          { route: run, target: '[data-tour="run-notice"]', do: ensureApproved,
            en: "Approved outside sending hours, so it is scheduled for 09:00 Riyadh time. Each result shown is what the channel reported.",
            ar: "تمت الموافقة خارج ساعات الإرسال، فجُدولت للساعة 09:00 بتوقيت الرياض. وكل نتيجة معروضة هي ما أبلغت عنه القناة." },
          { route: run, target: '[data-tour="result-14096"]', do: ensureSent,
            en: "Skipping ahead in the demo: “Sent”, accepted by the mail server at 09:00. Nothing is really sent from this page.",
            ar: "بالانتقال إلى الأمام في العرض: «أُرسلت»، وقبِلها خادم البريد الساعة 09:00. لا يُرسل شيء فعلًا من هذه الصفحة." },
          { route: run, target: '[data-tour="result-17511"]', do: ensureSent,
            en: "The skipped message stays on record as “Skipped by you”, with your reason.",
            ar: "تبقى الرسالة المتخطاة مسجّلة بأنها «تخطيتها أنت» مع سببك." },
          { route: "/activity", target: '[data-tour="activity-14096"]', do: ensureSent,
            en: "Activity lists every message with its exact status: waiting, scheduled, sent, or skipped with the reason.",
            ar: "يسرد «النشاط» كل رسالة بحالتها الدقيقة: بالانتظار، أو مجدولة، أو مرسلة، أو متخطاة مع السبب." },
        ],
      },
      {
        id: "cash",
        title: { en: "Cash", ar: "السيولة" },
        who: { en: "finance managers and CFOs", ar: "مديرو المالية والمديرون الماليون" },
        desc: { en: "When could we run short, and who to chase first to close the gap.", ar: "متى قد ينقص النقد، ومن نتابع أولًا لسد الفجوة." },
        steps: [
          { route: "/cash", target: '[data-tour="cash-headline"]', do: () => (SQ.S.cashBalance = "50000"),
            en: "With GBP 50,000 in the bank, a GBP 20,000 buffer and three example payments, the first day cash could fall below the buffer is 14 December, in the low case.",
            ar: "مع GBP 50,000 في البنك وحد أدنى GBP 20,000 وثلاث مدفوعات مثالية، أول يوم قد ينخفض فيه النقد عن الحد الأدنى هو 14 ديسمبر في الحالة المنخفضة." },
          { route: "/cash", target: '[data-tour="cash-chart"]', do: () => (SQ.S.cashBalance = "50000"),
            en: "The expected balance, its likely range and the low case, day by day for 60 days. Collections use the same pay-date estimates as the daily run.",
            ar: "الرصيد المتوقع ونطاقه المرجّح والحالة المنخفضة، يومًا بيوم لمدة 60 يومًا. وتعتمد التحصيلات تقديرات تواريخ السداد نفسها في الدورة اليومية." },
          { route: "/cash", target: '[data-tour="cash-chase"]', do: () => (SQ.S.cashBalance = "50000"),
            en: "Who to chase first: invoices whose money would otherwise likely arrive after the gap, until the shortfall is covered. The run puts these customers first; you still approve every message.",
            ar: "من نتابع أولًا: فواتير يُرجّح أن يصل مالها بعد الفجوة ما لم نتابعها، حتى يُغطّى العجز. تضع الدورة هؤلاء العملاء أولًا، وتبقى موافقتك على كل رسالة." },
          { route: "/cash", target: '[data-tour="cash-headline"]', do: () => (SQ.S.cashBalance = "30000"),
            en: "With GBP 30,000 instead, even the expected balance dips below the buffer on 14 December, and the shortfall grows to GBP 40,132.50.",
            ar: "ومع GBP 30,000 بدلًا من ذلك، ينخفض حتى الرصيد المتوقع عن الحد الأدنى في 14 ديسمبر، ويرتفع العجز إلى GBP 40,132.50." },
          { route: "/cash", target: '[data-tour="cash-headline"]', do: () => (SQ.S.cashBalance = "80000"),
            en: "With GBP 80,000 there is no gap in the next 60 days.",
            ar: "ومع GBP 80,000 لا توجد فجوة خلال الأيام الستين القادمة." },
          { route: "/cash", target: '[data-tour="cash-position"]', do: () => (SQ.S.cashBalance = "50000"),
            en: "These three balances are the engine's own saved plans. The demo switches between them; it does not recalculate.",
            ar: "هذه الأرصدة الثلاثة خطط محفوظة من المحرك نفسه. ينتقل العرض بينها ولا يعيد الحساب." },
        ],
      },
      {
        id: "assistant",
        title: { en: "Ask the assistant", ar: "اسأل المساعد" },
        who: { en: "anyone with a question", ar: "كل من لديه سؤال" },
        desc: { en: "A question answered with the rows it used.", ar: "سؤال يُجاب عنه مع الصفوف التي استُخدمت." },
        steps: [
          { route: "/assistant", target: '[data-tour="assistant-suggestion"]', do: () => (SQ.S.ui.assistantOpen = false),
            en: "Ask about your receivables in your own words. The assistant only reads: it cannot change data or send anything. An admin turns it on, and questions then go to OpenAI.",
            ar: "اسأل عن ذممك المدينة بكلماتك. المساعد يقرأ فقط: لا يستطيع تغيير البيانات ولا إرسال أي شيء. يفعّله مدير، وعندها تُرسل الأسئلة إلى OpenAI." },
          { route: "/assistant", target: '[data-tour="assistant-steps"]', do: () => Object.assign(SQ.S.ui, { assistantOpen: true, assistantProgress: 1 }),
            en: "It looked things up in the ledger: an overview, then the overdue invoices.",
            ar: "بحث في الدفتر: نظرة عامة، ثم الفواتير المتأخرة." },
          { route: "/assistant", target: '[data-tour="assistant-answer"] .as-answer', do: () => Object.assign(SQ.S.ui, { assistantOpen: true, assistantProgress: 1 }),
            en: "The answer, with a [ledger] citation for where its figures came from. This is a real answer, recorded once on the sample data; we checked its figures against the file.",
            ar: "الإجابة، مع إشارة [ledger] إلى مصدر أرقامها. هذه إجابة حقيقية سُجّلت مرة واحدة على البيانات النموذجية، وقد طابقنا أرقامها مع الملف." },
          { route: "/assistant", target: '[data-tour="assistant-check"]', do: () => Object.assign(SQ.S.ui, { assistantOpen: true, assistantProgress: 1 }),
            en: "Duetide then checks that every figure appears in what the lookups returned: 23 of 23 here. That confirms where a figure came from, not that the reasoning is right, so the sources are listed for you to check.",
            ar: "ثم تتحقق Duetide من أن كل رقم يظهر فيما أعادته عمليات البحث: 23 من 23 هنا. هذا يؤكد مصدر الرقم لا صحة الاستنتاج، لذلك تُعرض المصادر لتتحقق منها." },
        ],
      },
      {
        id: "roles",
        title: { en: "Roles and safety", ar: "الأدوار والأمان" },
        who: { en: "owners and IT", ar: "المالكون وفرق تقنية المعلومات" },
        desc: { en: "A viewer cannot approve, API keys cannot approve, nothing is sent without approval.", ar: "المُطّلع لا يوافق، ومفاتيح API لا توافق، ولا يُرسل شيء دون موافقة." },
        steps: [
          { route: "/settings?section=team", target: '[data-tour="role-viewer"]', do: () => (SQ.S.role = "owner"),
            en: "Four roles. Owners and admins manage the organisation, approvers review and approve ordinary messages, and viewers can look but not change or approve.",
            ar: "أربعة أدوار. المالكون والمديرون يديرون المؤسسة، والمُعتمِدون يراجعون الرسائل العادية ويوافقون عليها، والمُطّلعون يشاهدون دون تعديل أو موافقة." },
          { route: run, target: '[data-tour="viewer-note"]', do: () => (SQ.S.role = "viewer"),
            en: "Now viewing as a viewer: drafts are visible, Approve is disabled, and Edit and Skip are not offered.",
            ar: "الآن بصفة مُطّلع: المسودات ظاهرة، وزر الموافقة معطّل، ولا يظهر التعديل ولا التخطي." },
          { route: run, target: '[data-tour="approve-14096"]', do: () => (SQ.S.role = "viewer"),
            en: "If a viewer's approval reached the API anyway, it would be refused: “Your role cannot do this (actions:approve).” That 403 was recorded on the sample organisation.",
            ar: "ولو وصلت موافقة المُطّلع إلى الواجهة البرمجية لرُفضت: «Your role cannot do this (actions:approve)». سُجّل هذا الرفض (403) على المؤسسة النموذجية." },
          { route: "/settings?section=api-keys", target: '[data-tour="apikeys-explain"]', do: () => (SQ.S.role = "owner"),
            en: "API keys are for integrations: they read data, upload exports and start runs, but can never approve a message. An approval sent with a key got the same 403.",
            ar: "مفاتيح API للتكامل: تقرأ البيانات وترفع الملفات وتبدأ الدورات، لكنها لا توافق على أي رسالة أبدًا. وقد لقيت موافقة أُرسلت بمفتاح الرفض نفسه (403)." },
          { route: run, target: '[data-tour="timeline"]', do: () => (SQ.S.role = "owner"),
            en: "Nothing is sent without approval: this organisation's policy approves nothing automatically (“0 auto-approved” in the draft step). Messages to slower payers or about a returned cheque always wait for a person.",
            ar: "لا يُرسل شيء دون موافقة: سياسة هذه المؤسسة لا توافق تلقائيًا على شيء («0 auto-approved» في مرحلة الكتابة). والرسائل إلى المتأخرين في السداد أو بشأن شيك مرتجع تنتظر شخصًا دائمًا." },
        ],
      },
    ];
  };
  SQ.journeys = () => (SQ._journeys = SQ._journeys || J());

  const lc = (o) => (o && (o[SQ.locale] || o.en)) || "";
  // Reading time per caption. "?speed=N" (used by the demo's own automated check) divides it.
  const speed = Math.max(1, Number(new URLSearchParams(location.search).get("speed")) || 1);
  const readMs = (text) => Math.max(6500, Math.min(15000, 3000 + text.length * 55));
  const dwell = (text) => readMs(text) / speed;
  const journeyMs = (j) => j.steps.reduce((s, st) => s + readMs(lc(st)) + 600, 0);
  const durationText = (j) => {
    const ms = journeyMs(j);
    return ms < 60000 ? SQ.T("seconds", { count: Math.round(ms / 5000) * 5 }) : SQ.T("minutes", { count: Math.max(1, Math.round(ms / 60000 * 2) / 2) });
  };

  /* ---------------------------------------------------------------- the runner */
  const R = (SQ.runner = { journey: null, i: 0, auto: false, paused: false, timer: null });
  SQ.tourRunning = false;
  function applyStep(j, i, replay) {
    const st = j.steps[i];
    if (st.do) st.do();
    if (!replay && st.ui) {
      SQ.closeAllSheets();
    }
  }
  SQ.startJourney = (id, auto) => {
    const j = SQ.journeys().find((x) => x.id === id);
    if (!j) return;
    stopTimer();
    SQ.reset();
    Object.assign(R, { journey: j, i: 0, auto: !!auto, paused: false });
    SQ.tourRunning = true;
    if (window.innerWidth < 1280) SQ.setPanel(false);
    showStep(0);
  };
  SQ.stopJourney = () => {
    stopTimer();
    const had = R.journey;
    R.journey = null;
    SQ.tourRunning = false;
    SQ.closeAllSheets();
    if (SQ.S.role !== "owner") SQ.S.role = "owner";
    drawCoach();
    SQ.render({ keepScroll: true });
    if (had) {
      const b = document.querySelector('[data-journey="' + had.id + '"] .demo-start');
      if (b) b.focus();
      else document.getElementById("demo-controls-btn").focus();
    }
  };
  function stopTimer() {
    if (R.timer) clearTimeout(R.timer);
    R.timer = null;
  }
  function showStep(i, back) {
    const j = R.journey;
    stopTimer();
    SQ.closeAllSheets();
    if (back) {
      // Back replays the journey's state up to that step from a clean start.
      const role = SQ.S.role;
      SQ.S = SQ.fresh();
      SQ.S.role = role;
      for (let k = 0; k <= i; k++) applyStep(j, k, true);
    } else applyStep(j, i, false);
    R.i = i;
    const st = j.steps[i];
    SQ.tourFast = true;
    const path = st.route;
    if ((location.hash || "#/").slice(1) !== path) location.hash = "#" + path;
    SQ.render({ keepScroll: false, tour: true });
    if (st.ui) st.ui();
    SQ.tourFast = false;
    drawCoach();
    requestAnimationFrame(() => {
      const el = document.querySelector(st.target);
      if (el) el.scrollIntoView({ block: "center", behavior: SQ.reducedMotion() ? "auto" : "smooth" });
      setTimeout(positionCoach, SQ.reducedMotion() ? 0 : 350);
      positionCoach();
    });
    schedule();
  }
  function schedule() {
    stopTimer();
    if (!R.journey || !R.auto || R.paused) return;
    const st = R.journey.steps[R.i];
    R.timer = setTimeout(() => {
      if (R.i < R.journey.steps.length - 1) showStep(R.i + 1);
      else SQ.stopJourney();
    }, dwell(lc(st)));
  }
  SQ.tourNext = () => {
    if (!R.journey) return;
    if (R.i < R.journey.steps.length - 1) showStep(R.i + 1);
    else SQ.stopJourney();
  };
  SQ.tourBack = () => {
    if (R.journey && R.i > 0) showStep(R.i - 1, true);
  };
  SQ.tourPause = () => {
    R.paused = !R.paused;
    drawCoach();
    schedule();
    const b = document.getElementById("demo-pause");
    b && b.focus();
  };

  /* ---------------------------------------------------------------- coach mark */
  let coach, ring;
  function drawCoach() {
    if (!coach) {
      coach = h("section.demo-coach#demo-coach", { role: "region", "aria-label": SQ.T("tourRegion"), hidden: true });
      ring = h("div.demo-ring", { "aria-hidden": "true", hidden: true });
      coach.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          SQ.stopJourney();
        }
      });
    }
    if (!R.journey) {
      coach.hidden = true;
      ring.hidden = true;
      return;
    }
    const j = R.journey;
    const st = j.steps[R.i];
    const last = R.i === j.steps.length - 1;
    coach.setAttribute("aria-label", SQ.T("tourRegion"));
    coach.innerHTML = "";
    coach.appendChild(h("div.demo-coachHead", h("span.demo-coachTitle", lc(j.title)), h("span.demo-coachCount", SQ.T("stepOf", { i: R.i + 1, n: j.steps.length })),
      h("button.demo-x", { type: "button", "aria-label": SQ.T("stop"), onclick: SQ.stopJourney }, "×")));
    coach.appendChild(h("div.demo-progress", { "aria-hidden": "true" }, h("span", { style: { width: ((R.i + 1) / j.steps.length) * 100 + "%" } })));
    coach.appendChild(h("p.demo-caption", { "aria-live": "polite", id: "demo-caption" }, lc(st)));
    coach.appendChild(h("div.demo-coachFoot",
      R.auto ? h("button.demo-btn#demo-pause", { type: "button", onclick: SQ.tourPause, "aria-pressed": String(R.paused) }, R.paused ? "▶ " + SQ.T("resume") : "❚❚ " + SQ.T("pause")) : null,
      h("span.demo-spacer"),
      h("button.demo-btn", { type: "button", onclick: SQ.tourBack, disabled: R.i === 0 }, SQ.T("back")),
      h("button.demo-btn.demo-btnPrimary#demo-next", { type: "button", onclick: SQ.tourNext }, last ? SQ.T("done") : SQ.T("next"))));
    coach.hidden = false;
    place();
    if (!R.auto || R.paused) {
      const n = document.getElementById("demo-next");
      n && n.focus({ preventScroll: true });
    } else {
      const p = document.getElementById("demo-pause");
      if (p && !coach.contains(document.activeElement)) p.focus({ preventScroll: true });
    }
  }
  function place() {
    // Inside an open sheet (a modal <dialog> is in the top layer), else on the page.
    const host = document.querySelector("dialog[open]") || document.body;
    if (coach.parentNode !== host) host.appendChild(coach);
    if (ring.parentNode !== host) host.appendChild(ring);
  }
  function positionCoach() {
    if (!R.journey || !coach) return;
    place();
    const st = R.journey.steps[R.i];
    const el = document.querySelector(st.target);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw < 640;
    if (el) {
      const r = el.getBoundingClientRect();
      ring.hidden = false;
      Object.assign(ring.style, { top: r.top - 6 + "px", left: r.left - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px" });
      if (phone) {
        Object.assign(coach.style, { top: "", bottom: "", left: "", right: "" });
        coach.classList.add("demo-coachDock");
        const below = r.top + r.height / 2 < vh / 2;
        coach.classList.toggle("demo-coachTop", !below);
      } else {
        coach.classList.remove("demo-coachDock", "demo-coachTop");
        const cw = Math.min(380, vw - 32);
        const ch = coach.offsetHeight || 180;
        let top = r.bottom + 14;
        if (top + ch > vh - 12) top = r.top - ch - 14;
        if (top < 56) top = Math.min(vh - ch - 12, Math.max(56, r.top + 12));
        let left = Math.min(Math.max(16, r.left), vw - cw - 16);
        Object.assign(coach.style, { top: top + "px", left: left + "px", width: cw + "px", bottom: "", right: "" });
      }
    } else {
      ring.hidden = true;
      coach.classList.toggle("demo-coachDock", phone);
      if (!phone) Object.assign(coach.style, { top: "", left: "", bottom: "24px", right: "24px", width: "380px" });
    }
  }
  SQ.positionCoach = positionCoach;
  window.addEventListener("resize", () => requestAnimationFrame(positionCoach));
  window.addEventListener("scroll", () => requestAnimationFrame(positionCoach), true);

  /* ---------------------------------------------------------------- panel + bar */
  const store = {
    get: (k) => {
      try {
        return window.localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set: (k, v) => {
      try {
        window.localStorage.setItem(k, v);
      } catch (e) {
        /* private mode: per-visit only */
      }
    },
  };
  SQ.store = store;
  SQ.panelOpen = false;
  SQ.setPanel = (open, focus) => {
    SQ.panelOpen = open;
    document.body.classList.toggle("demo-panelOpen", open);
    const p = document.getElementById("demo-panel");
    const b = document.getElementById("demo-controls-btn");
    if (p) p.hidden = !open;
    if (b) b.setAttribute("aria-expanded", String(open));
    if (open) store.set("saqia-demo-seen", "1");
    if (open && focus && p) p.querySelector("h2").focus();
    if (!open && focus && b) b.focus();
    requestAnimationFrame(positionCoach);
  };
  SQ.setTheme = (theme) => {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
    store.set("saqia-demo-theme", theme);
    drawChrome();
  };
  const theme = () => document.documentElement.getAttribute("data-theme") || "auto";

  function drawChrome() {
    const bar = document.getElementById("demo-bar");
    bar.innerHTML = "";
    bar.appendChild(h("div.demo-barInner",
      h("a.demo-site", { href: "../", "aria-label": SQ.T("backToSite") }, SQ.brandMark(26, "demo-mark"), h("span.demo-siteText", SQ.T("website"))),
      h("span.demo-badge", h("span", { "aria-hidden": "true" }, "●"), " " + SQ.T("badge")),
      h("span.demo-spacer"),
      h("button.demo-btn.demo-btnPrimary#demo-controls-btn", { type: "button", "aria-expanded": String(SQ.panelOpen), "aria-controls": "demo-panel", onclick: () => SQ.setPanel(!SQ.panelOpen, true) }, h("span", { "aria-hidden": "true" }, "☰ "), h("span.demo-hideNarrow", SQ.T("controls")), h("span.srOnly.demo-showNarrow", SQ.T("controls"))),
      h("button.demo-btn", { type: "button", onclick: () => {
        SQ.stopJourney();
        SQ.reset();
        SQ.render();
        SQ.toast(SQ.T("resetDone"));
      } }, h("span", { "aria-hidden": "true" }, "↺ "), h("span.demo-hideNarrow", SQ.T("reset")), h("span.srOnly.demo-showNarrow", SQ.T("reset")))));
    const panel = document.getElementById("demo-panel");
    panel.innerHTML = "";
    panel.hidden = !SQ.panelOpen;
    const seg = (label, value, opts, onChange) => h("div.demo-field", h("span.demo-fieldLabel", { id: "lbl-" + label }, SQ.T(label)), h("div.demo-seg", { role: "radiogroup", "aria-labelledby": "lbl-" + label },
      opts.map(([v, text]) => h("button", { type: "button", role: "radio", "aria-checked": String(v === value), onclick: () => onChange(v) }, text))));
    panel.appendChild(h("div.demo-panelHead", h("h2#demo-panel-title", { tabindex: "-1" }, SQ.T("controls")), h("button.demo-x", { type: "button", "aria-label": SQ.T("closeControls"), onclick: () => SQ.setPanel(false, true) }, "×")));
    panel.appendChild(h("p.demo-intro", SQ.T("panelIntro")));
    panel.appendChild(h("div.demo-settings",
      seg("language", SQ.locale, [["en", "English"], ["ar", "العربية"]], (v) => SQ.setLocale(v)),
      seg("theme", theme(), [["auto", SQ.T("themeAuto")], ["light", SQ.T("themeLight")], ["dark", SQ.T("themeDark")]], SQ.setTheme),
      seg("viewAs", SQ.S.role, [["owner", SQ.roleLabel("owner")], ["viewer", SQ.roleLabel("viewer")]], (v) => {
        SQ.S.role = v;
        SQ.render({ keepScroll: true });
        drawChrome();
      })));
    panel.appendChild(h("h3.demo-h3", SQ.T("journeys")));
    panel.appendChild(h("ul.demo-journeys", SQ.journeys().map((j) =>
      h("li.demo-journey" + (j.featured ? ".demo-featured" : ""), { "data-journey": j.id, "data-active": R.journey && R.journey.id === j.id ? "yes" : undefined },
        j.featured ? h("span.demo-flag", SQ.T("startHere")) : null,
        h("h4", lc(j.title)), h("p.demo-desc", lc(j.desc)),
        h("p.demo-meta", h("span", SQ.T("forWho", { who: lc(j.who) })), h("span", "· " + SQ.T("steps", { count: j.steps.length })), h("span", "· " + durationText(j))),
        h("div.demo-actions",
          h("button.demo-btn.demo-btnPrimary.demo-start", { type: "button", "aria-label": SQ.T("startLabel", { title: lc(j.title) }), onclick: () => SQ.startJourney(j.id, false) }, SQ.T("start")),
          h("button.demo-btn", { type: "button", "aria-label": SQ.T("autoplayLabel", { title: lc(j.title) }), onclick: () => SQ.startJourney(j.id, true) }, "▶ " + SQ.T("autoplay")))))));
    panel.appendChild(h("details.demo-about", h("summary", SQ.T("aboutData")), h("p", SQ.T("dataNote")), h("p", SQ.T("simplified")),
      h("p", SQ.T("credit") + " ", h("a", { href: "https://doi.org/10.24432/C5CG6D", rel: "noopener" }, "doi.org/10.24432/C5CG6D"))));
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") SQ.setPanel(false, true);
    });
  }
  SQ.drawChrome = drawChrome;
  SQ.drawCoach = drawCoach;

  /* ---------------------------------------------------------------- toast */
  let toastTimer;
  SQ.toast = (text, link) => {
    const el = document.getElementById("demo-toast");
    if (!el) return;
    clearTimeout(toastTimer);
    el.innerHTML = "";
    if (!text) {
      el.hidden = true;
      return;
    }
    el.appendChild(h("span", text));
    if (link) el.appendChild(h("a", { href: "#" + link.href, onclick: () => (el.hidden = true) }, link.label));
    el.appendChild(h("button.demo-x", { type: "button", "aria-label": SQ.t("common")("action.close"), onclick: () => (el.hidden = true) }, "×"));
    el.hidden = false;
    toastTimer = setTimeout(() => (el.hidden = true), 7000);
  };
})();
