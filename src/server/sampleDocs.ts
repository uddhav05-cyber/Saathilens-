import type { DocumentAnalysis, Language, SampleDocumentItem } from "../shared/types.ts";

const DISCLAIMER: Record<Language, string> = {
  en: "SaathiLens is an independent AI assistant. Final eligibility and approval are determined by the relevant government authority.",
  hi: "SaathiLens एक स्वतंत्र AI सहायक है। अंतिम पात्रता और स्वीकृति संबंधित सरकारी प्राधिकरण द्वारा तय की जाती है।",
  mr: "SaathiLens हा स्वतंत्र AI मदतनीस आहे. अंतिम पात्रता व मंजुरी संबंधित शासकीय प्राधिकरणाद्वारे निश्चित केली जाते.",
};

function makeAnalysis(
  base: Omit<DocumentAnalysis, "mode" | "selectedLanguage" | "disclaimer">,
  lang: Language
): DocumentAnalysis {
  return {
    ...base,
    mode: "offline_demo",
    selectedLanguage: lang,
    disclaimer: DISCLAIMER[lang],
  };
}

export const SAMPLE_DOCUMENTS: SampleDocumentItem[] = [
  {
    id: "sample-marathi-notice",
    title: {
      en: "Maharashtra Beneficiary Verification Notice (Marathi)",
      hi: "महाराष्ट्र लाभार्थी सत्यापन नोटिस (मराठी)",
      mr: "महाराष्ट्र लाभार्थी पडताळणी नोटीस (मराठी)",
    },
    subtitle: {
      en: "Synthetic Marathi notice · Majhi Ladki Bahin e-KYC & DBT check",
      hi: "सिंथेटिक मराठी नोटिस · माझी लाडकी बहिन e-KYC व DBT जांच",
      mr: "नमुना मराठी नोटीस · माझी लाडकी बहीण e-KYC व बँक तपासणी",
    },
    category: "marathi_notice",
    recommendedLanguage: "mr",
    previewHtml: `<!DOCTYPE html><html lang="mr"><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:24px;background:#fff;color:#17251F;line-height:1.6}h2{margin:0 0 6px;color:#0B4033}.tag{display:inline-block;background:#FEF3C7;color:#92400E;padding:4px 8px;font-size:12px;font-weight:700;border-radius:6px;margin-bottom:10px}.box{border:1px solid #E1E7E2;background:#F8F9F6;padding:14px;border-radius:10px;margin:12px 0}</style></head><body><div class="tag">नमुना दस्तऐवज — काल्पनिक माहिती (DEMO)</div><h2>महिला व बाल विकास कार्यालय, तालुका कार्यालय (नमुना)</h2><div>संदर्भ क्र.: WCD/MH/DEMO/2026/118 · दिनांक: 05/12/2026</div><div class="box"><p><strong>लाभार्थी नाव:</strong> सौ. आशा रमेश पाटील (काल्पनिक)</p><p><strong>विषय:</strong> मुख्यमंत्री माझी लाडकी बहीण योजना — आधार व बँक DBT पडताळणी सूचना</p><p>आपला ₹1,500 प्रति महिना हप्ता बँक खात्यात जमा होण्यासाठी आधार कार्ड व बँक खाते NPCI DBT संलग्न असणे आवश्यक आहे. तसेच स्वाक्षरी केलेले हमीपत्र व उत्पन्नाचा दाखला (₹2.5 लाखांच्या आत) जवळच्या सेतू केंद्रात किंवा ladakibahin.maharashtra.gov.in पोर्टलवर <strong>31 डिसेंबर 2026</strong> पूर्वी तपासून घ्यावे.</p><p><strong>सूचना:</strong> वेळेत पडताळणी पूर्ण न केल्यास पुढील हप्ता तात्पुरता थांबवला जाऊ शकतो.</p></div></body></html>`,
    syntheticText:
      "नमुना दस्तऐवज: महिला व बाल विकास कार्यालय. संदर्भ क्र.: WCD/MH/DEMO/2026/118. दिनांक: 05/12/2026. लाभार्थी: सौ. आशा रमेश पाटील. विषय: मुख्यमंत्री माझी लाडकी बहीण योजना — ₹1,500 प्रति महिना हप्त्यासाठी आधार NPCI DBT सीडिंग, स्वाक्षरी केलेले हमीपत्र व ₹2.5 लाखांच्या आतील उत्पन्न दाखला 31 डिसेंबर 2026 पूर्वी तपासून घ्यावा. वेळेत न केल्यास पुढील हप्ता तात्पुरता थांबवला जाऊ शकतो.",
    offlineAnalyses: {
      en: makeAnalysis(
        {
          documentId: "sample-marathi-notice",
          fiveQuestions: {
            whatIsThis: "This is a beneficiary verification notice regarding the Mukhyamantri Majhi Ladki Bahin Yojana monthly transfer.",
            whyReceived: "Your ₹1,500/month transfer requires Aadhaar-NPCI bank seeding and document verification.",
            whatToDo: "Visit your bank to confirm NPCI DBT seeding, and upload or verify your signed Hamipatra and income proof (≤ ₹2.5 lakh) on the portal or Setu Kendra.",
            whenToDo: "Complete verification on or before 31 December 2026.",
            ifIgnored: "The notice warns that upcoming monthly installments may be temporarily paused until verification is completed.",
          },
          overview: {
            documentType: "Scheme Verification Notice",
            issuingAuthority: "Women & Child Development Taluka Office (Demo)",
            documentDate: "05 Dec 2026",
            referenceNumber: "WCD/MH/DEMO/2026/118",
            detectedLanguage: "Marathi",
            category: "notice",
          },
          plainExplanation:
            "This notice asks the beneficiary to check that her bank account is linked to Aadhaar for Direct Benefit Transfer (NPCI DBT) and verify her signed self-declaration (Hamipatra) and income proof before 31 December 2026 so her ₹1,500/month benefit continues smoothly.",
          importantInfo: {
            dueDates: ["31 December 2026"],
            paymentAmounts: ["₹1,500 per month"],
            applicationDeadlines: ["Verify before 31 December 2026"],
            requiredDocuments: [
              "Aadhaar Card",
              "Bank Passbook with NPCI DBT seeding",
              "Signed Hamipatra (Self-declaration)",
              "Income Certificate (≤ ₹2,50,000) or Yellow/Orange Ration Card",
            ],
            contactDetails: ["Nearest Setu Kendra / Anganwadi / ladakibahin.maharashtra.gov.in"],
            department: "Women & Child Development Department, Maharashtra",
            eligibilityConditions: ["Maharashtra resident woman aged 21–65", "Annual family income ≤ ₹2,50,000"],
            penalties: ["Next monthly installment may be temporarily held if not verified in time (no fine mentioned)."],
          },
          actionChecklist: [
            { id: "a1", step: "Check bank Aadhaar NPCI DBT status", detail: "Confirm with your bank branch that your own account is active for DBT.", urgency: "high" },
            { id: "a2", step: "Prepare signed Hamipatra & income proof", detail: "Keep income certificate (≤ ₹2.5L) or Yellow/Orange Ration Card ready.", urgency: "high" },
            { id: "a3", step: "Verify at Setu Kendra or official portal", detail: "Complete verification before 31 December 2026.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "Monthly benefit is ₹1,500 and deadline is 31 December 2026",
              sourceType: "uploaded_document",
              sourceTitle: "Uploaded Sample Marathi Notice",
              sourceExcerpt: "₹1,500 प्रति महिना हप्ता ... 31 डिसेंबर 2026 पूर्वी तपासून घ्यावे.",
              pageOrSection: "Page 1",
              explanation: "The notice explicitly mentions ₹1,500 monthly transfer and the 31 December 2026 deadline.",
            },
            {
              fact: "Eligibility rules require Maharashtra domicile, age 21–65, income ≤ ₹2.5 lakh",
              sourceType: "official_guideline",
              sourceTitle: "Maharashtra Govt. Resolution — Majhi Ladki Bahin Yojana",
              sourceExcerpt: "Eligible women aged 21–65 years who are permanent residents of Maharashtra with annual family income up to Rs. 2,50,000 receive Rs. 1,500 per month.",
              pageOrSection: "GR 28 June 2024",
              sourceUrl: "https://ladakibahin.maharashtra.gov.in/",
              lastVerifiedDate: "2026-03-15",
              explanation: "Matched against verified Maharashtra government guidelines.",
            },
          ],
          unreadableOrMissing: ["Exact bank account number is not printed on the notice; verify the account linked to your Aadhaar."],
          relatedSchemeIds: ["ladki-bahin"],
        },
        "en"
      ),
      hi: makeAnalysis(
        {
          documentId: "sample-marathi-notice",
          fiveQuestions: {
            whatIsThis: "यह मुख्यमंत्री माझी लाडकी बहिन योजना के तहत लाभार्थी सत्यापन सूचना पत्र है।",
            whyReceived: "आपकी ₹1,500 प्रति माह की किस्त जारी रखने के लिए आधार-बैंक DBT सीडिंग और दस्तावेज़ जांच आवश्यक है।",
            whatToDo: "अपने बैंक में आधार NPCI DBT लिंक की पुष्टि करें और हस्ताक्षरित हमीपत्र व आय प्रमाण (≤ ₹2.5 लाख) पोर्टल या सेतु केंद्र पर सत्यापित कराएं।",
            whenToDo: "31 दिसंबर 2026 या उससे पहले सत्यापन पूरा करें।",
            ifIgnored: "समय पर जांच न होने पर अगली मासिक किस्त अस्थायी रूप से रुक सकती है।",
          },
          overview: {
            documentType: "योजना सत्यापन नोटिस",
            issuingAuthority: "महिला एवं बाल विकास तालुका कार्यालय (डेमो)",
            documentDate: "05 दिसंबर 2026",
            referenceNumber: "WCD/MH/DEMO/2026/118",
            detectedLanguage: "मराठी",
            category: "notice",
          },
          plainExplanation:
            "यह नोटिस बताता है कि ₹1,500 मासिक सहायता लगातार पाने के लिए आपका बैंक खाता आधार (NPCI DBT) से जुड़ा होना चाहिए और 31 दिसंबर 2026 से पहले हमीपत्र व आय प्रमाण की जांच पूरी होनी चाहिए।",
          importantInfo: {
            dueDates: ["31 दिसंबर 2026"],
            paymentAmounts: ["₹1,500 प्रति माह"],
            applicationDeadlines: ["31 दिसंबर 2026 से पहले सत्यापन"],
            requiredDocuments: ["आधार कार्ड", "NPCI DBT लिंक बैंक पासबुक", "हस्ताक्षरित हमीपत्र", "आय प्रमाणपत्र (≤ ₹2.5 लाख) या पीला/नारंगी राशन कार्ड"],
            contactDetails: ["नजदीकी सेतु केंद्र / आंगनवाड़ी / ladakibahin.maharashtra.gov.in"],
            department: "महिला एवं बाल विकास विभाग, महाराष्ट्र",
            eligibilityConditions: ["महाराष्ट्र की 21–65 वर्ष की महिला निवासी", "वार्षिक पारिवारिक आय ≤ ₹2,50,000"],
            penalties: ["समय पर सत्यापन न करने पर अगली किस्त अस्थायी रूप से रुक सकती है (कोई जुर्माना नहीं)।"],
          },
          actionChecklist: [
            { id: "a1", step: "बैंक खाते में आधार NPCI DBT जांचें", detail: "बैंक शाखा में पुष्टि करें कि आपका खाता DBT के लिए सक्रिय है।", urgency: "high" },
            { id: "a2", step: "हस्ताक्षरित हमीपत्र और आय प्रमाण तैयार रखें", detail: "₹2.5 लाख से कम आय का प्रमाण या पीला/नारंगी राशन कार्ड रखें।", urgency: "high" },
            { id: "a3", step: "सेतु केंद्र या पोर्टल पर सत्यापन पूरा करें", detail: "31 दिसंबर 2026 से पहले जांच पूरी करें।", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "₹1,500 मासिक राशि और 31 दिसंबर 2026 की अंतिम तिथि",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड किया गया मराठी नोटिस",
              sourceExcerpt: "₹1,500 प्रति महिना हप्ता ... 31 डिसेंबर 2026 पूर्वी तपासून घ्यावे.",
              pageOrSection: "पृष्ठ 1",
              explanation: "नोटिस में स्पष्ट रूप से ₹1,500 मासिक हप्ता और 31 दिसंबर 2026 अंतिम तिथि लिखी है।",
            },
            {
              fact: "आधिकारिक पात्रता: महाराष्ट्र निवासी महिला, आयु 21–65, आय ≤ ₹2.5 लाख",
              sourceType: "official_guideline",
              sourceTitle: "महाराष्ट्र शासन निर्णय — माझी लाडकी बहिन योजना",
              sourceExcerpt: "Eligible women aged 21–65 years who are permanent residents of Maharashtra with annual family income up to Rs. 2,50,000 receive Rs. 1,500 per month.",
              pageOrSection: "GR 28 जून 2024",
              sourceUrl: "https://ladakibahin.maharashtra.gov.in/",
              lastVerifiedDate: "2026-03-15",
              explanation: "सत्यापित सरकारी दिशानिर्देशों से मिलान।",
            },
          ],
          unreadableOrMissing: ["नोटिस में बैंक खाता संख्या छपी नहीं है; अपने आधार से जुड़े खाते की जांच करें।"],
          relatedSchemeIds: ["ladki-bahin"],
        },
        "hi"
      ),
      mr: makeAnalysis(
        {
          documentId: "sample-marathi-notice",
          fiveQuestions: {
            whatIsThis: "ही मुख्यमंत्री माझी लाडकी बहीण योजनेअंतर्गत लाभार्थी पडताळणी सूचना (नोटीस) आहे.",
            whyReceived: "तुमचा ₹1,500 मासिक हप्ता सुरू राहण्यासाठी आधार-बँक NPCI DBT संलग्नता आणि कागदपत्रांची पडताळणी आवश्यक आहे.",
            whatToDo: "बँकेत जाऊन खाते आधार NPCI DBT शी जोडलेले असल्याची खात्री करा आणि स्वाक्षरी केलेले हमीपत्र व उत्पन्नाचा दाखला सेतू केंद्रात किंवा पोर्टलवर तपासा.",
            whenToDo: "31 डिसेंबर 2026 पूर्वी पडताळणी पूर्ण करा.",
            ifIgnored: "वेळेत पडताळणी न केल्यास पुढील मासिक हप्ता तात्पुरता थांबवला जाऊ शकतो.",
          },
          overview: {
            documentType: "योजना पडताळणी नोटीस",
            issuingAuthority: "महिला व बाल विकास तालुका कार्यालय (नमुना)",
            documentDate: "05 डिसेंबर 2026",
            referenceNumber: "WCD/MH/DEMO/2026/118",
            detectedLanguage: "मराठी",
            category: "notice",
          },
          plainExplanation:
            "या नोटीसनुसार दरमहा ₹1,500 लाभ नियमित मिळण्यासाठी तुमचे स्वतःचे बँक खाते आधार (NPCI DBT) ला जोडलेले असावे तसेच स्वाक्षरी केलेले हमीपत्र आणि उत्पन्न दाखला 31 डिसेंबर 2026 पूर्वी तपासून घेणे गरजेचे आहे.",
          importantInfo: {
            dueDates: ["31 डिसेंबर 2026"],
            paymentAmounts: ["₹1,500 प्रति महिना"],
            applicationDeadlines: ["31 डिसेंबर 2026 पूर्वी पडताळणी"],
            requiredDocuments: ["आधार कार्ड", "NPCI DBT संलग्न बँक पासबुक", "स्वाक्षरी केलेले हमीपत्र", "उत्पन्नाचा दाखला (≤ ₹2.5 लाख) किंवा पिवळे/केशरी रेशन कार्ड"],
            contactDetails: ["जवळचे सेतू केंद्र / अंगणवाडी / ladakibahin.maharashtra.gov.in"],
            department: "महिला व बाल विकास विभाग, महाराष्ट्र शासन",
            eligibilityConditions: ["महाराष्ट्रातील 21–65 वयोगटातील महिला रहिवासी", "वार्षिक कौटुंबिक उत्पन्न ≤ ₹2,50,000"],
            penalties: ["वेळेत पडताळणी न झाल्यास पुढील हप्ता तात्पुरता थांबू शकतो (कोणताही दंड नाही)."],
          },
          actionChecklist: [
            { id: "a1", step: "बँक खात्याचे आधार NPCI DBT लिंकिंग तपासा", detail: "बँक शाखेत तुमचे खाते DBT साठी सक्रिय असल्याची खात्री करा.", urgency: "high" },
            { id: "a2", step: "हमीपत्र आणि उत्पन्न दाखला तयार ठेवा", detail: "₹2.5 लाखांच्या आतील उत्पन्नाचा दाखला किंवा पिवळे/केशरी रेशन कार्ड सोबत घ्या.", urgency: "high" },
            { id: "a3", step: "सेतू केंद्रावर किंवा पोर्टलवर पडताळणी पूर्ण करा", detail: "31 डिसेंबर 2026 पूर्वी ही प्रक्रिया पूर्ण करा.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "दरमहा ₹1,500 हप्ता आणि अंतिम तारीख 31 डिसेंबर 2026",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड केलेली मराठी नोटीस",
              sourceExcerpt: "₹1,500 प्रति महिना हप्ता ... 31 डिसेंबर 2026 पूर्वी तपासून घ्यावे.",
              pageOrSection: "पान 1",
              explanation: "नोटीसमध्ये ₹1,500 हप्ता आणि 31 डिसेंबर 2026 अंतिम तारीख स्पष्ट नमूद आहे.",
            },
            {
              fact: "अधिकृत नियम: महाराष्ट्रातील 21–65 वयोगटातील महिला, उत्पन्न ≤ ₹2.5 लाख",
              sourceType: "official_guideline",
              sourceTitle: "महाराष्ट्र शासन निर्णय — माझी लाडकी बहीण योजना",
              sourceExcerpt: "Eligible women aged 21–65 years who are permanent residents of Maharashtra with annual family income up to Rs. 2,50,000 receive Rs. 1,500 per month.",
              pageOrSection: "शासन निर्णय 28 जून 2024",
              sourceUrl: "https://ladakibahin.maharashtra.gov.in/",
              lastVerifiedDate: "2026-03-15",
              explanation: "अधिकृत शासन निर्णयानुसार पडताळणी.",
            },
          ],
          unreadableOrMissing: ["नोटीसवर बँक खाते क्रमांक दिलेला नाही; तुमच्या आधारशी जोडलेले खाते तपासा."],
          relatedSchemeIds: ["ladki-bahin"],
        },
        "mr"
      ),
    },
  },
  {
    id: "sample-welfare-form",
    title: {
      en: "Welfare Scheme Application Form (Sample)",
      hi: "कल्याणकारी योजना आवेदन फॉर्म (नमुना)",
      mr: "शासकीय योजना अर्ज नमुना (Form)",
    },
    subtitle: {
      en: "Synthetic form · Field-by-field guidance & Hamipatra fields",
      hi: "सिंथेटिक फॉर्म · प्रत्येक कॉलम की सरल व्याख्या",
      mr: "नमुना अर्ज · प्रत्येक रकान्याचे मराठी स्पष्टीकरण",
    },
    category: "form",
    recommendedLanguage: "hi",
    previewHtml: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:24px;background:#fff;color:#17251F;line-height:1.5}table{width:100%;border-collapse:collapse;margin-top:12px}td,th{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:14px}.tag{display:inline-block;background:#E5F3EC;color:#125B48;padding:4px 8px;font-size:12px;font-weight:700;border-radius:6px;margin-bottom:8px}</style></head><body><div class="tag">SAMPLE APPLICATION FORM — FICTIONAL</div><h3 style="margin:4px 0">Application Form: Mukhyamantri Majhi Ladki Bahin Yojana</h3><div>Form ID: MH-WCD-FORM-01</div><table><tr><th>Field</th><th>Entry</th></tr><tr><td>1. Applicant Full Name (as per Aadhaar)*</td><td>Sunita Vijay Deshmukh</td></tr><tr><td>2. Date of Birth / Age*</td><td>14/05/1988 (38 yrs)</td></tr><tr><td>3. Annual Family Income (₹)*</td><td>[ Blank ]</td></tr><tr><td>4. Bank Account &amp; IFSC (Aadhaar DBT Seeded)*</td><td>XXXX-XXXX-4321 / SBIN0001234</td></tr><tr><td>5. Domicile / 15-Year Residence Proof Attached?*</td><td>[ Blank ]</td></tr><tr><td>6. Self-Declaration (Hamipatra) Signature*</td><td>[ Unsigned ]</td></tr></table></body></html>`,
    syntheticText:
      "Application Form: Mukhyamantri Majhi Ladki Bahin Yojana. Form ID: MH-WCD-FORM-01. Fields: 1. Applicant Full Name (as per Aadhaar)*: Sunita Vijay Deshmukh. 2. Date of Birth / Age*: 14/05/1988 (38 yrs). 3. Annual Family Income (₹)*: Blank. 4. Bank Account & IFSC (Aadhaar DBT Seeded)*: XXXX-XXXX-4321 / SBIN0001234. 5. Domicile / 15-Year Residence Proof Attached?*: Blank. 6. Self-Declaration (Hamipatra) Signature*: Unsigned.",
    offlineAnalyses: {
      en: makeAnalysis(
        {
          documentId: "sample-welfare-form",
          fiveQuestions: {
            whatIsThis: "This is an application form for the Mukhyamantri Majhi Ladki Bahin Yojana.",
            whyReceived: "You use this form to apply for ₹1,500/month DBT financial assistance for women in Maharashtra.",
            whatToDo: "Fill in the 3 missing mandatory sections (Annual Family Income, Domicile proof confirmation, and Hamipatra signature) before submitting.",
            whenToDo: "Before submitting at your Setu Kendra, Anganwadi, or online portal.",
            ifIgnored: "Incomplete forms without income proof, domicile proof, or signature cannot be processed.",
          },
          overview: {
            documentType: "Scheme Application Form",
            issuingAuthority: "Women & Child Development Dept., Maharashtra (Demo)",
            documentDate: "Not dated on form",
            referenceNumber: "MH-WCD-FORM-01",
            detectedLanguage: "English",
            category: "form",
          },
          plainExplanation:
            "Your name, age, and bank IFSC are filled in, but three mandatory items are still blank or unsigned: Annual Family Income, Domicile / 15-year residence attachment, and the Hamipatra signature.",
          importantInfo: {
            dueDates: [],
            paymentAmounts: ["₹1,500/month benefit (if approved under scheme rules)"],
            applicationDeadlines: [],
            requiredDocuments: ["Aadhaar Card", "Maharashtra Domicile / 15-year proof", "Income Certificate (≤ ₹2.5L) or Yellow/Orange Ration Card", "Signed Hamipatra"],
            contactDetails: ["ladakibahin.maharashtra.gov.in / Setu Kendra"],
            department: "Women & Child Development Department, Maharashtra",
            eligibilityConditions: ["Annual family income ≤ ₹2,50,000", "Age 21–65", "Maharashtra domicile"],
            penalties: [],
          },
          actionChecklist: [
            { id: "f1", step: "Fill Annual Family Income field", detail: "Enter total yearly family income from your Tehsildar Income Certificate (must be ≤ ₹2,50,000).", urgency: "high" },
            { id: "f2", step: "Attach Maharashtra Domicile or 15-year proof", detail: "Tick Yes and attach Domicile, 15-yr old Ration Card, Voter ID, or Birth Certificate.", urgency: "high" },
            { id: "f3", step: "Sign the Hamipatra self-declaration", detail: "Read and sign field #6 before submission.", urgency: "high" },
          ],
          formFields: [
            { fieldName: "Applicant Full Name (as per Aadhaar)", meaning: "Your exact legal name printed on your Aadhaar Card.", instructionTranslation: "Write full name matching Aadhaar spelling so e-KYC does not fail.", mandatory: true, expectedFormat: "First Middle Last Name", status: "present" },
            { fieldName: "Annual Family Income (₹)", meaning: "Combined yearly income of husband, wife, and unmarried members in the household.", instructionTranslation: "Enter exact figure from your Income Certificate (or attach Yellow/Orange Ration Card).", mandatory: true, expectedFormat: "Numeric amount in ₹ (e.g. 180000)", status: "missing" },
            { fieldName: "Domicile / 15-Year Residence Proof", meaning: "Proof that you have lived in Maharashtra permanently or for 15+ years.", instructionTranslation: "Attach Domicile Certificate or 15-year-old Ration Card / Voter ID / Birth Certificate.", mandatory: true, expectedFormat: "Yes/No + Document Copy", status: "missing" },
            { fieldName: "Self-Declaration (Hamipatra) Signature", meaning: "Signed confirmation that family is not an income-tax payer or excluded govt employee.", instructionTranslation: "Sign or put thumb impression at the bottom.", mandatory: true, expectedFormat: "Signature / Thumbprint", status: "missing" },
          ],
          evidence: [
            {
              fact: "Fields 3, 5, and 6 are blank/unsigned on the uploaded form",
              sourceType: "uploaded_document",
              sourceTitle: "Uploaded Sample Application Form",
              sourceExcerpt: "3. Annual Family Income (₹)*: [ Blank ] ... 5. Domicile*: [ Blank ] ... 6. Hamipatra Signature*: [ Unsigned ]",
              pageOrSection: "Page 1",
              explanation: "Extracted directly from the table rows of the form.",
            },
          ],
          unreadableOrMissing: ["Annual Family Income is blank", "Domicile attachment confirmation is blank", "Hamipatra signature is missing"],
          relatedSchemeIds: ["ladki-bahin"],
        },
        "en"
      ),
      hi: makeAnalysis(
        {
          documentId: "sample-welfare-form",
          fiveQuestions: {
            whatIsThis: "यह मुख्यमंत्री माझी लाडकी बहिन योजना का आवेदन फॉर्म है।",
            whyReceived: "महाराष्ट्र की पात्र महिलाओं को ₹1,500/माह सहायता पाने के लिए यह फॉर्म भरा जाता है।",
            whatToDo: "जमा करने से पहले 3 खाली अनिवार्य कॉलम भरें: वार्षिक पारिवारिक आय, निवास प्रमाण, और हमीपत्र पर हस्ताक्षर।",
            whenToDo: "सेतु केंद्र, आंगनवाड़ी या पोर्टल पर जमा करने से पहले।",
            ifIgnored: "अधूरा या बिना हस्ताक्षर वाला फॉर्म स्वीकार नहीं किया जाएगा।",
          },
          overview: {
            documentType: "योजना आवेदन फॉर्म",
            issuingAuthority: "महिला एवं बाल विकास विभाग, महाराष्ट्र (डेमो)",
            documentDate: "दिनांक अंकित नहीं",
            referenceNumber: "MH-WCD-FORM-01",
            detectedLanguage: "अंग्रेजी",
            category: "form",
          },
          plainExplanation:
            "फॉर्म में नाम, उम्र और बैंक विवरण भरे हैं, लेकिन तीन जरूरी हिस्से खाली हैं: वार्षिक पारिवारिक आय, महाराष्ट्र निवास प्रमाण की पुष्टि, और हमीपत्र पर हस्ताक्षर।",
          importantInfo: {
            dueDates: [],
            paymentAmounts: ["₹1,500 प्रतिमाह सहायता (पात्रता स्वीकृत होने पर)"],
            applicationDeadlines: [],
            requiredDocuments: ["आधार कार्ड", "महाराष्ट्र अधिवास / 15 वर्ष निवास प्रमाण", "आय प्रमाणपत्र (≤ ₹2.5 लाख) या पीला/नारंगी राशन कार्ड", "हस्ताक्षरित हमीपत्र"],
            contactDetails: ["ladakibahin.maharashtra.gov.in / सेतु केंद्र"],
            department: "महिला एवं बाल विकास विभाग, महाराष्ट्र",
            eligibilityConditions: ["वार्षिक पारिवारिक आय ≤ ₹2,50,000", "आयु 21–65 वर्ष", "महाराष्ट्र निवासी"],
            penalties: [],
          },
          actionChecklist: [
            { id: "f1", step: "वार्षिक पारिवारिक आय भरें", detail: "तहसीलदार के आय प्रमाणपत्र के अनुसार कुल सालाना आय लिखें (₹2,50,000 से कम होनी चाहिए)।", urgency: "high" },
            { id: "f2", step: "निवास / 15 वर्ष पुराना प्रमाण संलग्न करें", detail: "अधिवास प्रमाणपत्र या 15 साल पुराना राशन कार्ड/वोटर आईडी लगाएं।", urgency: "high" },
            { id: "f3", step: "हमीपत्र पर हस्ताक्षर करें", detail: "कॉलम 6 पर हस्ताक्षर या अंगूठे का निशान लगाएं।", urgency: "high" },
          ],
          formFields: [
            { fieldName: "आवेदक का पूरा नाम (आधार के अनुसार)", meaning: "आधार कार्ड पर छपा आपका पूरा कानूनी नाम।", instructionTranslation: "नाम बिल्कुल आधार कार्ड की स्पेलिंग के अनुसार लिखें ताकि e-KYC असफल न हो।", mandatory: true, expectedFormat: "पहला मध्य अंतिम नाम", status: "present" },
            { fieldName: "वार्षिक पारिवारिक आय (₹)", meaning: "परिवार के सभी कमाने वाले सदस्यों की कुल सालाना कमाई।", instructionTranslation: "आय प्रमाणपत्र में लिखी कुल वार्षिक राशि भरें।", mandatory: true, expectedFormat: "रुपयों में संख्या (जैसे 180000)", status: "missing" },
            { fieldName: "निवास / 15-वर्ष प्रमाण", meaning: "महाराष्ट्र में स्थायी निवास का सबूत।", instructionTranslation: "डोमिसाइल सर्टिफिकेट या 15 साल पुराना राशन कार्ड/वोटर आईडी संलग्न करें।", mandatory: true, expectedFormat: "हाँ/नहीं + प्रति संलग्न", status: "missing" },
            { fieldName: "हमीपत्र (स्व-घोषणा) हस्ताक्षर", meaning: "यह घोषणा कि परिवार आयकर दाता या अपवर्जित श्रेणी में नहीं है।", instructionTranslation: "अंत में अपने हस्ताक्षर करें।", mandatory: true, expectedFormat: "हस्ताक्षर", status: "missing" },
          ],
          evidence: [
            {
              fact: "कॉलम 3, 5 और 6 खाली/अहस्ताक्षरित हैं",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड किया गया आवेदन फॉर्म",
              sourceExcerpt: "3. Annual Family Income (₹)*: [ Blank ] ... 5. Domicile*: [ Blank ] ... 6. Hamipatra Signature*: [ Unsigned ]",
              pageOrSection: "पृष्ठ 1",
              explanation: "फॉर्म के कॉलम से सीधे जांचा गया।",
            },
          ],
          unreadableOrMissing: ["वार्षिक पारिवारिक आय खाली है", "निवास प्रमाण की पुष्टि खाली है", "हमीपत्र पर हस्ताक्षर नहीं हैं"],
          relatedSchemeIds: ["ladki-bahin"],
        },
        "hi"
      ),
      mr: makeAnalysis(
        {
          documentId: "sample-welfare-form",
          fiveQuestions: {
            whatIsThis: "हा मुख्यमंत्री माझी लाडकी बहीण योजनेचा अर्ज फॉर्म आहे.",
            whyReceived: "महाराष्ट्रातील पात्र महिलांना दरमहा ₹1,500 आर्थिक मदत मिळण्यासाठी हा अर्ज भरला जातो.",
            whatToDo: "अर्ज जमा करण्यापूर्वी रिकामे राहिलेले 3 अनिवार्य रकाने भरा: वार्षिक कौटुंबिक उत्पन्न, रहिवास पुरावा आणि हमीपत्रावर स्वाक्षरी.",
            whenToDo: "सेतू केंद्र, अंगणवाडी किंवा ऑनलाइन पोर्टलवर अर्ज देण्यापूर्वी.",
            ifIgnored: "अपूर्ण किंवा स्वाक्षरी नसलेला अर्ज मंजूर होणार नाही.",
          },
          overview: {
            documentType: "योजना अर्ज फॉर्म",
            issuingAuthority: "महिला व बाल विकास विभाग, महाराष्ट्र (नमुना)",
            documentDate: "दिनांक नमूद नाही",
            referenceNumber: "MH-WCD-FORM-01",
            detectedLanguage: "इंग्रजी",
            category: "form",
          },
          plainExplanation:
            "या फॉर्ममध्ये नाव, वय आणि बँक IFSC भरलेले आहेत, परंतु तीन आवश्यक भाग रिकामे आहेत: वार्षिक कौटुंबिक उत्पन्न, महाराष्ट्रातील वास्तव्याचा पुरावा आणि हमीपत्रावर स्वाक्षरी.",
          importantInfo: {
            dueDates: [],
            paymentAmounts: ["₹1,500 प्रति महिना लाभ (मंजुरीनंतर)"],
            applicationDeadlines: [],
            requiredDocuments: ["आधार कार्ड", "अधिवास / 15 वर्षे जुना पुरावा", "उत्पन्नाचा दाखला (≤ ₹2.5 लाख) किंवा पिवळे/केशरी रेशन कार्ड", "स्वाक्षरी केलेले हमीपत्र"],
            contactDetails: ["ladakibahin.maharashtra.gov.in / सेतू केंद्र"],
            department: "महिला व बाल विकास विभाग, महाराष्ट्र शासन",
            eligibilityConditions: ["वार्षिक उत्पन्न ≤ ₹2,50,000", "वय 21–65 वर्षे", "महाराष्ट्र रहिवासी"],
            penalties: [],
          },
          actionChecklist: [
            { id: "f1", step: "वार्षिक कौटुंबिक उत्पन्न भरा", detail: "तहसीलदारांच्या उत्पन्नाच्या दाखल्यानुसार एकूण वार्षिक उत्पन्न लिहा (≤ ₹2,50,000).", urgency: "high" },
            { id: "f2", step: "अधिवास किंवा 15 वर्षे जुना रहिवास पुरावा जोडा", detail: "डोमिसाइल दाखला किंवा 15 वर्षे जुने रेशन कार्ड / मतदार ओळखपत्र जोडा.", urgency: "high" },
            { id: "f3", step: "हमीपत्रावर स्वाक्षरी करा", detail: "रकाना क्र. 6 वर स्वतःची स्वाक्षरी किंवा अंगठ्याचा ठसा द्या.", urgency: "high" },
          ],
          formFields: [
            { fieldName: "अर्जदाराचे पूर्ण नाव (आधारनुसार)", meaning: "आधार कार्डवर असलेले तुमचे अचूक नाव.", instructionTranslation: "e-KYC यशस्वी होण्यासाठी आधार कार्डवरील स्पेलिंगनुसारच नाव लिहा.", mandatory: true, expectedFormat: "पूर्ण नाव", status: "present" },
            { fieldName: "वार्षिक कौटुंबिक उत्पन्न (₹)", meaning: "संपूर्ण कुटुंबाचे मिळून एका वर्षाचे एकूण उत्पन्न.", instructionTranslation: "उत्पन्नाच्या दाखल्यावरील अचूक रक्कम भरा.", mandatory: true, expectedFormat: "रुपयांमध्ये आकडा (उदा. 180000)", status: "missing" },
            { fieldName: "अधिवास / 15 वर्षे पुरावा", meaning: "तुम्ही महाराष्ट्राचे कायमस्वरूपी रहिवासी असल्याचा पुरावा.", instructionTranslation: "अधिवास प्रमाणपत्र किंवा 15 वर्षे जुने रेशन कार्ड/मतदार कार्ड जोडा.", mandatory: true, expectedFormat: "होय/नाही + प्रत", status: "missing" },
            { fieldName: "स्वयं-घोषणापत्र (हमीपत्र) स्वाक्षरी", meaning: "योजनेच्या अटी व आयकर नसल्याची खात्री देणारी स्वाक्षरी.", instructionTranslation: "अर्जाच्या शेवटी स्वाक्षरी करा.", mandatory: true, expectedFormat: "स्वाक्षरी", status: "missing" },
          ],
          evidence: [
            {
              fact: "रकाना 3, 5 आणि 6 रिकामे/स्वाक्षरीविना आहेत",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड केलेला नमुना अर्ज",
              sourceExcerpt: "3. Annual Family Income (₹)*: [ Blank ] ... 5. Domicile*: [ Blank ] ... 6. Hamipatra Signature*: [ Unsigned ]",
              pageOrSection: "पान 1",
              explanation: "अर्जातील तक्त्यावरून थेट तपासले.",
            },
          ],
          unreadableOrMissing: ["वार्षिक उत्पन्न रकाना रिकामा आहे", "अधिवास पुरावा रिकामा आहे", "हमीपत्रावर स्वाक्षरी नाही"],
          relatedSchemeIds: ["ladki-bahin"],
        },
        "mr"
      ),
    },
  },
  {
    id: "sample-electricity-bill",
    title: {
      en: "Electricity Bill & Solar Eligibility Clue",
      hi: "बिजली बिल और सोलर सब्सिडी जांच",
      mr: "वीज बिल आणि सौर अनुदान तपासणी",
    },
    subtitle: {
      en: "Synthetic MSEDCL-style bill · Due date, amount & PM Surya Ghar link",
      hi: "सिंथेटिक बिजली बिल · देय तिथि, राशि और पीएम सूर्य घर जानकारी",
      mr: "नमुना वीज बिल · देय तारीख, रक्कम व पीएम सूर्य घर माहिती",
    },
    category: "bill",
    recommendedLanguage: "en",
    previewHtml: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:24px;background:#fff;color:#17251F;line-height:1.55}.tag{display:inline-block;background:#FEF3C7;color:#92400E;padding:4px 8px;font-size:12px;font-weight:700;border-radius:6px;margin-bottom:8px}.box{border:1px solid #E1E7E2;padding:14px;border-radius:10px;background:#F8F9F6;margin:10px 0}</style></head><body><div class="tag">SAMPLE ELECTRICITY BILL — FICTIONAL DATA</div><h3 style="margin:4px 0">State Electricity Distribution Co. (Demo Utility Bill)</h3><div>Consumer No: 170098765432 · Tariff: Residential (LT-1)</div><div class="box"><p><strong>Consumer Name:</strong> Ramesh Kumar Sharma (Sample)</p><p><strong>Units Consumed:</strong> 245 kWh (1 month)</p><p><strong>Bill Amount:</strong> ₹2,180.00 (Pay ₹2,230.00 if paid after due date)</p><p><strong>Due Date:</strong> 28 December 2026</p><p><strong>Note:</strong> Residential consumers with rooftop space may check PM Surya Ghar: Muft Bijli Yojana at pmsuryaghar.gov.in.</p></div></body></html>`,
    syntheticText:
      "State Electricity Distribution Co. (Demo Utility Bill). Consumer No: 170098765432. Tariff: Residential (LT-1). Consumer Name: Ramesh Kumar Sharma. Units Consumed: 245 kWh. Bill Amount: Rs. 2,180.00 (Rs. 2,230.00 after due date). Due Date: 28 December 2026. Residential consumers with rooftop space may check PM Surya Ghar: Muft Bijli Yojana.",
    offlineAnalyses: {
      en: makeAnalysis(
        {
          documentId: "sample-electricity-bill",
          fiveQuestions: {
            whatIsThis: "This is a monthly residential electricity bill (Tariff LT-1) for 245 units of power.",
            whyReceived: "Regular monthly billing for electricity usage at your home meter.",
            whatToDo: "Pay ₹2,180 before the due date to avoid late fees. If you own your home roof, you can also use this Consumer Number to explore PM Surya Ghar rooftop solar subsidy.",
            whenToDo: "Pay on or before 28 December 2026.",
            ifIgnored: "The bill states an extra ₹50 delayed-payment charge applies after the due date (total ₹2,230), and unpaid utility bills risk disconnection per utility rules.",
          },
          overview: {
            documentType: "Residential Electricity Bill",
            issuingAuthority: "State Electricity Distribution Co. (Demo)",
            documentDate: "December 2026 cycle",
            referenceNumber: "170098765432",
            detectedLanguage: "English",
            category: "bill",
          },
          plainExplanation:
            "Your electricity bill is ₹2,180 for 245 units. Paying by 28 December 2026 saves ₹50 in late charges. Because this is a residential (LT-1) connection, it meets the electricity-connection prerequisite for PM Surya Ghar: Muft Bijli Yojana.",
          importantInfo: {
            dueDates: ["28 December 2026"],
            paymentAmounts: ["₹2,180.00 (before due date)", "₹2,230.00 (after due date)"],
            applicationDeadlines: [],
            requiredDocuments: ["Consumer Number (170098765432) if applying for PM Surya Ghar solar subsidy"],
            contactDetails: ["pmsuryaghar.gov.in (for solar subsidy inquiry)"],
            department: "State Electricity Distribution Utility (Demo)",
            eligibilityConditions: ["Valid residential grid electricity connection confirmed (LT-1)"],
            penalties: ["₹50 higher bill (₹2,230) if paid after 28 December 2026."],
          },
          actionChecklist: [
            { id: "e1", step: "Pay ₹2,180.00 before 28 December 2026", detail: "Use official DISCOM app/portal or bill center to avoid the ₹2,230 late amount.", urgency: "high" },
            { id: "e2", step: "Keep bill copy if applying for rooftop solar", detail: "Your Consumer Number is needed to register on pmsuryaghar.gov.in.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "Bill amount ₹2,180 due by 28 December 2026; ₹2,230 after due date",
              sourceType: "uploaded_document",
              sourceTitle: "Uploaded Sample Electricity Bill",
              sourceExcerpt: "Bill Amount: ₹2,180.00 (Pay ₹2,230.00 if paid after due date) · Due Date: 28 December 2026",
              pageOrSection: "Page 1",
              explanation: "Read directly from the billing summary box.",
            },
            {
              fact: "PM Surya Ghar offers ₹30,000–₹78,000 subsidy for residential rooftop solar",
              sourceType: "official_guideline",
              sourceTitle: "PM Surya Ghar: Muft Bijli Yojana (MNRE)",
              sourceExcerpt: "Central subsidy of ₹30,000 for 1 kW, ₹60,000 for 2 kW, and ₹78,000 for 3 kW and above for households with a residential electricity connection.",
              pageOrSection: "MNRE Subsidy Structure",
              sourceUrl: "https://pmsuryaghar.gov.in/",
              lastVerifiedDate: "2026-03-15",
              explanation: "Residential LT-1 connection qualifies for checking solar subsidy eligibility.",
            },
          ],
          unreadableOrMissing: ["Exact billing period start/end dates are not printed in this summary."],
          relatedSchemeIds: ["pm-surya-ghar"],
        },
        "en"
      ),
      hi: makeAnalysis(
        {
          documentId: "sample-electricity-bill",
          fiveQuestions: {
            whatIsThis: "यह 245 यूनिट खपत का आवासीय (घरेलू) बिजली बिल है।",
            whyReceived: "आपके घर के मीटर में बिजली उपयोग का मासिक बिल है।",
            whatToDo: "विलंब शुल्क से बचने के लिए 28 दिसंबर 2026 से पहले ₹2,180 जमा करें। यदि आपका अपना मकान है, तो इस कंज्यूमर नंबर से पीएम सूर्य घर सोलर सब्सिडी के लिए भी आवेदन देख सकते हैं।",
            whenToDo: "28 दिसंबर 2026 या उससे पहले।",
            ifIgnored: "तिथि के बाद ₹2,230 (₹50 अतिरिक्त) देने होंगे और बकाया रहने पर कनेक्शन कटने का जोखिम रहता है।",
          },
          overview: {
            documentType: "घरेलू बिजली बिल",
            issuingAuthority: "राज्य बिजली वितरण कंपनी (डेमो)",
            documentDate: "दिसंबर 2026",
            referenceNumber: "170098765432",
            detectedLanguage: "अंग्रेजी",
            category: "bill",
          },
          plainExplanation:
            "आपका बिल ₹2,180 है। 28 दिसंबर 2026 तक भुगतान करने पर ₹50 की बचत होगी। घरेलू (LT-1) कनेक्शन होने के कारण आप पीएम सूर्य घर रूफटॉप सोलर सब्सिडी की पात्रता भी जांच सकते हैं।",
          importantInfo: {
            dueDates: ["28 दिसंबर 2026"],
            paymentAmounts: ["₹2,180.00 (समय पर)", "₹2,230.00 (देय तिथि के बाद)"],
            applicationDeadlines: [],
            requiredDocuments: ["सोलर सब्सिडी के लिए कंज्यूमर नंबर (170098765432)"],
            contactDetails: ["pmsuryaghar.gov.in"],
            department: "बिजली वितरण कंपनी (डेमो)",
            eligibilityConditions: ["वैध घरेलू बिजली कनेक्शन (LT-1)"],
            penalties: ["28 दिसंबर 2026 के बाद ₹50 अतिरिक्त (₹2,230 कुल)।"],
          },
          actionChecklist: [
            { id: "e1", step: "28 दिसंबर 2026 से पहले ₹2,180 जमा करें", detail: "आधिकारिक ऐप या बिल केंद्र से समय पर भुगतान करें।", urgency: "high" },
            { id: "e2", step: "रूफटॉप सोलर सब्सिडी की जांच करें", detail: "अपनी छत होने पर pmsuryaghar.gov.in पर सब्सिडी देख सकते हैं।", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "बिल राशि ₹2,180 और अंतिम तिथि 28 दिसंबर 2026",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड किया गया बिजली बिल",
              sourceExcerpt: "Bill Amount: ₹2,180.00 (Pay ₹2,230.00 if paid after due date) · Due Date: 28 December 2026",
              pageOrSection: "पृष्ठ 1",
              explanation: "बिल सारांश से प्राप्त।",
            },
          ],
          unreadableOrMissing: ["मीटर रीडिंग की प्रारंभिक और अंतिम तारीख स्पष्ट नहीं है।"],
          relatedSchemeIds: ["pm-surya-ghar"],
        },
        "hi"
      ),
      mr: makeAnalysis(
        {
          documentId: "sample-electricity-bill",
          fiveQuestions: {
            whatIsThis: "हे 245 युनिट वापराचे घरगुती वीज बिल आहे.",
            whyReceived: "तुमच्या घरातील वीज मीटरच्या मासिक वापराचे हे बिल आहे.",
            whatToDo: "दंड टाळण्यासाठी 28 डिसेंबर 2026 पूर्वी ₹2,180 भरा. स्वतःच्या घराचे छत असल्यास या ग्राहक क्रमांकाद्वारे पीएम सूर्य घर सोलर अनुदान तपासता येईल.",
            whenToDo: "28 डिसेंबर 2026 किंवा त्यापूर्वी.",
            ifIgnored: "तारखेनंतर ₹2,230 (₹50 जास्त) भरावे लागतील आणि थकबाकी राहिल्यास वीज पुरवठा खंडित होऊ शकतो.",
          },
          overview: {
            documentType: "घरगुती वीज बिल",
            issuingAuthority: "राज्य वीज वितरण कंपनी (नमुना)",
            documentDate: "डिसेंबर 2026",
            referenceNumber: "170098765432",
            detectedLanguage: "इंग्रजी",
            category: "bill",
          },
          plainExplanation:
            "तुमचे बिल ₹2,180 आले आहे. 28 डिसेंबर 2026 पूर्वी भरल्यास ₹50 विलंब शुल्क वाचेल. घरगुती वीज कनेक्शन असल्यामुळे पीएम सूर्य घर सोलर अनुदानासाठी पात्रता तपासता येते.",
          importantInfo: {
            dueDates: ["28 डिसेंबर 2026"],
            paymentAmounts: ["₹2,180.00 (मुदतीत)", "₹2,230.00 (मुदतीनंतर)"],
            applicationDeadlines: [],
            requiredDocuments: ["सोलर अर्जासाठी ग्राहक क्रमांक (170098765432)"],
            contactDetails: ["pmsuryaghar.gov.in"],
            department: "वीज वितरण कंपनी (नमुना)",
            eligibilityConditions: ["वैध घरगुती वीज कनेक्शन (LT-1)"],
            penalties: ["28 डिसेंबर 2026 नंतर ₹50 अतिरिक्त शुल्क (एकूण ₹2,230)."],
          },
          actionChecklist: [
            { id: "e1", step: "28 डिसेंबर 2026 पूर्वी ₹2,180 भरा", detail: "अधिकृत पोर्टल किंवा वीज केंद्रावरून भरणा करा.", urgency: "high" },
            { id: "e2", step: "सौर अनुदानाची पात्रता तपासा", detail: "छत असलेले स्वतःचे घर असल्यास pmsuryaghar.gov.in पहा.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "बिलाची रक्कम ₹2,180 आणि देय तारीख 28 डिसेंबर 2026",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड केलेले वीज बिल",
              sourceExcerpt: "Bill Amount: ₹2,180.00 (Pay ₹2,230.00 if paid after due date) · Due Date: 28 December 2026",
              pageOrSection: "पान 1",
              explanation: "बिलाच्या तपशीलातून घेतलेले.",
            },
          ],
          unreadableOrMissing: ["मागील आणि चालू मीटर रीडिंगच्या नेमक्या तारखा दिलेल्या नाहीत."],
          relatedSchemeIds: ["pm-surya-ghar"],
        },
        "mr"
      ),
    },
  },
  {
    id: "sample-scholarship-notice",
    title: {
      en: "Scholarship Application Notice (MahaDBT)",
      hi: "छात्रवृत्ति आवेदन सूचना (MahaDBT)",
      mr: "शिष्यवृत्ती अर्ज सूचना (MahaDBT)",
    },
    subtitle: {
      en: "Synthetic college notice · Post-matric documents & deadline",
      hi: "सिंथेटिक कॉलेज नोटिस · पोस्ट-मैट्रिक दस्तावेज़ व अंतिम तिथि",
      mr: "नमुना महाविद्यालयीन सूचना · कागदपत्रे व अंतिम मुदत",
    },
    category: "scholarship",
    recommendedLanguage: "en",
    previewHtml: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:24px;background:#fff;color:#17251F;line-height:1.55}.tag{display:inline-block;background:#E5F3EC;color:#125B48;padding:4px 8px;font-size:12px;font-weight:700;border-radius:6px;margin-bottom:8px}.box{border:1px solid #E1E7E2;padding:14px;border-radius:10px;background:#F8F9F6;margin:10px 0}</style></head><body><div class="tag">SAMPLE COLLEGE NOTICE — FICTIONAL</div><h3 style="margin:4px 0">Student Scholarship Cell — Notice No. SCH/2026/089</h3><div class="box"><p><strong>Notice:</strong> All Class 10+ (Diploma/Degree) students domiciled in Maharashtra applying for MahaDBT Post-Matric Scholarship / Freeship for AY 2026–27 must complete their online application on <strong>mahadbt.maharashtra.gov.in</strong> by <strong>31 January 2027</strong>.</p><p><strong>Documents Required:</strong> Tehsildar Income Certificate, Domicile Certificate, Caste Certificate (where applicable), Previous Year Marksheet, College Fee Receipt &amp; Bonafide Certificate, and Aadhaar-seeded Bank Account.</p></div></body></html>`,
    syntheticText:
      "Student Scholarship Cell — Notice No. SCH/2026/089. All Class 10+ Diploma/Degree students domiciled in Maharashtra applying for MahaDBT Post-Matric Scholarship / Freeship must complete their online application on mahadbt.maharashtra.gov.in by 31 January 2027. Documents Required: Tehsildar Income Certificate, Domicile Certificate, Caste Certificate (where applicable), Previous Year Marksheet, College Fee Receipt & Bonafide Certificate, and Aadhaar-seeded Bank Account.",
    offlineAnalyses: {
      en: makeAnalysis(
        {
          documentId: "sample-scholarship-notice",
          fiveQuestions: {
            whatIsThis: "This is a college student notice announcing the MahaDBT Post-Matric Scholarship application deadline.",
            whyReceived: "To inform eligible Maharashtra-domiciled college/diploma students to submit their scholarship forms on time.",
            whatToDo: "Gather the 6 listed documents, ensure your bank account is Aadhaar-seeded, and submit your form on mahadbt.maharashtra.gov.in.",
            whenToDo: "Submit on or before 31 January 2027.",
            ifIgnored: "Missing the deadline means you may miss tuition fee reimbursement or maintenance allowance for the 2026–27 academic year.",
          },
          overview: {
            documentType: "Scholarship Application Notice",
            issuingAuthority: "College Student Scholarship Cell (Demo)",
            documentDate: "AY 2026–27",
            referenceNumber: "SCH/2026/089",
            detectedLanguage: "English",
            category: "scholarship",
          },
          plainExplanation:
            "College and diploma students from Maharashtra must apply on mahadbt.maharashtra.gov.in before 31 January 2027 with income, domicile, marksheet, fee receipt, bonafide certificate, and Aadhaar-linked bank details.",
          importantInfo: {
            dueDates: ["31 January 2027"],
            paymentAmounts: [],
            applicationDeadlines: ["31 January 2027 on mahadbt.maharashtra.gov.in"],
            requiredDocuments: [
              "Tehsildar Income Certificate",
              "Maharashtra Domicile Certificate",
              "Caste Certificate (where applicable)",
              "Previous Year Marksheet",
              "College Fee Receipt & Bonafide Certificate",
              "Aadhaar-seeded Bank Account",
            ],
            contactDetails: ["mahadbt.maharashtra.gov.in"],
            department: "Student Scholarship Cell / MahaDBT",
            eligibilityConditions: ["Passed Class 10 and enrolled in Diploma/Degree", "Maharashtra domicile"],
            penalties: [],
          },
          actionChecklist: [
            { id: "s1", step: "Get Tehsildar Income Certificate & Bonafide", detail: "Request Bonafide and Fee Receipt from your college office.", urgency: "high" },
            { id: "s2", step: "Check Aadhaar-bank seeding", detail: "Confirm DBT linking at your bank so scholarship funds don't bounce.", urgency: "high" },
            { id: "s3", step: "Apply on mahadbt.maharashtra.gov.in by 31 Jan 2027", detail: "Upload scanned copies and save the application ID.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "Deadline is 31 January 2027 on mahadbt.maharashtra.gov.in",
              sourceType: "uploaded_document",
              sourceTitle: "Uploaded Scholarship Notice",
              sourceExcerpt: "complete their online application on mahadbt.maharashtra.gov.in by 31 January 2027.",
              pageOrSection: "Page 1",
              explanation: "Stated directly in the notice text.",
            },
          ],
          unreadableOrMissing: ["Exact scholarship rupee amount depends on your specific course and category on MahaDBT."],
          relatedSchemeIds: ["mahadbt-post-matric"],
        },
        "en"
      ),
      hi: makeAnalysis(
        {
          documentId: "sample-scholarship-notice",
          fiveQuestions: {
            whatIsThis: "यह महाडीबीटी (MahaDBT) पोस्ट-मैट्रिक छात्रवृत्ति आवेदन की कॉलेज सूचना है।",
            whyReceived: "महाराष्ट्र के पात्र कॉलेज/डिप्लोमा छात्रों को समय पर छात्रवृत्ति फॉर्म भरने की याद दिलाने के लिए।",
            whatToDo: "तहसीलदार आय प्रमाणपत्र, निवास, मार्कशीट, फीस रसीद, बोनाफाइड और आधार-सीडेड बैंक खाते के साथ mahadbt.maharashtra.gov.in पर आवेदन करें।",
            whenToDo: "31 जनवरी 2027 या उससे पहले।",
            ifIgnored: "समय सीमा चूकने पर शैक्षणिक वर्ष 2026–27 की शुल्क प्रतिपूर्ति/छात्रवृत्ति से वंचित रह सकते हैं।",
          },
          overview: {
            documentType: "छात्रवृत्ति आवेदन सूचना",
            issuingAuthority: "कॉलेज छात्रवृत्ति प्रकोष्ठ (डेमो)",
            documentDate: "शैक्षणिक वर्ष 2026–27",
            referenceNumber: "SCH/2026/089",
            detectedLanguage: "अंग्रेजी",
            category: "scholarship",
          },
          plainExplanation:
            "10वीं के बाद डिप्लोमा या डिग्री में पढ़ने वाले महाराष्ट्र के छात्रों को 31 जनवरी 2027 से पहले mahadbt.maharashtra.gov.in पर ऑनलाइन छात्रवृत्ति आवेदन जमा करना होगा।",
          importantInfo: {
            dueDates: ["31 जनवरी 2027"],
            paymentAmounts: [],
            applicationDeadlines: ["31 जनवरी 2027"],
            requiredDocuments: ["तहसीलदार आय प्रमाणपत्र", "अधिवास प्रमाणपत्र", "जाति प्रमाणपत्र (यदि लागू हो)", "पिछली मार्कशीट", "कॉलेज फीस रसीद व बोनाफाइड", "आधार-सीडेड बैंक खाता"],
            contactDetails: ["mahadbt.maharashtra.gov.in"],
            department: "छात्रवृत्ति प्रकोष्ठ / MahaDBT",
            eligibilityConditions: ["10वीं के बाद डिप्लोमा/डिग्री में प्रवेश", "महाराष्ट्र अधिवास"],
            penalties: [],
          },
          actionChecklist: [
            { id: "s1", step: "कॉलेज से बोनाफाइड और फीस रसीद लें", detail: "तहसीलदार का आय प्रमाणपत्र भी तैयार रखें।", urgency: "high" },
            { id: "s2", step: "बैंक खाते की आधार सीडिंग जांचें", detail: "DBT भुगतान के लिए खाता आधार से जुड़ा होना जरूरी है।", urgency: "high" },
            { id: "s3", step: "31 जनवरी 2027 से पहले MahaDBT पर आवेदन करें", detail: "सभी दस्तावेज़ अपलोड कर रसीद सुरक्षित रखें।", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "अंतिम तिथि 31 जनवरी 2027 और पोर्टल mahadbt.maharashtra.gov.in",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड की गई छात्रवृत्ति सूचना",
              sourceExcerpt: "complete their online application on mahadbt.maharashtra.gov.in by 31 January 2027.",
              pageOrSection: "पृष्ठ 1",
              explanation: "सूचना में स्पष्ट रूप से उल्लिखित।",
            },
          ],
          unreadableOrMissing: ["निश्चित छात्रवृत्ति राशि आपके पाठ्यक्रम और श्रेणी के अनुसार MahaDBT पर तय होती है।"],
          relatedSchemeIds: ["mahadbt-post-matric"],
        },
        "hi"
      ),
      mr: makeAnalysis(
        {
          documentId: "sample-scholarship-notice",
          fiveQuestions: {
            whatIsThis: "ही महाडीबीटी (MahaDBT) पोस्ट-मॅट्रिक शिष्यवृत्ती अर्जाची महाविद्यालयीन सूचना आहे.",
            whyReceived: "महाराष्ट्रातील पात्र विद्यार्थ्यांनी वेळेत शिष्यवृत्ती अर्ज भरावा यासाठी ही सूचना दिली आहे.",
            whatToDo: "उत्पन्नाचा दाखला, अधिवास, गुणपत्रिका, फी पावती, बोनाफाईड आणि आधार-संलग्न बँक खात्यासह mahadbt.maharashtra.gov.in वर अर्ज करा.",
            whenToDo: "31 जानेवारी 2027 किंवा त्यापूर्वी.",
            ifIgnored: "मुदत चुकल्यास 2026–27 सत्रातील शुल्क प्रतिपूर्ती व शिष्यवृत्तीचा लाभ मिळणार नाही.",
          },
          overview: {
            documentType: "शिष्यवृत्ती अर्ज सूचना",
            issuingAuthority: "महाविद्यालय शिष्यवृत्ती विभाग (नमुना)",
            documentDate: "शैक्षणिक वर्ष 2026–27",
            referenceNumber: "SCH/2026/089",
            detectedLanguage: "इंग्रजी",
            category: "scholarship",
          },
          plainExplanation:
            "महाराष्ट्राचे रहिवासी असलेल्या पदविका किंवा पदवी विद्यार्थ्यांनी 31 जानेवारी 2027 पूर्वी mahadbt.maharashtra.gov.in वर आवश्यक कागदपत्रांसह ऑनलाइन शिष्यवृत्ती अर्ज सादर करावा.",
          importantInfo: {
            dueDates: ["31 जानेवारी 2027"],
            paymentAmounts: [],
            applicationDeadlines: ["31 जानेवारी 2027"],
            requiredDocuments: ["तहसीलदार उत्पन्नाचा दाखला", "अधिवास प्रमाणपत्र", "जात प्रमाणपत्र (लागू असल्यास)", "मागील गुणपत्रिका", "कॉलेज फी पावती व बोनाफाईड", "आधार-संलग्न बँक खाते"],
            contactDetails: ["mahadbt.maharashtra.gov.in"],
            department: "शिष्यवृत्ती विभाग / MahaDBT",
            eligibilityConditions: ["10 वी नंतर पदविका/पदवी अभ्यासक्रमात प्रवेश", "महाराष्ट्र अधिवास"],
            penalties: [],
          },
          actionChecklist: [
            { id: "s1", step: "महाविद्यालयातून बोनाफाईड व फी पावती घ्या", detail: "तहसीलदारांचा ताजा उत्पन्नाचा दाखला तयार ठेवा.", urgency: "high" },
            { id: "s2", step: "बँक खाते आधार DBT जोडलेले तपासा", detail: "शिष्यवृत्ती थेट खात्यात जमा होण्यासाठी हे आवश्यक आहे.", urgency: "high" },
            { id: "s3", step: "31 जानेवारी 2027 पूर्वी MahaDBT वर अर्ज करा", detail: "कागदपत्रे अपलोड करून अर्ज क्रमांक जतन करा.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "अंतिम तारीख 31 जानेवारी 2027 व पोर्टल mahadbt.maharashtra.gov.in",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड केलेली शिष्यवृत्ती सूचना",
              sourceExcerpt: "complete their online application on mahadbt.maharashtra.gov.in by 31 January 2027.",
              pageOrSection: "पान 1",
              explanation: "सूचनेत थेट नमूद केलेली माहिती.",
            },
          ],
          unreadableOrMissing: ["नेमकी शिष्यवृत्ती रक्कम अभ्यासक्रम व प्रवर्गानुसार MahaDBT वर ठरेल."],
          relatedSchemeIds: ["mahadbt-post-matric"],
        },
        "mr"
      ),
    },
  },
  {
    id: "sample-agri-notice",
    title: {
      en: "Agricultural Assistance Notice (PM-KISAN e-KYC)",
      hi: "कृषि सहायता नोटिस (PM-KISAN e-KYC)",
      mr: "कृषी मदत नोटीस (PM-KISAN e-KYC)",
    },
    subtitle: {
      en: "Synthetic farmer notice · ₹2,000 installment on hold until e-KYC",
      hi: "सिंथेटिक किसान नोटिस · ₹2,000 किस्त e-KYC तक लंबित",
      mr: "नमुना शेतकरी नोटीस · ₹2,000 हप्ता e-KYC मुळे प्रलंबित",
    },
    category: "agriculture",
    recommendedLanguage: "hi",
    previewHtml: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:24px;background:#fff;color:#17251F;line-height:1.55}.tag{display:inline-block;background:#FEE2E2;color:#991B1B;padding:4px 8px;font-size:12px;font-weight:700;border-radius:6px;margin-bottom:8px}.box{border:1px solid #E1E7E2;padding:14px;border-radius:10px;background:#F8F9F6;margin:10px 0}</style></head><body><div class="tag">SAMPLE DEMO NOTICE — FICTIONAL DATA</div><h3 style="margin:4px 0">PM-KISAN e-KYC &amp; Land Seeding Verification Notice</h3><div>Notice No. DEMO/2026/0419 · Agriculture Office</div><div class="box"><p><strong>Beneficiary:</strong> Demo Farmer · ID: MH-DEMO-00012345</p><p>Your upcoming PM-KISAN installment of <strong>Rs. 2,000</strong> (under the Rs. 6,000/year benefit) is currently <strong>ON HOLD</strong> because Aadhaar e-KYC and Bank NPCI DBT seeding are pending.</p><p><strong>Deadline:</strong> Complete e-KYC and submit your 7/12 land record copy at your nearest CSC or Agriculture office on or before <strong>31 December 2026</strong>.</p></div></body></html>`,
    syntheticText:
      "PM-KISAN e-KYC & Land Seeding Verification Notice. Notice No. DEMO/2026/0419. Beneficiary: Demo Farmer, ID: MH-DEMO-00012345. Your upcoming PM-KISAN installment of Rs. 2,000 (under Rs. 6,000/year benefit) is currently ON HOLD because Aadhaar e-KYC and Bank NPCI DBT seeding are pending. Complete e-KYC and submit your 7/12 land record copy at your nearest CSC or Agriculture office on or before 31 December 2026.",
    offlineAnalyses: {
      en: makeAnalysis(
        {
          documentId: "sample-agri-notice",
          fiveQuestions: {
            whatIsThis: "This is a PM-KISAN verification notice informing you that your ₹2,000 installment is temporarily on hold.",
            whyReceived: "Your Aadhaar e-KYC and bank NPCI DBT seeding are marked pending in the system.",
            whatToDo: "Complete Aadhaar e-KYC (on pmkisan.gov.in or a CSC), link Aadhaar NPCI at your bank, and verify your 7/12 land record.",
            whenToDo: "On or before 31 December 2026.",
            ifIgnored: "The ₹2,000 installment (and linked Namo Shetkari top-up in Maharashtra) will remain on hold until verification is completed.",
          },
          overview: {
            documentType: "PM-KISAN Hold & e-KYC Notice",
            issuingAuthority: "Agriculture Office (Demo)",
            documentDate: "2026",
            referenceNumber: "DEMO/2026/0419",
            detectedLanguage: "English & Hindi",
            category: "agriculture",
          },
          plainExplanation:
            "Your next ₹2,000 PM-KISAN installment is paused because e-KYC and bank-Aadhaar linking are incomplete. Visit a CSC or Agriculture office with your Aadhaar, bank passbook, and 7/12 land copy before 31 December 2026.",
          importantInfo: {
            dueDates: ["31 December 2026"],
            paymentAmounts: ["₹2,000 installment (part of ₹6,000/year PM-KISAN)"],
            applicationDeadlines: ["Complete e-KYC by 31 December 2026"],
            requiredDocuments: ["Aadhaar Card", "7/12 Land Record Extract", "Aadhaar-seeded Bank Passbook"],
            contactDetails: ["pmkisan.gov.in / Nearest CSC / Talathi or Agriculture Office"],
            department: "Department of Agriculture",
            eligibilityConditions: ["Cultivable landholder farmer family", "Mandatory e-KYC & NPCI DBT seeding"],
            penalties: ["Payment remains ON HOLD until e-KYC and land seeding are verified (no penalty fee)."],
          },
          actionChecklist: [
            { id: "k1", step: "Complete PM-KISAN e-KYC", detail: "Use OTP at pmkisan.gov.in or biometric scan at nearest CSC.", urgency: "high" },
            { id: "k2", step: "Confirm Bank NPCI DBT seeding", detail: "Ask your bank to link Aadhaar for Direct Benefit Transfer.", urgency: "high" },
            { id: "k3", step: "Submit 7/12 land record copy", detail: "Verify land seeding at Talathi / Agriculture office before 31 Dec 2026.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "₹2,000 installment is ON HOLD; deadline 31 December 2026",
              sourceType: "uploaded_document",
              sourceTitle: "Uploaded Sample Agriculture Notice",
              sourceExcerpt: "installment of Rs. 2,000 ... is currently ON HOLD ... on or before 31 December 2026.",
              pageOrSection: "Page 1",
              explanation: "Explicitly stated in the notice.",
            },
            {
              fact: "PM-KISAN provides ₹6,000/year in three ₹2,000 installments",
              sourceType: "official_guideline",
              sourceTitle: "PM-KISAN Operational Guidelines",
              sourceExcerpt: "benefit of Rs.6000 per annum per family payable in three equal installments",
              pageOrSection: "Page 1, Section 2.2",
              sourceUrl: "https://pmkisan.gov.in/Documents/OPERATIONAL%20GUIDELINES.pdf",
              lastVerifiedDate: "2026-03-15",
              explanation: "Confirmed from official DAC&FW operational guidelines.",
            },
          ],
          unreadableOrMissing: [],
          relatedSchemeIds: ["pm-kisan", "namo-shetkari"],
        },
        "en"
      ),
      hi: makeAnalysis(
        {
          documentId: "sample-agri-notice",
          fiveQuestions: {
            whatIsThis: "यह PM-KISAN योजना के तहत ₹2,000 की किस्त रुकने (ON HOLD) की सूचना है।",
            whyReceived: "आपका आधार e-KYC और बैंक में NPCI DBT सीडिंग लंबित है।",
            whatToDo: "नजदीकी CSC पर जाकर e-KYC पूरा करें, बैंक में आधार NPCI लिंक कराएं, और 7/12 भूमि रिकॉर्ड की कॉपी जमा करें।",
            whenToDo: "31 दिसंबर 2026 या उससे पहले।",
            ifIgnored: "सत्यापन पूरा न होने तक ₹2,000 की किस्त रुकी रहेगी।",
          },
          overview: {
            documentType: "PM-KISAN e-KYC नोटिस",
            issuingAuthority: "कृषि विभाग कार्यालय (डेमो)",
            documentDate: "2026",
            referenceNumber: "DEMO/2026/0419",
            detectedLanguage: "अंग्रेजी व हिन्दी",
            category: "agriculture",
          },
          plainExplanation:
            "आधार e-KYC और बैंक आधार सीडिंग अधूरी होने से आपकी ₹2,000 की किस्त रुकी है। 31 दिसंबर 2026 से पहले आधार, पासबुक और 7/12 भूमि रिकॉर्ड लेकर CSC या कृषि कार्यालय जाएं।",
          importantInfo: {
            dueDates: ["31 दिसंबर 2026"],
            paymentAmounts: ["₹2,000 की किस्त (₹6,000/वर्ष के अंतर्गत)"],
            applicationDeadlines: ["31 दिसंबर 2026 से पहले e-KYC"],
            requiredDocuments: ["आधार कार्ड", "7/12 या खतौनी भूमि उतारा", "बैंक पासबुक"],
            contactDetails: ["pmkisan.gov.in / नजदीकी CSC / कृषि कार्यालय"],
            department: "कृषि विभाग",
            eligibilityConditions: ["खेती योग्य भूमि वाले किसान", "अनिवार्य e-KYC और DBT सीडिंग"],
            penalties: ["सत्यापन तक किस्त रुकी रहेगी (कोई जुर्माना नहीं)।"],
          },
          actionChecklist: [
            { id: "k1", step: "PM-KISAN e-KYC पूरा करें", detail: "pmkisan.gov.in पर OTP या CSC पर बायोमेट्रिक से कराएं।", urgency: "high" },
            { id: "k2", step: "बैंक NPCI DBT सीडिंग की पुष्टि करें", detail: "बैंक शाखा से आधार लिंक कराएं।", urgency: "high" },
            { id: "k3", step: "7/12 भूमि रिकॉर्ड जमा करें", detail: "31 दिसंबर 2026 से पहले कृषि/पटवारी कार्यालय में दें।", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "₹2,000 की किस्त रुकी है और अंतिम तिथि 31 दिसंबर 2026 है",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड किया गया कृषि नोटिस",
              sourceExcerpt: "installment of Rs. 2,000 ... ON HOLD ... 31 December 2026.",
              pageOrSection: "पृष्ठ 1",
              explanation: "नोटिस से सीधे प्राप्त।",
            },
            {
              fact: "PM-KISAN के तहत ₹6,000 प्रति वर्ष तीन ₹2,000 किस्तों में मिलते हैं",
              sourceType: "official_guideline",
              sourceTitle: "PM-KISAN आधिकारिक दिशानिर्देश",
              sourceExcerpt: "benefit of Rs.6000 per annum per family payable in three equal installments",
              pageOrSection: "पृष्ठ 1, अनुभाग 2.2",
              sourceUrl: "https://pmkisan.gov.in/Documents/OPERATIONAL%20GUIDELINES.pdf",
              lastVerifiedDate: "2026-03-15",
              explanation: "आधिकारिक दिशानिर्देश से सत्यापित।",
            },
          ],
          unreadableOrMissing: [],
          relatedSchemeIds: ["pm-kisan", "namo-shetkari"],
        },
        "hi"
      ),
      mr: makeAnalysis(
        {
          documentId: "sample-agri-notice",
          fiveQuestions: {
            whatIsThis: "ही PM-KISAN योजनेचा ₹2,000 चा हप्ता प्रलंबित असल्याची नोटीस आहे.",
            whyReceived: "तुमचे आधार e-KYC आणि बँक खात्याचे NPCI DBT लिंकिंग अपूर्ण आहे.",
            whatToDo: "जवळच्या CSC केंद्रावर e-KYC पूर्ण करा, बँकेत आधार DBT लिंक करा आणि ७/१२ उतारा कृषी किंवा तलाठी कार्यालयात जमा करा.",
            whenToDo: "31 डिसेंबर 2026 किंवा त्यापूर्वी.",
            ifIgnored: "पडताळणी पूर्ण होईपर्यंत ₹2,000 चा हप्ता (व महाराष्ट्र नमो शेतकरी हप्ता) थांबून राहील.",
          },
          overview: {
            documentType: "PM-KISAN e-KYC नोटीस",
            issuingAuthority: "कृषी विभाग कार्यालय (नमुना)",
            documentDate: "2026",
            referenceNumber: "DEMO/2026/0419",
            detectedLanguage: "इंग्रजी व हिंदी",
            category: "agriculture",
          },
          plainExplanation:
            "आधार e-KYC आणि बँक DBT सीडिंग प्रलंबित असल्यामुळे तुमचा ₹2,000 चा हप्ता थांबला आहे. 31 डिसेंबर 2026 पूर्वी आधार, पासबुक आणि ७/१२ उताऱ्यासह CSC किंवा कृषी कार्यालयात जा.",
          importantInfo: {
            dueDates: ["31 डिसेंबर 2026"],
            paymentAmounts: ["₹2,000 हप्ता (वार्षिक ₹6,000 पैकी)"],
            applicationDeadlines: ["31 डिसेंबर 2026 पूर्वी e-KYC"],
            requiredDocuments: ["आधार कार्ड", "७/१२ जमीन उतारा", "बँक पासबुक"],
            contactDetails: ["pmkisan.gov.in / जवळचे CSC / कृषी कार्यालय"],
            department: "कृषी विभाग",
            eligibilityConditions: ["शेतीयोग्य जमीनधारक शेतकरी", "बंधनकारक e-KYC व DBT"],
            penalties: ["पडताळणी होईपर्यंत हप्ता प्रलंबित राहील (कोणताही दंड नाही)."],
          },
          actionChecklist: [
            { id: "k1", step: "PM-KISAN e-KYC पूर्ण करा", detail: "pmkisan.gov.in वर OTP किंवा CSC वर बायोमेट्रिकद्वारे करा.", urgency: "high" },
            { id: "k2", step: "बँकेत आधार NPCI DBT तपासा", detail: "तुमच्या बँक शाखेत आधार संलग्न करा.", urgency: "high" },
            { id: "k3", step: "७/१२ उतारा सादर करा", detail: "31 डिसेंबर 2026 पूर्वी तलाठी/कृषी कार्यालयात द्या.", urgency: "normal" },
          ],
          formFields: [],
          evidence: [
            {
              fact: "₹2,000 चा हप्ता थांबला आहे व मुदत 31 डिसेंबर 2026 आहे",
              sourceType: "uploaded_document",
              sourceTitle: "अपलोड केलेली कृषी नोटीस",
              sourceExcerpt: "installment of Rs. 2,000 ... ON HOLD ... 31 December 2026.",
              pageOrSection: "पान 1",
              explanation: "नोटीसमधून थेट घेतलेली माहिती.",
            },
            {
              fact: "PM-KISAN अंतर्गत दरवर्षी ₹6,000 तीन समान ₹2,000 हप्त्यांत मिळतात",
              sourceType: "official_guideline",
              sourceTitle: "PM-KISAN अधिकृत मार्गदर्शक सूचना",
              sourceExcerpt: "benefit of Rs.6000 per annum per family payable in three equal installments",
              pageOrSection: "पान 1, विभाग 2.2",
              sourceUrl: "https://pmkisan.gov.in/Documents/OPERATIONAL%20GUIDELINES.pdf",
              lastVerifiedDate: "2026-03-15",
              explanation: "अधिकृत मार्गदर्शक तत्वांशी जुळवलेले.",
            },
          ],
          unreadableOrMissing: [],
          relatedSchemeIds: ["pm-kisan", "namo-shetkari"],
        },
        "mr"
      ),
    },
  },
];
