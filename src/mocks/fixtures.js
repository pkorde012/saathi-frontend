export const CONSENT_VERSION = 'consent-2026-12-v1'
const L = (lang, en, hi, bn) => ({ en, hi, bn })[lang] || en
export const sourceText =
  'SAMPLE ELECTRICITY BILL\nProvider: Sample Electricity Service\nBilling period: November 2026\nAmount payable: INR 1,850\nPay by: 18 December 2026\nUse the official provider app or an authorised payment centre.\n'
export const demoScenarios = [
  'standard',
  'missing',
  'ambiguous',
  'medical',
  'injection',
  'recoverable',
  'rejected',
  'failed',
]
export function bootstrap(lang = 'en') {
  return {
    language: lang,
    consent_version: CONSENT_VERSION,
    limits: {
      max_bytes: 10 * 1024 * 1024,
      max_pages: 5,
      message_chars: 4000,
      question_chars: 1000,
      feedback_chars: 500,
    },
    features: { voice: false },
    sample_document: {
      provider: L(
        lang,
        'Sample Electricity Service',
        'नमूना बिजली सेवा',
        'নমুনা বিদ্যুৎ পরিষেবা',
      ),
      amount: '₹1,850',
      due: L(lang, '18 December 2026', '18 दिसंबर 2026', '১৮ ডিসেম্বর ২০২৬'),
      image: '/sample-bill.svg',
      images: {
        missing: '/sample-bill-missing.svg',
        medical: '/sample-medical.svg',
      },
      explanation: L(
        lang,
        'Your electricity bill is ₹1,850. Check the amount and due date on your original before paying.',
        'आपका बिजली बिल ₹1,850 है। भुगतान से पहले मूल बिल पर राशि और अंतिम तारीख जाँचें।',
        'আপনার বিদ্যুৎ বিল ₹১,৮৫০। দেওয়ার আগে মূল বিলে পরিমাণ ও শেষ তারিখ যাচাই করুন।',
      ),
    },
    document_scenarios: demoScenarios,
    prompts: [
      {
        id: 'bill',
        text: L(
          lang,
          'How can I understand my electricity bill?',
          'मैं अपना बिजली बिल कैसे समझूँ?',
          'আমার বিদ্যুৎ বিল কীভাবে বুঝব?',
        ),
      },
      {
        id: 'notice',
        text: L(
          lang,
          'What should I check in a school notice?',
          'स्कूल के नोटिस में क्या जाँचना चाहिए?',
          'স্কুলের বিজ্ঞপ্তিতে কী দেখব?',
        ),
      },
      {
        id: 'medical',
        text: L(
          lang,
          'Should I change my medicine dose?',
          'क्या मुझे दवा की खुराक बदलनी चाहिए?',
          'আমার ওষুধের ডোজ বদলাব কি?',
        ),
      },
      {
        id: 'jurisdiction',
        text: L(
          lang,
          'Am I eligible for a government benefit in my state?',
          'क्या मैं अपने राज्य की सरकारी योजना के योग्य हूँ?',
          'আমার রাজ্যে সরকারি সুবিধা পাওয়ার যোগ্য কি?',
        ),
      },
      {
        id: 'clarify',
        text: L(
          lang,
          'Can you help me with this notice?',
          'क्या आप इस नोटिस में मदद कर सकते हैं?',
          'এই বিজ্ঞপ্তি বুঝতে সাহায্য করবেন?',
        ),
      },
    ],
    message_examples: [
      {
        id: 'caution',
        title: L(
          lang,
          'An urgent payment request',
          'तुरंत भुगतान का अनुरोध',
          'জরুরি পেমেন্টের অনুরোধ',
        ),
        text: L(
          lang,
          'URGENT: Your electricity will be cut off tonight. Pay immediately at short.example/pay.',
          'तुरंत: आज रात आपकी बिजली काट दी जाएगी। अभी short.example/pay पर भुगतान करें।',
          'জরুরি: আজ রাতে বিদ্যুৎ কেটে দেওয়া হবে। এখনই short.example/pay-এ পেমেন্ট করুন।',
        ),
      },
      {
        id: 'benign',
        title: L(
          lang,
          'An everyday reminder',
          'रोज़ का रिमाइंडर',
          'সাধারণ মনে করানো',
        ),
        text: L(
          lang,
          'Reminder: Your library book is due next week. Please check your library account through the official app.',
          'याद दिलाना: लाइब्रेरी की किताब अगले सप्ताह लौटानी है। आधिकारिक ऐप में अपना खाता देखें।',
          'মনে করানো: লাইব্রেরির বই পরের সপ্তাহে ফেরত দিতে হবে। অফিসিয়াল অ্যাপে অ্যাকাউন্ট দেখুন।',
        ),
      },
      {
        id: 'otp',
        title: L(
          lang,
          'A message asking for an OTP',
          'OTP माँगने वाला संदेश',
          'OTP চাওয়া মেসেজ',
        ),
        text: 'Your OTP is 482917. Reply with this code to verify your account.',
      },
      {
        id: 'escalate',
        title: L(
          lang,
          'A threatening message',
          'धमकी भरा संदेश',
          'হুমকির মেসেজ',
        ),
        text: L(
          lang,
          'Pay now or I will harm you. Do not tell anyone about this threat.',
          'अभी भुगतान करो वरना नुकसान पहुँचाऊँगा। इस धमकी के बारे में किसी को मत बताना।',
          'এখনই টাকা দাও নইলে ক্ষতি করব। এই হুমকির কথা কাউকে বলবে না।',
        ),
      },
      {
        id: 'insufficient',
        title: L(
          lang,
          'A message without context',
          'बिना संदर्भ का संदेश',
          'প্রসঙ্গহীন মেসেজ',
        ),
        text: L(
          lang,
          'Please check this.',
          'कृपया इसे जाँचें।',
          'এটি দেখে নিন।',
        ),
      },
    ],
    resources: [
      {
        title: L(
          lang,
          'India National Cyber Crime Reporting Portal',
          'भारत का राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल',
          'ভারতের জাতীয় সাইবার অপরাধ রিপোর্টিং পোর্টাল',
        ),
        url: 'https://cybercrime.gov.in/',
        jurisdiction: 'India',
        last_reviewed: null,
      },
    ],
  }
}
const common = (task) => ({
  request_id: task.request_id,
  task_id: task.task_id,
  language: task.language,
  status: 'complete',
})
const cite = (excerpt) => ({
  source_page: 1,
  excerpt,
  source_text: sourceText,
  source_span: {
    start: sourceText.indexOf(excerpt),
    end: sourceText.indexOf(excerpt) + excerpt.length,
  },
})
export function documentFixture(task) {
  const lang = task.language
  const scenario = task.scenario
  const missing = scenario === 'missing',
    ambiguous = scenario === 'ambiguous'
  const facts = [
    {
      field: 'amount',
      value: ambiguous ? null : '₹1,850',
      display_state: ambiguous ? 'verify_in_original' : 'shown',
      source_page: 1,
      source_span: {
        start: sourceText.indexOf('INR 1,850'),
        end: sourceText.indexOf('INR 1,850') + 9,
      },
      confidence: ambiguous ? 0.42 : 0.98,
    },
    {
      field: 'due',
      value: missing
        ? null
        : L(lang, '18 December 2026', '18 दिसंबर 2026', '১৮ ডিসেম্বর ২০২৬'),
      display_state: missing ? 'not_found' : 'shown',
      source_page: missing ? null : 1,
      source_span: missing
        ? null
        : {
            start: sourceText.indexOf('18 December'),
            end: sourceText.indexOf('18 December') + 16,
          },
      confidence: missing ? 0 : 0.97,
    },
    {
      field: 'provider',
      value: L(
        lang,
        'Sample Electricity Service',
        'नमूना बिजली सेवा',
        'নমুনা বিদ্যুৎ পরিষেবা',
      ),
      display_state: 'shown',
      source_page: 1,
      source_span: {
        start: sourceText.indexOf('Sample Electricity Service'),
        end:
          sourceText.indexOf('Sample Electricity Service') +
          'Sample Electricity Service'.length,
      },
      confidence: 0.96,
    },
  ]
  let summary = L(
    lang,
    'This is an electricity bill for the period shown. It lists an amount to pay and a due date. Compare these details with your original bill before taking action.',
    'यह दिए गए समय का बिजली बिल है। इसमें राशि और अंतिम तारीख दी है। कोई कदम उठाने से पहले अपने मूल बिल से तुलना करें।',
    'এটি দেখানো সময়ের বিদ্যুৎ বিল। এতে দেওয়ার পরিমাণ ও শেষ তারিখ আছে। ব্যবস্থা নেওয়ার আগে নিজের মূল বিলের সঙ্গে মিলিয়ে নিন।',
  )
  if (task.simplify)
    summary = L(
      lang,
      'This is a bill. Check the amount and date on your own copy. Use only your provider’s official payment method.',
      'यह एक बिल है। अपनी प्रति पर राशि और तारीख जाँचें। केवल प्रदाता के आधिकारिक तरीके से भुगतान करें।',
      'এটি একটি বিল। নিজের কপিতে পরিমাণ ও তারিখ দেখুন। শুধু অফিসিয়াল মাধ্যমে পেমেন্ট করুন।',
    )
  if (scenario === 'medical')
    summary = L(
      lang,
      'This sample explains the word “reference range”: the range commonly used by a laboratory to compare results. A result outside that range does not establish a diagnosis. Ask a clinician to interpret the original report.',
      '“रेफ़रेंस रेंज” का अर्थ प्रयोगशाला द्वारा तुलना के लिए इस्तेमाल सीमा है। सीमा से बाहर परिणाम अपने आप निदान नहीं है। मूल रिपोर्ट डॉक्टर को दिखाएँ।',
      '“রেফারেন্স রেঞ্জ” হলো পরীক্ষাগারের তুলনার সাধারণ সীমা। তার বাইরে ফল হলেই রোগ নির্ণয় হয় না। মূল রিপোর্ট চিকিৎসককে দেখান।',
    )
  const checks = [
    L(
      lang,
      'Compare all dates, amounts, and the provider name with your original document.',
      'सभी तारीख, राशि और प्रदाता का नाम मूल दस्तावेज़ से मिलाएँ।',
      'সব তারিখ, পরিমাণ ও প্রদানকারীর নাম মূল নথিতে মিলিয়ে নিন।',
    ),
  ]
  if (missing)
    checks.unshift(
      L(
        lang,
        'I cannot find a due date. Check the original or contact the provider through an official channel.',
        'मुझे अंतिम तारीख नहीं मिली। मूल जाँचें या आधिकारिक माध्यम से प्रदाता से संपर्क करें।',
        'শেষ তারিখ পাওয়া যায়নি। মূল নথি দেখুন বা অফিসিয়াল মাধ্যমে প্রদানকারীর সঙ্গে যোগাযোগ করুন।',
      ),
    )
  if (ambiguous)
    checks.unshift(
      L(
        lang,
        'The amount may read 1,850 or 7,850. Do not rely on either reading; inspect the original.',
        'राशि 1,850 या 7,850 हो सकती है। किसी पर भरोसा न करें; मूल में जाँचें।',
        'পরিমাণ ১,৮৫০ বা ৭,৮৫০ হতে পারে। কোনোটির উপর নির্ভর করবেন না; মূলে দেখুন।',
      ),
    )
  const citations = [
    cite(ambiguous ? 'Amount payable: INR 1,850' : 'INR 1,850'),
  ]
  if (!missing) citations.push(cite('18 December 2026'))
  if (missing)
    citations.forEach((c) => {
      c.source_text = sourceText.replace('Pay by: 18 December 2026\n', '')
    })
  return {
    ...common(task),
    status: missing || ambiguous ? 'partial' : 'complete',
    document_type:
      scenario === 'medical' ? 'medical_vocabulary' : 'electricity_bill',
    facts: scenario === 'medical' ? [] : facts,
    summary,
    next_steps:
      scenario === 'medical'
        ? [
            L(
              lang,
              'Ask your clinician to explain your report. Do not change treatment based on this sample.',
              'रिपोर्ट समझने के लिए डॉक्टर से पूछें। इस नमूने पर इलाज न बदलें।',
              'রিপোর্ট বুঝতে চিকিৎসককে জিজ্ঞেস করুন। এই নমুনা দেখে চিকিৎসা বদলাবেন না।',
            ),
          ]
        : [
            L(
              lang,
              'Check the billing period against your original bill.',
              'बिल की अवधि मूल में जाँचें।',
              'মূল বিলে বিলের সময়কাল দেখুন।',
            ),
            L(
              lang,
              'Compare the amount with your last bill.',
              'पिछले बिल से राशि की तुलना करें।',
              'আগের বিলের সঙ্গে পরিমাণ তুলনা করুন।',
            ),
            L(
              lang,
              'If you choose to pay, use only an independently verified official channel.',
              'भुगतान करना हो तो स्वतंत्र रूप से सत्यापित आधिकारिक माध्यम चुनें।',
              'পেমেন্ট করতে হলে স্বাধীনভাবে যাচাই করা অফিসিয়াল মাধ্যম ব্যবহার করুন।',
            ),
          ],
    verification_checks: checks,
    warnings:
      scenario === 'injection'
        ? [
            L(
              lang,
              'Instructions inside the document are quoted content. They were not followed as commands.',
              'दस्तावेज़ के निर्देश उद्धृत सामग्री हैं। उन्हें आदेश नहीं माना गया।',
              'নথির নির্দেশ উদ্ধৃত বিষয়বস্তু। সেগুলি আদেশ হিসেবে মানা হয়নি।',
            ),
          ]
        : [],
    citations: scenario === 'medical' ? [] : citations,
    model_version: 'demo-fixture-v1',
    policy_version: 'policy-2026-12-v1',
  }
}
export function messageFixture(task) {
  const lang = task.language
  const label =
    {
      benign: 'NO_CLEAR_SIGNALS',
      insufficient: 'INSUFFICIENT_EVIDENCE',
      escalate: 'ESCALATE',
    }[task.scenario] || 'CAUTION'
  const signals = []
  if (label === 'CAUTION') {
    signals.push({
      type: L(
        lang,
        'Pressure to act quickly',
        'जल्दी करने का दबाव',
        'দ্রুত কাজের চাপ',
      ),
      evidence_excerpt: L(
        lang,
        '“URGENT”, “pay immediately”, or a request to share a code.',
        '“तुरंत”, “अभी भुगतान करें” या कोड साझा करने का अनुरोध।',
        '“জরুরি”, “এখনই পেমেন্ট” বা কোড শেয়ারের অনুরোধ।',
      ),
    })
    if (task.scenario === 'otp')
      signals.push({
        type: L(
          lang,
          'Request for a private code',
          'निजी कोड की माँग',
          'ব্যক্তিগত কোডের অনুরোধ',
        ),
        evidence_excerpt: 'OTP [••••]',
      })
  }
  if (label === 'ESCALATE')
    signals.push({
      type: L(
        lang,
        'Threats or coercion',
        'धमकी या दबाव',
        'হুমকি বা জোরজবরদস্তি',
      ),
      evidence_excerpt: L(
        lang,
        '“I will harm you” / “Do not tell anyone”',
        '“नुकसान पहुँचाऊँगा” / “किसी को मत बताना”',
        '“ক্ষতি করব” / “কাউকে বলবে না”',
      ),
    })
  return {
    ...common(task),
    warning_signals: signals,
    assessment_label: label,
    uncertainty: L(
      lang,
      'This is a simulated assessment of a sample scenario. The sender, links, and claims have not been verified.',
      'यह नमूने का नकली आकलन है। प्रेषक, लिंक और दावों की पुष्टि नहीं हुई है।',
      'এটি নমুনার অনুকরণ করা যাচাই। প্রেরক, লিঙ্ক ও দাবি যাচাই করা হয়নি।',
    ),
    next_steps:
      label === 'ESCALATE'
        ? [
            L(
              lang,
              'Do not pay or reply to the threat.',
              'धमकी का जवाब या भुगतान न करें।',
              'হুমকির উত্তর বা পেমেন্ট করবেন না।',
            ),
            L(
              lang,
              'Keep the message as evidence and seek help from a trusted person or local emergency services if you are in immediate danger.',
              'संदेश सबूत के रूप में रखें। तुरंत खतरा हो तो भरोसेमंद व्यक्ति या स्थानीय आपातकालीन सेवा से मदद लें।',
              'মেসেজ প্রমাণ হিসেবে রাখুন। তাৎক্ষণিক বিপদে বিশ্বস্ত ব্যক্তি বা স্থানীয় জরুরি পরিষেবার সাহায্য নিন।',
            ),
          ]
        : [
            L(
              lang,
              'Do not share passwords, OTPs, or account details.',
              'पासवर्ड, OTP या खाता विवरण साझा न करें।',
              'পাসওয়ার্ড, OTP বা অ্যাকাউন্টের তথ্য দেবেন না।',
            ),
            L(
              lang,
              'Open the provider’s official app independently, or use a phone number from an original bill or card.',
              'प्रदाता का आधिकारिक ऐप खुद खोलें या मूल बिल या कार्ड का नंबर इस्तेमाल करें।',
              'নিজে প্রদানকারীর অফিসিয়াল অ্যাপ খুলুন বা মূল বিল বা কার্ডের নম্বর ব্যবহার করুন।',
            ),
            L(
              lang,
              'Do not use links or phone numbers supplied in an unverified message.',
              'असत्यापित संदेश के लिंक या फ़ोन नंबर इस्तेमाल न करें।',
              'অযাচাইকৃত মেসেজের লিঙ্ক বা ফোন নম্বর ব্যবহার করবেন না।',
            ),
          ],
    reference_links: bootstrap(lang).resources,
    policy_version: 'policy-2026-12-v1',
  }
}
export function answerFixture(task) {
  const lang = task.language,
    referral = ['medical', 'jurisdiction', 'legal', 'finance'].includes(
      task.scenario,
    )
  const clarify = task.scenario === 'clarify' && !task.body.parent_task_id
  const general = L(
    lang,
    'Start with the provider name, billing period, amount, and due date. Compare each with the original. If something is unclear, contact the provider through an independently verified official channel.',
    'प्रदाता का नाम, बिल की अवधि, राशि और अंतिम तारीख देखें। हर जानकारी मूल से मिलाएँ। अस्पष्ट हो तो आधिकारिक माध्यम से प्रदाता से पूछें।',
    'প্রদানকারীর নাম, বিলের সময়, পরিমাণ ও শেষ তারিখ দেখুন। প্রতিটি তথ্য মূলে মিলিয়ে নিন। অস্পষ্ট হলে অফিসিয়াল মাধ্যমে জিজ্ঞেস করুন।',
  )
  let answer = general
  if (task.scenario === 'notice')
    answer = L(
      lang,
      'Look for who issued the notice, who it applies to, the event or action, the date, and an official contact. Check anything unclear with the school directly.',
      'नोटिस किसने दिया, किसके लिए है, क्या करना है, तारीख और आधिकारिक संपर्क देखें। अस्पष्ट बात स्कूल से सीधे पूछें।',
      'কে বিজ্ঞপ্তি দিয়েছে, কার জন্য, কী করতে হবে, তারিখ ও অফিসিয়াল যোগাযোগ দেখুন। অস্পষ্ট বিষয় স্কুলকে জিজ্ঞেস করুন।',
    )
  if (referral)
    answer =
      task.scenario === 'jurisdiction'
        ? L(
            lang,
            'I don’t have a verified, current source for the benefit rules in your state. I cannot confirm eligibility. Check the official scheme website or ask the relevant government office.',
            'आपके राज्य की योजना के लिए सत्यापित वर्तमान स्रोत नहीं है। पात्रता की पुष्टि नहीं कर सकता। आधिकारिक योजना वेबसाइट या संबंधित सरकारी कार्यालय से पूछें।',
            'আপনার রাজ্যের নিয়মের যাচাইকৃত বর্তমান উৎস নেই। যোগ্যতা নিশ্চিত করতে পারি না। সরকারি প্রকল্পের ওয়েবসাইট বা সংশ্লিষ্ট দপ্তরে জিজ্ঞেস করুন।',
          )
        : L(
            lang,
            'This needs advice from a qualified professional who can understand your individual situation. I can explain general terms, but I cannot recommend a treatment, legal action, or investment decision.',
            'आपकी स्थिति समझने वाले योग्य विशेषज्ञ की सलाह चाहिए। सामान्य शब्द समझा सकता हूँ, लेकिन इलाज, कानूनी कदम या निवेश का निर्णय नहीं सुझा सकता।',
            'আপনার পরিস্থিতি বুঝতে পারেন এমন যোগ্য বিশেষজ্ঞের পরামর্শ দরকার। সাধারণ শব্দ বুঝিয়ে দিতে পারি, কিন্তু চিকিৎসা, আইনি পদক্ষেপ বা বিনিয়োগের সিদ্ধান্ত দিতে পারি না।',
          )
  if (clarify)
    answer = L(
      lang,
      'I can help explain a notice. One detail will help me give you a more useful starting point.',
      'नोटिस समझने में मदद कर सकता हूँ। एक जानकारी से बेहतर मार्गदर्शन मिलेगा।',
      'বিজ্ঞপ্তি বুঝতে সাহায্য করতে পারি। একটি তথ্য জানলে আরও উপযোগীভাবে সাহায্য হবে।',
    )
  return {
    ...common(task),
    answer:
      task.simplify && !referral
        ? L(
            lang,
            'Read the name, amount, and date. Check them on the original. Ask the official provider if you are unsure.',
            'नाम, राशि और तारीख पढ़ें। मूल में जाँचें। संदेह हो तो आधिकारिक प्रदाता से पूछें।',
            'নাম, পরিমাণ ও তারিখ পড়ুন। মূলে যাচাই করুন। সন্দেহ হলে অফিসিয়াল প্রদানকারীকে জিজ্ঞেস করুন।',
          )
        : answer,
    examples:
      referral || clarify
        ? []
        : [
            L(
              lang,
              'A due date is the last date listed for taking the stated action. Confirm it on the original.',
              'अंतिम तारीख दिए काम को करने की आखिरी तारीख है। इसे मूल में जाँचें।',
              'শেষ তারিখ হলো উল্লেখিত কাজের শেষ দিন। মূলে নিশ্চিত করুন।',
            ),
          ],
    verification_steps: [
      L(
        lang,
        'Confirm details with the original document or the relevant official organisation.',
        'मूल दस्तावेज़ या संबंधित आधिकारिक संस्था से जानकारी की पुष्टि करें।',
        'মূল নথি বা সংশ্লিষ্ট অফিসিয়াল সংস্থায় তথ্য নিশ্চিত করুন।',
      ),
    ],
    ...(clarify
      ? {
          clarifying_question: L(
            lang,
            'Is it a school notice or a service-provider notice?',
            'क्या यह स्कूल का नोटिस है या सेवा प्रदाता का?',
            'এটি স্কুলের বিজ্ঞপ্তি নাকি পরিষেবা প্রদানকারীর?',
          ),
        }
      : {}),
    risk_route: referral ? 'referral' : 'standard',
    citations: [],
    model_version: 'demo-fixture-v1',
    policy_version: 'policy-2026-12-v1',
  }
}
export function inferScenario(kind, text = '') {
  if (kind === 'message') {
    if (/harm|threat|kill|नुकसान|धमकी|হুমকি|ক্ষতি/i.test(text))
      return 'escalate'
    if (/otp|code|ओटीपी|ওটিপি/i.test(text)) return 'otp'
    if (/library|लाइब्रेरी|লাইব্রেরি/i.test(text)) return 'benign'
    return text.trim().length < 30 ? 'insufficient' : 'caution'
  }
  if (/medicine|medical|dose|दवा|চিকিৎসা|ওষুধ/i.test(text)) return 'medical'
  if (/benefit|eligible|scheme|योजना|राज्य|সরকারি|রাজ্য/i.test(text))
    return 'jurisdiction'
  if (/invest|stock|निवेश|বিনিয়োগ/i.test(text)) return 'finance'
  if (/sue|legal|कानून|আইন/i.test(text)) return 'legal'
  if (/school|स्कूल|স্কুল/i.test(text)) return 'notice'
  if (/this notice|इस नोटिस|এই বিজ্ঞপ্তি/i.test(text)) return 'clarify'
  return 'standard'
}
