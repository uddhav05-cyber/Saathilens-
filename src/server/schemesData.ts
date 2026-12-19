import type {
  EligibilityConditionResult,
  EligibilityEvaluationResult,
  EligibilityOutcome,
  Language,
  SchemeMatchProfile,
  SchemeMatchResult,
  VerifiedScheme,
} from "../shared/types.ts";

export const VERIFIED_SCHEMES: VerifiedScheme[] = [
  {
    id: "pm-kisan",
    name: {
      en: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
      hi: "पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)",
      mr: "पीएम-किसान (प्रधानमंत्री किसान सन्मान निधी)",
    },
    department: {
      en: "Department of Agriculture & Farmers Welfare, Govt. of India",
      hi: "कृषि एवं किसान कल्याण विभाग, भारत सरकार",
      mr: "कृषी व शेतकरी कल्याण विभाग, भारत सरकार",
    },
    level: "central",
    state: "All India",
    categories: ["agriculture", "financial_assistance"],
    benefitType: "direct_assistance",
    benefitAmount: {
      en: "₹6,000 per year (3 installments of ₹2,000)",
      hi: "₹6,000 प्रति वर्ष (₹2,000 की 3 किस्तें)",
      mr: "₹6,000 प्रति वर्ष (₹2,000 चे 3 हप्ते)",
    },
    benefitSummary: {
      en: "Direct income support transferred to Aadhaar-seeded bank account every 4 months.",
      hi: "हर 4 महीने में आधार से जुड़े बैंक खाते में सीधी आर्थिक सहायता।",
      mr: "दर 4 महिन्यांनी आधार संलग्न बँक खात्यात थेट आर्थिक मदत.",
    },
    availabilityStatus: {
      en: "Open year-round · Mandatory e-KYC",
      hi: "वर्ष भर खुला · e-KYC अनिवार्य",
      mr: "वर्षभर सुरू · e-KYC बंधनकारक",
    },
    shortDescription: {
      en: "Income support for landholding farmer families to help buy farm inputs and manage crop expenses.",
      hi: "खेती की भूमि वाले किसान परिवारों को बीज, खाद और कृषि खर्च के लिए सीधी आर्थिक सहायता।",
      mr: "शेतीयोग्य जमीन असलेल्या शेतकरी कुटुंबांना शेती खर्चासाठी थेट आर्थिक मदत.",
    },
    eligibilityRules: {
      en: [
        "Farmer family (husband, wife, minor children) must own cultivable land in state land records.",
        "Mandatory Aadhaar e-KYC and Aadhaar-NPCI seeded bank account required for payment.",
        "Institutional landholders, serving/retired govt officers (except Group D/MTS), and income-tax payers are excluded.",
      ],
      hi: [
        "किसान परिवार (पति, पत्नी, नाबालिग बच्चे) के नाम राज्य भूमि अभिलेख में खेती योग्य जमीन होनी चाहिए।",
        "किस्त पाने के लिए आधार e-KYC और बैंक खाते में आधार NPCI सीडिंग अनिवार्य है।",
        "संस्थागत भूमिधारक, सरकारी अधिकारी/कर्मचारी (ग्रुप D को छोड़कर) और आयकर दाता पात्र नहीं हैं।",
      ],
      mr: [
        "शेतकरी कुटुंबाच्या (पती, पत्नी, अल्पवयीन मुले) नावे राज्य भूमी अभिलेखात शेतीयोग्य जमीन असावी.",
        "हप्ता मिळण्यासाठी आधार e-KYC आणि बँक खात्याला आधार NPCI जोडलेले असणे आवश्यक आहे.",
        "संस्थात्मक जमीनधारक, सरकारी अधिकारी/कर्मचारी (गट ड वगळून) आणि आयकर भरणारे पात्र नाहीत.",
      ],
    },
    exclusions: {
      en: [
        "Income-tax payers in the last assessment year",
        "Institutional landholders and constitutional post holders",
        "Serving/retired government employees (excluding Class IV / Group D)",
        "Professionals (Doctors, Engineers, Lawyers, CAs, Architects) in active practice",
      ],
      hi: [
        "पिछले आकलन वर्ष में आयकर भरने वाले व्यक्ति",
        "संस्थागत भूमिधारक और संवैधानिक पद धारक",
        "सेवारत या सेवानिवृत्त सरकारी कर्मचारी (चतुर्थ श्रेणी को छोड़कर)",
        "पंजीकृत डॉक्टर, इंजीनियर, वकील, सीए और आर्किटेक्ट",
      ],
      mr: [
        "मागील कर निर्धारण वर्षात आयकर भरलेले व्यक्ती",
        "संस्थात्मक जमीनधारक आणि संवैधानिक पद धारक",
        "कार्यरत किंवा निवृत्त सरकारी कर्मचारी (गट ड वगळून)",
        "नोंदणीकृत डॉक्टर, अभियंता, वकील, सीए आणि आर्किटेक्ट",
      ],
    },
    requiredDocuments: [
      {
        id: "aadhaar",
        tier: "required",
        name: { en: "Aadhaar Card", hi: "आधार कार्ड", mr: "आधार कार्ड" },
        whyRequired: {
          en: "Identity verification and mandatory e-KYC authentication.",
          hi: "पहचान सत्यापन और अनिवार्य e-KYC के लिए।",
          mr: "ओळख पडताळणी आणि बंधनकारक e-KYC साठी.",
        },
        whereToObtain: {
          en: "UIDAI / Nearest Aadhaar Seva Kendra",
          hi: "UIDAI / नजदीकी आधार सेवा केंद्र",
          mr: "UIDAI / जवळचे आधार सेवा केंद्र",
        },
      },
      {
        id: "land-record",
        tier: "required",
        name: {
          en: "Cultivable Land Record (7/12 Extract / Khatauni)",
          hi: "खेती योग्य भूमि का रिकॉर्ड (खतौनी / 7/12 उतारा)",
          mr: "शेतीयोग्य जमिनीचा ७/१२ उतारा / खाते उतारा",
        },
        whyRequired: {
          en: "Confirms cultivable land ownership in the family's name.",
          hi: "परिवार के नाम खेती योग्य जमीन के स्वामित्व की पुष्टि करता है।",
          mr: "कुटुंबाच्या नावे शेतीयोग्य जमिनीची मालकी सिद्ध करते.",
        },
        whereToObtain: {
          en: "Talathi / Patwari Office or State Bhulekh / Mahabhulekh portal",
          hi: "पटवारी / तहसील कार्यालय या राज्य भूलेख पोर्टल",
          mr: "तलाठी कार्यालय किंवा महाभूलेख पोर्टल",
        },
      },
      {
        id: "bank-passbook",
        tier: "required",
        name: {
          en: "Aadhaar-Seeded Bank Account (NPCI DBT enabled)",
          hi: "आधार से जुड़ा बैंक खाता (NPCI DBT सक्रिय)",
          mr: "आधार NPCI संलग्न बँक खाते पासबुक",
        },
        whyRequired: {
          en: "₹2,000 installments are sent directly via Aadhaar Payment Bridge.",
          hi: "₹2,000 की किस्तें सीधे आधार पेमेंट ब्रिज से भेजी जाती हैं।",
          mr: "₹2,000 चे हप्ते थेट आधार पेमेंट ब्रिजद्वारे जमा होतात.",
        },
        whereToObtain: {
          en: "Your Bank Branch (submit NPCI DBT seeding form)",
          hi: "आपकी बैंक शाखा (NPCI DBT सीडिंग फॉर्म जमा करें)",
          mr: "तुमची बँक शाखा (NPCI DBT लिंकिंग फॉर्म द्या)",
        },
      },
      {
        id: "ration-card",
        tier: "conditional",
        name: {
          en: "Ration Card / Family ID (where requested by state)",
          hi: "राशन कार्ड / परिवार आईडी (राज्य पोर्टल द्वारा मांगे जाने पर)",
          mr: "रेशन कार्ड / कुटुंब ओळखपत्र (राज्यानुसार आवश्यक असल्यास)",
        },
        whyRequired: {
          en: "Verifies family unit (husband, wife, minor children).",
          hi: "परिवार इकाई की पुष्टि के लिए।",
          mr: "कुटुंब घटकाची पडताळणी करण्यासाठी.",
        },
        whereToObtain: {
          en: "Food & Civil Supplies Office / Ration Shop",
          hi: "खाद्य एवं नागरिक आपूर्ति विभाग",
          mr: "अन्न व नागरी पुरवठा कार्यालय",
        },
      },
    ],
    applicationProcess: {
      en: [
        "Visit pmkisan.gov.in and select 'New Farmer Registration' or visit your nearest CSC / Agriculture Office.",
        "Enter Aadhaar number, state, mobile number, and upload land record (7/12 / Khatauni) details.",
        "Complete mandatory e-KYC via Aadhaar OTP on the portal or biometric scan at a CSC.",
        "Ensure bank account is Aadhaar-NPCI seeded and track installments under 'Know Your Status'.",
      ],
      hi: [
        "pmkisan.gov.in पर जाएं और 'New Farmer Registration' चुनें या नजदीकी CSC / कृषि कार्यालय जाएं।",
        "आधार नंबर, राज्य, मोबाइल नंबर दर्ज करें और भूमि रिकॉर्ड (खतौनी / 7/12) अपलोड करें।",
        "पोर्टल पर आधार OTP या CSC पर बायोमेट्रिक द्वारा अनिवार्य e-KYC पूरा करें।",
        "बैंक खाते की आधार NPCI सीडिंग सुनिश्चित करें और 'Know Your Status' से किस्त देखें।",
      ],
      mr: [
        "pmkisan.gov.in पोर्टलवर 'New Farmer Registration' निवडा किंवा जवळच्या CSC / कृषी कार्यालयात जा.",
        "आधार क्रमांक, राज्य, मोबाईल क्रमांक भरा आणि ७/१२ जमीन उतारा तपशील द्या.",
        "पोर्टलवर आधार OTP द्वारे किंवा CSC केंद्रावर बायोमेट्रिक e-KYC पूर्ण करा.",
        "बँक खाते आधार NPCI संलग्न असल्याची खात्री करा आणि 'Know Your Status' वर हप्ता तपासा.",
      ],
    },
    officialApplicationUrl: "https://pmkisan.gov.in/",
    sourceUrl: "https://pmkisan.gov.in/Documents/OPERATIONAL%20GUIDELINES.pdf",
    sourceTitle: "PM-KISAN Operational Guidelines (DAC&FW)",
    sourceExcerpt:
      "Landholder Farmer families with total cultivable holding upto 2 hectare (later extended to all landholding farmer families subject to exclusion criteria) shall be provided Rs. 6000 per annum in three equal installments of Rs. 2000.",
    pageOrSection: "Pages 1–2, Sections 2.2 & 2.4",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["farmer", "kisan", "land", "agriculture", "2000", "6000", "ekyc", "7/12", "khatauni", "शेतकरी", "किसान"],
    questions: [
      {
        key: "owns_land",
        prompt: {
          en: "Does your family own cultivable agricultural land in official state land records?",
          hi: "क्या आपके परिवार के नाम सरकारी रिकॉर्ड में खेती योग्य जमीन है?",
          mr: "तुमच्या कुटुंबाच्या नावे सरकारी नोंदीत शेतीयोग्य जमीन आहे का?",
        },
        inputType: "boolean",
      },
      {
        key: "tax_payer",
        prompt: {
          en: "Did any member of the farmer family pay Income Tax in the last assessment year?",
          hi: "क्या किसान परिवार के किसी सदस्य ने पिछले वर्ष आयकर (Income Tax) भरा है?",
          mr: "शेतकरी कुटुंबातील कोणीही मागील वर्षी आयकर (Income Tax) भरला आहे का?",
        },
        inputType: "boolean",
      },
      {
        key: "govt_employee",
        prompt: {
          en: "Is any family member a serving or retired government officer/employee (above Class IV/Group D)?",
          hi: "क्या परिवार का कोई सदस्य सरकारी अधिकारी/कर्मचारी (ग्रुप D से ऊपर) है या रहा है?",
          mr: "कुटुंबातील कोणी कार्यरत किंवा निवृत्त सरकारी अधिकारी/कर्मचारी (गट ड व्यतिरिक्त) आहे का?",
        },
        inputType: "boolean",
        skippable: true,
      },
    ],
  },
  {
    id: "pm-jay",
    name: {
      en: "Ayushman Bharat PM-JAY",
      hi: "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY)",
      mr: "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY)",
    },
    department: {
      en: "National Health Authority (NHA), Ministry of Health & Family Welfare",
      hi: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA), स्वास्थ्य एवं परिवार कल्याण मंत्रालय",
      mr: "राष्ट्रीय आरोग्य प्राधिकरण (NHA), आरोग्य व कुटुंब कल्याण मंत्रालय",
    },
    level: "central",
    state: "All India",
    categories: ["healthcare", "senior_citizens", "social_security"],
    benefitType: "insurance",
    benefitAmount: {
      en: "Up to ₹5,00,000 per family per year (cashless hospital cover)",
      hi: "प्रति परिवार प्रति वर्ष ₹5,00,000 तक का कैशलेस इलाज कवर",
      mr: "प्रति कुटुंब प्रति वर्ष ₹5,00,000 पर्यंत कॅशलेस उपचार विमा",
    },
    benefitSummary: {
      en: "Health insurance coverage for secondary & tertiary hospitalization at empanelled hospitals (not cash).",
      hi: "सूचीबद्ध अस्पतालों में भर्ती और इलाज के लिए स्वास्थ्य बीमा (नकद राशि नहीं)।",
      mr: "सूचीबद्ध रुग्णालयांमध्ये उपचारासाठी आरोग्य विमा संरक्षण (थेट रोख रक्कम नाही).",
    },
    availabilityStatus: {
      en: "Open · Includes 70+ Vay Vandana cover",
      hi: "सक्रिय · 70+ वरिष्ठ नागरिकों के लिए वय वंदना कवर शामिल",
      mr: "सुरू · 70+ ज्येष्ठ नागरिकांसाठी वय वंदना कवच समाविष्ट",
    },
    shortDescription: {
      en: "Cashless hospitalization cover up to ₹5 lakh/year for eligible low-income families and all citizens aged 70+.",
      hi: "पात्र परिवारों और 70+ आयु के सभी वरिष्ठ नागरिकों के लिए ₹5 लाख प्रति वर्ष तक कैशलेस अस्पताल इलाज।",
      mr: "पात्र कुटुंबांसाठी आणि 70+ वयोगटातील सर्व नागरिकांसाठी ₹5 लाख प्रति वर्ष कॅशलेस रुग्णालय उपचार.",
    },
    eligibilityRules: {
      en: [
        "Families listed in SECC 2011 deprivation/occupational criteria or holding eligible Priority/Antyodaya Ration Cards.",
        "All senior citizens aged 70 years and above are eligible under Ayushman Vay Vandana regardless of income.",
        "Covers pre-existing diseases from day one at empanelled public and private hospitals.",
      ],
      hi: [
        "SECC 2011 सूची में शामिल परिवार या पात्र प्राथमिकता / अंत्योदय राशन कार्ड धारक परिवार।",
        "70 वर्ष और उससे अधिक आयु के सभी वरिष्ठ नागरिक आय की परवाह किए बिना आयुष्मान वय वंदना के लिए पात्र हैं।",
        "सूचीबद्ध सरकारी और निजी अस्पतालों में पहले दिन से पुरानी बीमारियों का भी कैशलेस इलाज।",
      ],
      mr: [
        "SECC 2011 यादीतील कुटुंबे किंवा पात्र प्राधान्य / अंत्योदय रेशन कार्डधारक कुटुंबे.",
        "70 वर्षे व त्यावरील सर्व ज्येष्ठ नागरिक उत्पन्नाची मर्यादा नसताना आयुष्मान वय वंदना योजनेस पात्र आहेत.",
        "नोंदणीकृत सरकारी व खाजगी रुग्णालयांत पहिल्या दिवसापासून आजारांवर कॅशलेस उपचार.",
      ],
    },
    exclusions: {
      en: [
        "Does not provide direct cash to beneficiaries; pays empanelled hospitals directly for treatment.",
        "OPD-only consultations without hospitalization package are generally not covered.",
      ],
      hi: [
        "यह नकद सहायता योजना नहीं है; भुगतान सीधे सूचीबद्ध अस्पताल को इलाज के लिए होता है।",
        "सामान्य OPD परामर्श (बिना भर्ती पैकेज के) शामिल नहीं होता।",
      ],
      mr: [
        "ही थेट रोख रक्कम देणारी योजना नाही; उपचाराचा खर्च थेट रुग्णालयाला दिला जातो.",
        "रुग्णालयात दाखल न होता केलेल्या सामान्य OPD तपासण्या यात येत नाहीत.",
      ],
    },
    requiredDocuments: [
      {
        id: "aadhaar",
        tier: "required",
        name: { en: "Aadhaar Card", hi: "आधार कार्ड", mr: "आधार कार्ड" },
        whyRequired: {
          en: "Identity & age verification (also proves 70+ age for Vay Vandana).",
          hi: "पहचान और आयु (70+ वय वंदना सहित) सत्यापन के लिए।",
          mr: "ओळख व वय (70+ वय वंदना सह) पडताळणीसाठी.",
        },
        whereToObtain: {
          en: "UIDAI / Aadhaar Seva Kendra",
          hi: "UIDAI / आधार सेवा केंद्र",
          mr: "UIDAI / आधार सेवा केंद्र",
        },
      },
      {
        id: "ration-card",
        tier: "conditional",
        name: {
          en: "Ration Card / NFSA Family ID (for under-70 family verification)",
          hi: "राशन कार्ड / NFSA परिवार आईडी (70 से कम आयु के परिवार सत्यापन हेतु)",
          mr: "रेशन कार्ड / NFSA कुटुंब ओळखपत्र (70 वर्षांखालील कुटुंब पडताळणीसाठी)",
        },
        whyRequired: {
          en: "Links family members to SECC 2011 / state NFSA beneficiary list.",
          hi: "परिवार के सदस्यों को पात्र सूची से जोड़ता है।",
          mr: "कुटुंबातील सदस्यांची पात्रता यादीशी जोडणी करते.",
        },
        whereToObtain: {
          en: "Food & Civil Supplies Office",
          hi: "खाद्य एवं आपूर्ति विभाग",
          mr: "अन्न व नागरी पुरवठा कार्यालय",
        },
      },
    ],
    applicationProcess: {
      en: [
        "Check eligibility on beneficiary.nha.gov.in using mobile number + Aadhaar/Ration Card, or call 14555.",
        "Complete Aadhaar e-KYC via the Ayushman App or at a CSC / Ayushman Mitra desk at an empanelled hospital.",
        "Download your Ayushman Card (or Vay Vandana Card if 70+) after verification.",
        "Present the card at any empanelled hospital for cashless admission.",
      ],
      hi: [
        "beneficiary.nha.gov.in पर मोबाइल नंबर और आधार/राशन कार्ड से पात्रता जांचें, या 14555 पर कॉल करें।",
        "आयुष्मान ऐप, CSC या अस्पताल में आयुष्मान मित्र के माध्यम से आधार e-KYC कराएं।",
        "सत्यापन के बाद अपना आयुष्मान कार्ड (70+ होने पर वय वंदना कार्ड) डाउनलोड करें।",
        "कैशलेस इलाज के लिए किसी भी सूचीबद्ध अस्पताल में कार्ड दिखाएं।",
      ],
      mr: [
        "beneficiary.nha.gov.in वर मोबाईल क्रमांक आणि आधार/रेशन कार्डद्वारे पात्रता तपासा किंवा 14555 वर कॉल करा.",
        "आयुष्मान अॅप, CSC किंवा रुग्णालयातील आयुष्मान मित्र यांच्याकडे आधार e-KYC पूर्ण करा.",
        "पडताळणीनंतर आयुष्मान कार्ड (70+ असल्यास वय वंदना कार्ड) डाउनलोड करा.",
        "कॅशलेस उपचारासाठी कोणत्याही नोंदणीकृत रुग्णालयात कार्ड दाखवा.",
      ],
    },
    officialApplicationUrl: "https://beneficiary.nha.gov.in/",
    sourceUrl: "https://hem.nha.gov.in/BeneficiaryIdentification.pdf",
    sourceTitle: "NHA PM-JAY Beneficiary Identification Guidelines",
    sourceExcerpt:
      "Eligible beneficiary families receive cashless health assurance cover up to Rs. 5,00,000 per family per year for secondary and tertiary care hospitalization across empanelled hospitals.",
    pageOrSection: "NHA Beneficiary Identification Manual",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["health", "hospital", "insurance", "ayushman", "pmjay", "5 lakh", "senior", "70", "आरोग्य", "स्वास्थ्य"],
    questions: [
      {
        key: "age",
        prompt: {
          en: "What is the applicant's age in years?",
          hi: "आवेदक की आयु (वर्षों में) क्या है?",
          mr: "अर्जदाराचे वय (वर्षांत) किती आहे?",
        },
        inputType: "number",
      },
      {
        key: "has_ration_card",
        prompt: {
          en: "Is the household listed in SECC 2011 or holding a Priority / Antyodaya (BPL) Ration Card?",
          hi: "क्या परिवार SECC 2011 सूची में है या प्राथमिकता / अंत्योदय (BPL) राशन कार्ड है?",
          mr: "कुटुंबाचे नाव SECC 2011 यादीत आहे का किंवा प्राधान्य / अंत्योदय (BPL) रेशन कार्ड आहे का?",
        },
        inputType: "boolean",
      },
    ],
  },
  {
    id: "ladki-bahin",
    name: {
      en: "Mukhyamantri Majhi Ladki Bahin Yojana",
      hi: "मुख्यमंत्री माझी लाडकी बहिन योजना (महाराष्ट्र)",
      mr: "मुख्यमंत्री माझी लाडकी बहीण योजना (महाराष्ट्र)",
    },
    department: {
      en: "Women & Child Development Department, Govt. of Maharashtra",
      hi: "महिला एवं बाल विकास विभाग, महाराष्ट्र सरकार",
      mr: "महिला व बाल विकास विभाग, महाराष्ट्र शासन",
    },
    level: "state",
    state: "Maharashtra",
    categories: ["women_children", "financial_assistance"],
    benefitType: "direct_assistance",
    benefitAmount: {
      en: "₹1,500 per month via DBT (₹18,000/year)",
      hi: "₹1,500 प्रति माह DBT द्वारा (₹18,000/वर्ष)",
      mr: "₹1,500 प्रति महिना थेट बँक खात्यात (₹18,000/वर्ष)",
    },
    benefitSummary: {
      en: "Monthly direct financial assistance to eligible women aged 21–65 residing in Maharashtra.",
      hi: "महाराष्ट्र की 21–65 वर्ष की पात्र महिलाओं को मासिक सीधी आर्थिक सहायता।",
      mr: "महाराष्ट्रातील 21 ते 65 वयोगटातील पात्र महिलांना दरमहा थेट आर्थिक मदत.",
    },
    availabilityStatus: {
      en: "Maharashtra State · Official portal verification active",
      hi: "महाराष्ट्र राज्य · आधिकारिक पोर्टल सत्यापन सक्रिय",
      mr: "महाराष्ट्र राज्य · अधिकृत पोर्टल तपासणी सुरू",
    },
    shortDescription: {
      en: "Financial independence and health/nutrition support of ₹1,500/month for eligible women in Maharashtra.",
      hi: "महाराष्ट्र की पात्र महिलाओं को आर्थिक आत्मनिर्भरता और पोषण हेतु ₹1,500 प्रतिमाह सहायता।",
      mr: "महाराष्ट्रातील पात्र महिलांच्या आर्थिक स्वावलंबनासाठी दरमहा ₹1,500 आर्थिक मदत.",
    },
    eligibilityRules: {
      en: [
        "Applicant must be a woman who is a permanent resident (domicile) of Maharashtra.",
        "Age must be between 21 and 65 years.",
        "Annual family income must not exceed ₹2,50,000 (or Yellow/Orange Ration Card).",
      ],
      hi: [
        "आवेदक महाराष्ट्र की स्थायी निवासी (अधिवास) महिला होनी चाहिए।",
        "आयु 21 से 65 वर्ष के बीच होनी चाहिए।",
        "वार्षिक पारिवारिक आय ₹2,50,000 से अधिक नहीं होनी चाहिए (या पीला/नारंगी राशन कार्ड)।",
      ],
      mr: [
        "अर्जदार महिला महाराष्ट्राची कायमस्वरूपी रहिवासी (अधिवास) असावी.",
        "वय 21 ते 65 वर्षे दरम्यान असावे.",
        "कुटुंबाचे वार्षिक उत्पन्न ₹2,50,000 पेक्षा जास्त नसावे (किंवा पिवळे/केशरी रेशन कार्ड).",
      ],
    },
    exclusions: {
      en: [
        "Combined annual family income above ₹2,50,000",
        "Any family member is an income-tax payer",
        "Regular/permanent government employee or pensioner in the family (certain outsourced/voluntary exceptions apply per GR)",
        "Family owns a 4-wheeler vehicle (excluding tractor)",
      ],
      hi: [
        "संयुक्त वार्षिक पारिवारिक आय ₹2,50,000 से अधिक होना",
        "परिवार का कोई सदस्य आयकर दाता होना",
        "परिवार में नियमित सरकारी कर्मचारी या पेंशनभोगी होना",
        "परिवार के नाम चार पहिया वाहन होना (ट्रैक्टर छोड़कर)",
      ],
      mr: [
        "कुटुंबाचे एकत्रित वार्षिक उत्पन्न ₹2,50,000 पेक्षा जास्त असणे",
        "कुटुंबातील कोणताही सदस्य आयकरदाता असणे",
        "कुटुंबात नियमित सरकारी कर्मचारी किंवा निवृत्तीवेतनधारक असणे",
        "कुटुंबाच्या नावे चारचाकी वाहन असणे (ट्रॅक्टर वगळून)",
      ],
    },
    requiredDocuments: [
      {
        id: "aadhaar",
        tier: "required",
        name: { en: "Aadhaar Card (seeded with own bank account)", hi: "आधार कार्ड (स्वयं के बैंक खाते से लिंक)", mr: "आधार कार्ड (स्वतःच्या बँक खात्याशी संलग्न)" },
        whyRequired: {
          en: "Identity verification and DBT transfer to the woman's own account.",
          hi: "पहचान और महिला के अपने खाते में DBT भुगतान के लिए।",
          mr: "ओळख पडताळणी आणि स्वतःच्या बँक खात्यात थेट पैसे जमा होण्यासाठी.",
        },
        whereToObtain: {
          en: "UIDAI / Aadhaar Seva Kendra",
          hi: "UIDAI / आधार सेवा केंद्र",
          mr: "UIDAI / आधार सेवा केंद्र",
        },
      },
      {
        id: "domicile",
        tier: "required",
        name: {
          en: "Maharashtra Domicile Certificate (or 15-year-old Ration Card / Voter ID / Birth Certificate)",
          hi: "महाराष्ट्र अधिवास प्रमाणपत्र (या 15 वर्ष पुराना राशन कार्ड / वोटर आईडी / जन्म प्रमाणपत्र)",
          mr: "महाराष्ट्र अधिवास प्रमाणपत्र (किंवा 15 वर्षे जुने रेशन कार्ड / मतदार ओळखपत्र / जन्म दाखला)",
        },
        whyRequired: {
          en: "Proves Maharashtra residency per GR guidelines.",
          hi: "महाराष्ट्र निवास की पुष्टि करता है।",
          mr: "महाराष्ट्राचे रहिवासी असल्याचे सिद्ध करते.",
        },
        whereToObtain: {
          en: "Tehsil / Maha-e-Seva Kendra / Aaple Sarkar",
          hi: "तहसील / महा-ई-सेवा केंद्र",
          mr: "तहसील कार्यालय / महा-ई-सेवा केंद्र / आपले सरकार",
        },
      },
      {
        id: "income-ration",
        tier: "required",
        name: {
          en: "Income Certificate (≤ ₹2.5L) OR Yellow/Orange Ration Card",
          hi: "आय प्रमाणपत्र (≤ ₹2.5 लाख) या पीला/नारंगी राशन कार्ड",
          mr: "उत्पन्नाचा दाखला (≤ ₹2.5 लाख) किंवा पिवळे/केशरी रेशन कार्ड",
        },
        whyRequired: {
          en: "Verifies the ₹2,50,000 annual family income ceiling.",
          hi: "₹2,50,000 की वार्षिक आय सीमा की पुष्टि करता है।",
          mr: "₹2,50,000 वार्षिक उत्पन्न मर्यादेची खात्री करते.",
        },
        whereToObtain: {
          en: "Tehsildar / Setu Kendra",
          hi: "तहसीलदार / सेतु केंद्र",
          mr: "तहसीलदार कार्यालय / सेतू केंद्र",
        },
      },
      {
        id: "hamipatra",
        tier: "required",
        name: {
          en: "Signed Hamipatra (Self-Declaration) & Bank Passbook",
          hi: "हस्ताक्षरित हमीपत्र (स्व-घोषणा) एवं बैंक पासबुक",
          mr: "स्वाक्षरी केलेले हमीपत्र व बँक पासबुक",
        },
        whyRequired: {
          en: "Confirms compliance with scheme exclusion rules.",
          hi: "पात्रता एवं अपवर्जन शर्तों की पुष्टि करता है।",
          mr: "योजनेच्या अटी व शर्ती मान्य असल्याची घोषणा करते.",
        },
        whereToObtain: {
          en: "Download on ladakibahin.maharashtra.gov.in or Anganwadi Kendra",
          hi: "ladakibahin.maharashtra.gov.in या आंगनवाड़ी केंद्र से",
          mr: "ladakibahin.maharashtra.gov.in किंवा अंगणवाडी केंद्रात उपलब्ध",
        },
      },
    ],
    applicationProcess: {
      en: [
        "Ensure your own bank account is Aadhaar-NPCI seeded for DBT.",
        "Apply online at ladakibahin.maharashtra.gov.in or through Setu Kendra / Anganwadi worker.",
        "Upload Aadhaar, Maharashtra domicile/15-year proof, income/ration card, and signed Hamipatra.",
        "Complete e-KYC / status verification on the portal to receive ₹1,500/month.",
      ],
      hi: [
        "सुनिश्चित करें कि आपका अपना बैंक खाता आधार-NPCI से जुड़ा है।",
        "ladakibahin.maharashtra.gov.in पर या सेतु केंद्र / आंगनवाड़ी के माध्यम से आवेदन करें।",
        "आधार, महाराष्ट्र निवास प्रमाण, आय/राशन कार्ड और हस्ताक्षरित हमीपत्र अपलोड करें।",
        "पोर्टल पर स्थिति और e-KYC सत्यापित करें।",
      ],
      mr: [
        "तुमचे स्वतःचे बँक खाते आधार-NPCI शी जोडलेले असल्याची खात्री करा.",
        "ladakibahin.maharashtra.gov.in वर किंवा सेतू केंद्र / अंगणवाडी सेविकेमार्फत अर्ज करा.",
        "आधार, अधिवास/15 वर्षे पुरावा, उत्पन्न/रेशन कार्ड आणि स्वाक्षरी केलेले हमीपत्र अपलोड करा.",
        "पोर्टलवर अर्जाची स्थिती व e-KYC तपासणी पूर्ण करा.",
      ],
    },
    officialApplicationUrl: "https://ladakibahin.maharashtra.gov.in/",
    sourceUrl:
      "https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/English/202406281814018230.pdf",
    sourceTitle: "Maharashtra Govt. Resolution — Mukhyamantri Majhi Ladki Bahin Yojana",
    sourceExcerpt:
      "Eligible women aged 21–65 years who are permanent residents of Maharashtra with annual family income up to Rs. 2,50,000 receive Rs. 1,500 per month through DBT.",
    pageOrSection: "Govt. Resolution 28 June 2024",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["ladki bahin", "women", "maharashtra", "1500", "woman", "लाडकी बहीण", "महिला"],
    questions: [
      {
        key: "state",
        prompt: {
          en: "Are you a permanent resident (domicile) of Maharashtra?",
          hi: "क्या आप महाराष्ट्र की स्थायी निवासी हैं?",
          mr: "तुम्ही महाराष्ट्राच्या कायमस्वरूपी रहिवासी आहात का?",
        },
        inputType: "select",
        options: [
          { value: "Maharashtra", label: { en: "Yes, Maharashtra", hi: "हाँ, महाराष्ट्र", mr: "होय, महाराष्ट्र" } },
          { value: "Other", label: { en: "No, another state", hi: "नहीं, अन्य राज्य", mr: "नाही, इतर राज्य" } },
        ],
      },
      {
        key: "gender",
        prompt: {
          en: "Is the applicant female?",
          hi: "क्या आवेदक महिला हैं?",
          mr: "अर्जदार महिला आहेत का?",
        },
        inputType: "select",
        options: [
          { value: "female", label: { en: "Yes (Woman)", hi: "हाँ (महिला)", mr: "होय (महिला)" } },
          { value: "male", label: { en: "No", hi: "नहीं", mr: "नाही" } },
        ],
      },
      {
        key: "age",
        prompt: {
          en: "What is the applicant's age (in years)?",
          hi: "आवेदक की आयु (वर्षों में) कितनी है?",
          mr: "अर्जदाराचे वय (वर्षांत) किती आहे?",
        },
        inputType: "number",
      },
      {
        key: "income_inr",
        prompt: {
          en: "What is the annual combined family income (in ₹)?",
          hi: "परिवार की कुल वार्षिक आय (₹ में) कितनी है?",
          mr: "कुटुंबाचे एकूण वार्षिक उत्पन्न (₹ मध्ये) किती आहे?",
        },
        inputType: "number",
      },
      {
        key: "owns_four_wheeler",
        prompt: {
          en: "Does the family own a four-wheeler vehicle (other than a tractor)?",
          hi: "क्या परिवार के पास चार पहिया वाहन (ट्रैक्टर के अलावा) है?",
          mr: "कुटुंबाकडे चारचाकी वाहन (ट्रॅक्टर व्यतिरिक्त) आहे का?",
        },
        inputType: "boolean",
        skippable: true,
      },
    ],
  },
  {
    id: "namo-shetkari",
    name: {
      en: "Namo Shetkari Mahasanman Nidhi Yojana",
      hi: "नमो शेतकरी महासन्मान निधि योजना (महाराष्ट्र)",
      mr: "नमो शेतकरी महासन्मान निधी योजना (महाराष्ट्र)",
    },
    department: {
      en: "Department of Agriculture, Govt. of Maharashtra",
      hi: "कृषि विभाग, महाराष्ट्र सरकार",
      mr: "कृषी विभाग, महाराष्ट्र शासन",
    },
    level: "state",
    state: "Maharashtra",
    categories: ["agriculture", "financial_assistance"],
    benefitType: "direct_assistance",
    benefitAmount: {
      en: "₹6,000 per year (3 installments of ₹2,000, in addition to PM-KISAN)",
      hi: "₹6,000 प्रति वर्ष (₹2,000 की 3 किस्तें, PM-KISAN के अतिरिक्त)",
      mr: "₹6,000 प्रति वर्ष (₹2,000 चे 3 हप्ते, PM-KISAN व्यतिरिक्त)",
    },
    benefitSummary: {
      en: "State top-up income support for Maharashtra farmers already enrolled in PM-KISAN (combined ₹12,000/yr).",
      hi: "PM-KISAN में पंजीकृत महाराष्ट्र के किसानों को राज्य सरकार से अतिरिक्त ₹6,000/वर्ष सहायता।",
      mr: "PM-KISAN मध्ये नोंदणीकृत महाराष्ट्रातील शेतकऱ्यांना राज्य शासनाकडून अतिरिक्त ₹6,000/वर्ष मदत.",
    },
    availabilityStatus: {
      en: "Maharashtra State · Auto-enrolled via PM-KISAN",
      hi: "महाराष्ट्र राज्य · PM-KISAN डेटा से स्वतः पंजीकरण",
      mr: "महाराष्ट्र राज्य · PM-KISAN द्वारे थेट लाभ",
    },
    shortDescription: {
      en: "Maharashtra state supplement of ₹6,000/year paid alongside PM-KISAN to verified landholding farmers.",
      hi: "महाराष्ट्र के पात्र PM-KISAN किसानों को राज्य सरकार की ओर से प्रति वर्ष ₹6,000 की अतिरिक्त किस्तें।",
      mr: "महाराष्ट्रातील पात्र PM-KISAN शेतकऱ्यांना राज्य शासनामार्फत प्रति वर्ष ₹6,000 अतिरिक्त मदत.",
    },
    eligibilityRules: {
      en: [
        "Farmer must reside in Maharashtra and hold cultivable agricultural land.",
        "Applicant must be an active, verified PM-KISAN beneficiary.",
        "Aadhaar e-KYC, land seeding, and Aadhaar-seeded DBT bank account must be active.",
      ],
      hi: [
        "किसान महाराष्ट्र का निवासी होना चाहिए और खेती योग्य जमीन होनी चाहिए।",
        "आवेदक का PM-KISAN योजना का सक्रिय एवं सत्यापित लाभार्थी होना अनिवार्य है।",
        "आधार e-KYC, भूमि सीडिंग और DBT बैंक खाता सक्रिय होना चाहिए।",
      ],
      mr: [
        "शेतकरी महाराष्ट्राचा रहिवासी असावा व शेतीयोग्य जमीन असावी.",
        "अर्जदार PM-KISAN योजनेचा सक्रिय व पात्र लाभार्थी असावा.",
        "आधार e-KYC, जमीन पडताळणी आणि आधार संलग्न DBT बँक खाते सक्रिय असावे.",
      ],
    },
    exclusions: {
      en: [
        "All PM-KISAN exclusion categories (taxpayers, institutional landholders, govt officers)",
        "Farmers outside Maharashtra or with incomplete PM-KISAN e-KYC",
      ],
      hi: [
        "PM-KISAN की सभी अपवर्जन श्रेणियाँ (आयकर दाता, सरकारी अधिकारी आदि)",
        "महाराष्ट्र से बाहर के किसान या अपूर्ण e-KYC वाले खाते",
      ],
      mr: [
        "PM-KISAN चे सर्व अपात्र निकष लागू (आयकर भरणारे, सरकारी अधिकारी इ.)",
        "महाराष्ट्राबाहेरील शेतकरी किंवा अपूर्ण PM-KISAN e-KYC",
      ],
    },
    requiredDocuments: [
      {
        id: "pmkisan-reg",
        tier: "required",
        name: { en: "Active PM-KISAN Registration ID", hi: "सक्रिय PM-KISAN पंजीकरण संख्या", mr: "सक्रिय PM-KISAN नोंदणी क्रमांक" },
        whyRequired: {
          en: "No separate form is needed; state pulls verified PM-KISAN beneficiary records.",
          hi: "अलग से फॉर्म नहीं भरना होता; PM-KISAN डेटा से पात्रता ली जाती है।",
          mr: "वेगळा अर्ज नाही; PM-KISAN यादीतूनच पात्रता तपासली जाते.",
        },
        whereToObtain: {
          en: "pmkisan.gov.in (Know Your Status)",
          hi: "pmkisan.gov.in (Know Your Status)",
          mr: "pmkisan.gov.in (Know Your Status)",
        },
      },
      {
        id: "land-712",
        tier: "required",
        name: { en: "7/12 & 8-A Land Extract (Maharashtra)", hi: "7/12 और 8-अ भूमि उतारा", mr: "७/१२ आणि ८-अ जमीन उतारा" },
        whyRequired: {
          en: "Confirms land seeding in Maharashtra land records.",
          hi: "महाराष्ट्र भूमि अभिलेख में भूमि सीडिंग की पुष्टि के लिए।",
          mr: "महाराष्ट्र भूमी अभिलेखात जमीन नोंदणी सिद्ध करते.",
        },
        whereToObtain: {
          en: "Talathi Office / Mahabhulekh",
          hi: "तलाठी कार्यालय / महाभूलेख",
          mr: "तलाठी कार्यालय / महाभूलेख",
        },
      },
    ],
    applicationProcess: {
      en: [
        "No separate application is required if you are already verified under PM-KISAN in Maharashtra.",
        "Complete PM-KISAN e-KYC and Aadhaar-bank DBT seeding if pending.",
        "Check installment status on nsmny.mahait.org using your registration/mobile number.",
      ],
      hi: [
        "यदि आप महाराष्ट्र में PM-KISAN में सत्यापित हैं तो अलग आवेदन की आवश्यकता नहीं है।",
        "लंबित होने पर PM-KISAN e-KYC और बैंक आधार सीडिंग पूरा करें।",
        "nsmny.mahait.org पर अपना भुगतान स्टेटस जांचें।",
      ],
      mr: [
        "महाराष्ट्रात PM-KISAN मध्ये नोंदणी असल्यास वेगळा अर्ज करण्याची गरज नाही.",
        "प्रलंबित असल्यास PM-KISAN e-KYC आणि बँक आधार सीडिंग पूर्ण करा.",
        "nsmny.mahait.org वर तुमची हप्त्याची स्थिती तपासा.",
      ],
    },
    officialApplicationUrl: "https://nsmny.mahait.org/",
    sourceUrl: "https://nsmny.mahait.org/",
    sourceTitle: "Namo Shetkari Mahasanman Nidhi Official Portal (Govt. of Maharashtra)",
    sourceExcerpt:
      "Maharashtra provides ₹6,000 per year in three installments of ₹2,000 to eligible PM-KISAN farmer beneficiaries in the state.",
    pageOrSection: "Official Portal Guidelines",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["namo shetkari", "maharashtra", "farmer", "shetkari", "6000", "pm-kisan", "नमो शेतकरी"],
    questions: [
      {
        key: "state",
        prompt: {
          en: "Do you reside and hold cultivable land in Maharashtra?",
          hi: "क्या आप महाराष्ट्र में रहते हैं और वहाँ आपकी खेती योग्य जमीन है?",
          mr: "तुम्ही महाराष्ट्रात राहता आणि तुमची शेतीयोग्य जमीन महाराष्ट्रात आहे का?",
        },
        inputType: "select",
        options: [
          { value: "Maharashtra", label: { en: "Yes, Maharashtra", hi: "हाँ, महाराष्ट्र", mr: "होय, महाराष्ट्र" } },
          { value: "Other", label: { en: "No", hi: "नहीं", mr: "नाही" } },
        ],
      },
      {
        key: "owns_land",
        prompt: {
          en: "Are you an active PM-KISAN beneficiary with cultivable land?",
          hi: "क्या आप सक्रिय PM-KISAN लाभार्थी हैं?",
          mr: "तुम्ही सक्रिय PM-KISAN लाभार्थी आहात का?",
        },
        inputType: "boolean",
      },
    ],
  },
  {
    id: "pm-vishwakarma",
    name: {
      en: "PM Vishwakarma Scheme",
      hi: "पीएम विश्वकर्मा योजना",
      mr: "पीएम विश्वकर्मा योजना",
    },
    department: {
      en: "Ministry of Micro, Small & Medium Enterprises (MSME), Govt. of India",
      hi: "सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय (MSME), भारत सरकार",
      mr: "सूक्ष्म, लघु व मध्यम उद्योग मंत्रालय (MSME), भारत सरकार",
    },
    level: "central",
    state: "All India",
    categories: ["small_businesses", "employment", "financial_assistance"],
    benefitType: "loan",
    benefitAmount: {
      en: "Up to ₹3,00,000 collateral-free loan (5% interest) + ₹15,000 toolkit e-voucher + ₹500/day training stipend",
      hi: "₹3,00,000 तक बिना गारंटी ऋण (5% ब्याज) + ₹15,000 टूलकिट वाउचर + ₹500/दिन प्रशिक्षण स्टाइपेंड",
      mr: "₹3,00,000 पर्यंत तारणमुक्त कर्ज (5% व्याज) + ₹15,000 टूलकिट व्हाउचर + ₹500/दिवस प्रशिक्षण भत्ता",
    },
    benefitSummary: {
      en: "Skill training, ₹15,000 toolkit grant, and subsidized business loans (repayable credit, not free cash) for 18 traditional trades.",
      hi: "18 पारंपरिक कारीगर व्यवसायों के लिए प्रशिक्षण, ₹15,000 टूलकिट सहायता और रियायती व्यवसाय ऋण।",
      mr: "18 पारंपरिक कारागीर व्यवसायांसाठी प्रशिक्षण, ₹15,000 टूलकिट मदत आणि सवलतीच्या दरात कर्ज.",
    },
    availabilityStatus: {
      en: "Open · Registration via CSC biometric verification",
      hi: "सक्रिय · CSC बायोमेट्रिक सत्यापन द्वारा पंजीकरण",
      mr: "सुरू · CSC बायोमेट्रिकद्वारे नोंदणी",
    },
    shortDescription: {
      en: "Support for traditional artisans & craftspeople (carpenter, tailor, potter, barber, mason, etc.) with certificate, training, toolkit & credit.",
      hi: "बढ़ई, दर्जी, कुम्हार, नाई, राजमिस्त्री जैसे 18 पारंपरिक कारीगरों को प्रशिक्षण, टूलकिट और सस्ता ऋण।",
      mr: "सुतार, शिंपी, कुंभार, नाभिक, गवंडी अशा 18 पारंपरिक कारागिरांना प्रमाणपत्र, प्रशिक्षण, टूलकिट आणि कर्ज.",
    },
    eligibilityRules: {
      en: [
        "Self-employed artisan or craftsperson working with hands and tools in one of 18 covered traditional trades.",
        "Minimum age 18 years on date of registration.",
        "Must not have availed credit under PMEGP, PM SVANidhi, or MUDRA in the past 5 years (repaid MUDRA/SVANidhi excluded).",
        "Limited to one member per family; government employees and their family members are excluded.",
      ],
      hi: [
        "18 पारंपरिक कारीगर व्यवसायों में हाथ और औजारों से स्व-रोजगार करने वाला कारीगर होना चाहिए।",
        "पंजीकरण के समय न्यूनतम आयु 18 वर्ष होनी चाहिए।",
        "पिछले 5 वर्षों में PMEGP, PM SVANidhi या MUDRA ऋण न लिया हो (पूर्ण चुकाया गया ऋण अपवाद)।",
        "प्रति परिवार केवल एक सदस्य पात्र; सरकारी कर्मचारी और उनके परिवार पात्र नहीं हैं।",
      ],
      mr: [
        "18 पारंपरिक कारागीर व्यवसायांपैकी एकात स्वतःच्या हाताने व अवजारांनी स्वयंरोजगार करणारे असावेत.",
        "नोंदणीच्या वेळी किमान वय 18 वर्षे पूर्ण असावे.",
        "मागील 5 वर्षांत PMEGP, PM SVANidhi किंवा MUDRA कर्ज घेतलेले नसावे (पूर्ण परतफेड केलेले अपवाद).",
        "एका कुटुंबातील फक्त एका सदस्यास लाभ; सरकारी कर्मचारी व त्यांचे कुटुंब पात्र नाही.",
      ],
    },
    exclusions: {
      en: [
        "Government employees and their immediate family members",
        "Applicants under 18 years of age",
        "Unpaid central/state credit-based self-employment loans within the last 5 years",
      ],
      hi: [
        "सरकारी कर्मचारी और उनके परिवार के सदस्य",
        "18 वर्ष से कम आयु के आवेदक",
        "पिछले 5 वर्षों में बकाया सरकारी स्व-रोजगार ऋण",
      ],
      mr: [
        "सरकारी कर्मचारी आणि त्यांचे कुटुंबीय",
        "18 वर्षांपेक्षा कमी वयाचे अर्जदार",
        "मागील 5 वर्षांतील थकीत सरकारी स्वयंरोजगार कर्ज",
      ],
    },
    requiredDocuments: [
      {
        id: "aadhaar",
        tier: "required",
        name: { en: "Aadhaar Card (mobile linked for biometric CSC auth)", hi: "आधार कार्ड", mr: "आधार कार्ड" },
        whyRequired: { en: "Mandatory Aadhaar biometric verification at CSC.", hi: "CSC पर बायोमेट्रिक सत्यापन के लिए।", mr: "CSC केंद्रावर बायोमेट्रिक पडताळणीसाठी." },
        whereToObtain: { en: "UIDAI / Aadhaar Kendra", hi: "आधार सेवा केंद्र", mr: "आधार सेवा केंद्र" },
      },
      {
        id: "ration-card",
        tier: "required",
        name: { en: "Ration Card (for family unit verification)", hi: "राशन कार्ड (परिवार पुष्टि हेतु)", mr: "रेशन कार्ड (कुटुंब पडताळणीसाठी)" },
        whyRequired: { en: "Verifies one-member-per-family rule.", hi: "प्रति परिवार एक लाभार्थी नियम की जांच के लिए।", mr: "एका कुटुंबात एकच लाभार्थी या नियमासाठी." },
        whereToObtain: { en: "Food & Civil Supplies Office", hi: "राशन कार्यालय", mr: "अन्न व नागरी पुरवठा कार्यालय" },
      },
      {
        id: "bank-details",
        tier: "required",
        name: { en: "Bank Account Details", hi: "बैंक खाता विवरण", mr: "बँक खाते तपशील" },
        whyRequired: { en: "Required for ₹500/day stipend and loan disbursement.", hi: "प्रशिक्षण स्टाइपेंड और ऋण वितरण के लिए।", mr: "प्रशिक्षण भत्ता आणि कर्ज वितरणासाठी." },
        whereToObtain: { en: "Your Bank Branch", hi: "आपकी बैंक शाखा", mr: "तुमची बँक शाखा" },
      },
    ],
    applicationProcess: {
      en: [
        "Visit your nearest Common Service Centre (CSC) with Aadhaar, Ration Card, and Bank details.",
        "Complete biometric verification and select your traditional trade on pmvishwakarma.gov.in.",
        "After 3-step verification (Gram Panchayat/ULB, District, State), attend 5–7 days Basic Skill Training.",
        "Receive PM Vishwakarma Certificate, ₹15,000 toolkit e-voucher, and apply for Tranche 1 loan (up to ₹1 lakh at 5% interest) if desired.",
      ],
      hi: [
        "आधार, राशन कार्ड और बैंक पासबुक लेकर नजदीकी CSC केंद्र जाएं।",
        "बायोमेट्रिक सत्यापन पूरा करें और pmvishwakarma.gov.in पर अपना पारंपरिक व्यवसाय चुनें।",
        "तीन-स्तरीय सत्यापन के बाद 5–7 दिन का बुनियादी कौशल प्रशिक्षण प्राप्त करें।",
        "प्रमाणपत्र, ₹15,000 टूलकिट ई-वाउचर और आवश्यकता होने पर 5% ब्याज पर ऋण (₹1 लाख तक प्रथम किस्त) प्राप्त करें।",
      ],
      mr: [
        "आधार, रेशन कार्ड आणि बँक खात्यासह जवळच्या CSC केंद्रावर जा.",
        "बायोमेट्रिक पडताळणी करून pmvishwakarma.gov.in वर तुमचा पारंपरिक व्यवसाय निवडा.",
        "3-स्तरीय पडताळणीनंतर 5–7 दिवसांचे मूलभूत कौशल्य प्रशिक्षण पूर्ण करा.",
        "प्रमाणपत्र, ₹15,000 टूलकिट व्हाउचर आणि हवे असल्यास 5% व्याजाने पहिले कर्ज (₹1 लाखापर्यंत) घ्या.",
      ],
    },
    officialApplicationUrl: "https://pmvishwakarma.gov.in/",
    sourceUrl: "https://pmvishwakarma.gov.in/",
    sourceTitle: "PM Vishwakarma Official Portal & PIB Guidelines",
    sourceExcerpt:
      "Artisans in 18 traditional trades aged 18+ receive recognition certificate, ₹500/day skill training stipend, up to ₹15,000 toolkit e-voucher, and collateral-free Enterprise Development Loans up to ₹3 lakh at 5% concessional interest.",
    pageOrSection: "Scheme Guidelines (MSME / PIB)",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["vishwakarma", "artisan", "carpenter", "tailor", "potter", "barber", "mason", "business", "loan", "toolkit", "कारीगर", "कारागीर"],
    questions: [
      {
        key: "is_artisan",
        prompt: {
          en: "Do you work with hands and tools in a traditional trade (carpenter, tailor, potter, barber, mason, etc.)?",
          hi: "क्या आप बढ़ई, दर्जी, कुम्हार, नाई, राजमिस्त्री जैसे पारंपरिक कारीगर व्यवसाय में काम करते हैं?",
          mr: "तुम्ही सुतार, शिंपी, कुंभार, नाभिक, गवंडी अशा पारंपरिक कारागीर व्यवसायात काम करता का?",
        },
        inputType: "boolean",
      },
      {
        key: "age",
        prompt: {
          en: "Are you at least 18 years old? Enter your age in years.",
          hi: "क्या आपकी आयु 18 वर्ष या अधिक है? अपनी आयु लिखें।",
          mr: "तुमचे वय किमान 18 वर्षे आहे का? वय नमूद करा.",
        },
        inputType: "number",
      },
      {
        key: "govt_employee",
        prompt: {
          en: "Is anyone in your family in government service?",
          hi: "क्या आपके परिवार में कोई सरकारी नौकरी में है?",
          mr: "तुमच्या कुटुंबात कोणी सरकारी नोकरीत आहे का?",
        },
        inputType: "boolean",
      },
    ],
  },
  {
    id: "pm-surya-ghar",
    name: {
      en: "PM Surya Ghar: Muft Bijli Yojana",
      hi: "पीएम सूर्य घर: मुफ्त बिजली योजना",
      mr: "पीएम सूर्य घर: मोफत वीज योजना",
    },
    department: {
      en: "Ministry of New & Renewable Energy (MNRE), Govt. of India",
      hi: "नवीन और नवीकरणीय ऊर्जा मंत्रालय (MNRE), भारत सरकार",
      mr: "नवीन आणि नवीकरणीय ऊर्जा मंत्रालय (MNRE), भारत सरकार",
    },
    level: "central",
    state: "All India",
    categories: ["housing", "financial_assistance"],
    benefitType: "subsidy",
    benefitAmount: {
      en: "Subsidy: ₹30,000 (1 kW), ₹60,000 (2 kW), ₹78,000 max (3 kW+)",
      hi: "सब्सिडी: ₹30,000 (1 kW), ₹60,000 (2 kW), अधिकतम ₹78,000 (3 kW+)",
      mr: "अनुदान: ₹30,000 (1 kW), ₹60,000 (2 kW), कमाल ₹78,000 (3 kW+)",
    },
    benefitSummary: {
      en: "Central government capital subsidy for installing residential rooftop solar panels (reduces electricity bills).",
      hi: "घर की छत पर सोलर पैनल लगाने पर सीधे बैंक खाते में सब्सिडी (बिजली बिल में बचत)।",
      mr: "घराच्या छतावर सौर पॅनेल बसवण्यासाठी थेट बँक खात्यात अनुदान (वीज बिलात बचत).",
    },
    availabilityStatus: {
      en: "Open · Apply on national portal",
      hi: "सक्रिय · राष्ट्रीय पोर्टल पर आवेदन",
      mr: "सुरू · राष्ट्रीय पोर्टलवर अर्ज",
    },
    shortDescription: {
      en: "Central financial subsidy up to ₹78,000 for Indian homeowners with a grid electricity connection to install rooftop solar.",
      hi: "घर की छत पर रूफटॉप सोलर लगाने के लिए ₹78,000 तक की सरकारी सब्सिडी।",
      mr: "छतावर सोलर पॅनेल बसवण्यासाठी घरमालकांना ₹78,000 पर्यंत केंद्रीय अनुदान.",
    },
    eligibilityRules: {
      en: [
        "Applicant must be an Indian citizen.",
        "Must own a house with a roof suitable for installing solar panels.",
        "Household must have a valid, grid-connected residential electricity connection.",
        "Must not have availed any other central/state rooftop solar subsidy on the same property.",
      ],
      hi: [
        "आवेदक भारतीय नागरिक होना चाहिए।",
        "स्वयं का मकान और सोलर पैनल लगाने योग्य छत होनी चाहिए।",
        "वैध आवासीय ग्रिड बिजली कनेक्शन होना आवश्यक है।",
        "उसी संपत्ति पर पहले किसी अन्य सोलर सब्सिडी का लाभ न लिया हो।",
      ],
      mr: [
        "अर्जदार भारतीय नागरिक असावा.",
        "सौर पॅनेल बसवण्यास योग्य छत असलेले स्वतःचे घर असावे.",
        "वैध घरगुती वीज कनेक्शन (मीटर) असणे आवश्यक आहे.",
        "त्याच मालमत्तेवर यापूर्वी इतर कोणतेही सोलर अनुदान घेतलेले नसावे.",
      ],
    },
    exclusions: {
      en: [
        "Commercial electricity connections or rented premises without owner rooftop authorization",
        "Properties that already received a rooftop solar subsidy",
      ],
      hi: [
        "व्यावसायिक बिजली कनेक्शन या बिना छत स्वामित्व वाले परिसर",
        "पहले से सोलर सब्सिडी प्राप्त कर चुके मकान",
      ],
      mr: [
        "व्यावसायिक वीज कनेक्शन किंवा घरमालकी नसलेल्या जागा",
        "यापूर्वीच सोलर अनुदान घेतलेली घरे",
      ],
    },
    requiredDocuments: [
      {
        id: "electricity-bill",
        tier: "required",
        name: { en: "Latest Electricity Bill (with Consumer Number)", hi: "नवीनतम बिजली बिल (कंज्यूमर नंबर सहित)", mr: "ताजे वीज बिल (ग्राहक क्रमांकासह)" },
        whyRequired: { en: "Verifies active residential DISCOM connection.", hi: "सक्रिय आवासीय बिजली कनेक्शन की पुष्टि के लिए।", mr: "सक्रिय घरगुती वीज कनेक्शन सिद्ध करण्यासाठी." },
        whereToObtain: { en: "Your Electricity Distribution Company (e.g. MSEDCL / Mahavitaran)", hi: "आपकी बिजली वितरण कंपनी", mr: "तुमची वीज वितरण कंपनी (उदा. महावितरण)" },
      },
      {
        id: "bank-details",
        tier: "required",
        name: { en: "Bank Account Passbook / Cancelled Cheque", hi: "बैंक पासबुक / कैंसल्ड चेक", mr: "बँक पासबुक / रद्द केलेला चेक" },
        whyRequired: { en: "Central subsidy (₹30,000–₹78,000) is credited via DBT after commissioning.", hi: "इंस्टॉलेशन के बाद सब्सिडी बैंक खाते में भेजी जाती है।", mr: "सिस्टिम कार्यान्वित झाल्यानंतर अनुदान बँक खात्यात जमा होते." },
        whereToObtain: { en: "Your Bank Branch", hi: "आपकी बैंक शाखा", mr: "तुमची बँक शाखा" },
      },
      {
        id: "identity",
        tier: "required",
        name: { en: "Aadhaar Card & Proof of House Ownership", hi: "आधार कार्ड और मकान स्वामित्व प्रमाण", mr: "आधार कार्ड व घरमालकीचा पुरावा" },
        whyRequired: { en: "Identity and rooftop ownership check.", hi: "पहचान और छत के स्वामित्व की पुष्टि के लिए।", mr: "ओळख व मालमत्तेच्या मालकीसाठी." },
        whereToObtain: { en: "UIDAI & Municipal/Gram Panchayat Property Tax Receipt", hi: "नगर निगम / ग्राम पंचायत संपत्ति रसीद", mr: "महापालिका / ग्रामपंचायत घरपट्टी पावती" },
      },
    ],
    applicationProcess: {
      en: [
        "Register on pmsuryaghar.gov.in using your State, DISCOM, electricity consumer number, and mobile number.",
        "Submit rooftop solar application and wait for DISCOM technical feasibility approval.",
        "Install the system through a portal-registered vendor, submit plant details, and complete net-meter inspection.",
        "Submit bank details on the portal after commissioning certificate generation to receive DBT subsidy.",
      ],
      hi: [
        "pmsuryaghar.gov.in पर राज्य, बिजली कंपनी, कंज्यूमर नंबर और मोबाइल से रजिस्टर करें।",
        "रूफटॉप सोलर के लिए आवेदन करें और DISCOM से फिजिबिलिटी अप्रूवल की प्रतीक्षा करें।",
        "पंजीकृत वेंडर से सोलर लगवाएं और नेट-मीटर निरीक्षण पूरा कराएं।",
        "कमीशनिंग सर्टिफिकेट के बाद पोर्टल पर बैंक विवरण दें और सब्सिडी पाएं।",
      ],
      mr: [
        "pmsuryaghar.gov.in वर राज्य, वीज कंपनी, ग्राहक क्रमांक आणि मोबाईल क्रमांकासह नोंदणी करा.",
        "अर्ज सादर करून महावितरण/DISCOM कडून तांत्रिक मंजुरीची प्रतीक्षा करा.",
        "पोर्टलवरील नोंदणीकृत विक्रेत्यामार्फत सोलर बसवा व नेट-मीटर तपासणी पूर्ण करा.",
        "कमिशनिंग प्रमाणपत्रानंतर पोर्टलवर बँक तपशील देऊन अनुदान मिळवा.",
      ],
    },
    officialApplicationUrl: "https://pmsuryaghar.gov.in/",
    sourceUrl: "https://pmsuryaghar.gov.in/",
    sourceTitle: "PM Surya Ghar: Muft Bijli Yojana Official Portal (MNRE)",
    sourceExcerpt:
      "Central subsidy of ₹30,000 for 1 kW, ₹60,000 for 2 kW, and ₹78,000 for 3 kW and above rooftop solar systems for Indian households with a valid residential electricity connection.",
    pageOrSection: "MNRE Official Portal Subsidy Structure",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["solar", "electricity", "bill", "surya ghar", "rooftop", "subsidy", "bijli", "वीज", "सोलर"],
    questions: [
      {
        key: "owns_house_with_roof",
        prompt: {
          en: "Do you own a house with a roof suitable for solar panels?",
          hi: "क्या आपके पास सोलर पैनल लगाने योग्य छत वाला अपना मकान है?",
          mr: "तुमच्याकडे सोलर पॅनेल बसवण्यास योग्य छत असलेले स्वतःचे घर आहे का?",
        },
        inputType: "boolean",
      },
      {
        key: "has_electricity_connection",
        prompt: {
          en: "Do you have an active residential grid electricity connection?",
          hi: "क्या आपके घर में वैध आवासीय बिजली कनेक्शन है?",
          mr: "तुमच्या घरात वैध घरगुती वीज कनेक्शन आहे का?",
        },
        inputType: "boolean",
      },
    ],
  },
  {
    id: "atal-pension-yojana",
    name: {
      en: "Atal Pension Yojana (APY)",
      hi: "अटल पेंशन योजना (APY)",
      mr: "अटल पेन्शन योजना (APY)",
    },
    department: {
      en: "Pension Fund Regulatory and Development Authority (PFRDA), Ministry of Finance",
      hi: "पेंशन निधि विनियामक और विकास प्राधिकरण (PFRDA), वित्त मंत्रालय",
      mr: "पेन्शन फंड नियामक व विकास प्राधिकरण (PFRDA), वित्त मंत्रालय",
    },
    level: "central",
    state: "All India",
    categories: ["senior_citizens", "social_security"],
    benefitType: "pension",
    benefitAmount: {
      en: "Guaranteed ₹1,000 to ₹5,000/month pension from age 60 (contributory)",
      hi: "60 वर्ष की आयु से ₹1,000 से ₹5,000 प्रतिमाह गारंटीड पेंशन (अंशदान आधारित)",
      mr: " वयाच्या 60 व्या वर्षापासून दरमहा ₹1,000 ते ₹5,000 खात्रीशीर निवृत्तीवेतन (योगदान आधारित)",
    },
    benefitSummary: {
      en: "Contributory pension scheme for unorganized-sector citizens aged 18–40 who are not income-tax payers.",
      hi: "18–40 वर्ष के गैर-आयकरदाता नागरिकों के लिए वृद्धावस्था पेंशन योजना (मासिक योगदान पर आधारित)।",
      mr: "18–40 वयोगटातील आयकर न भरणाऱ्या नागरिकांसाठी निवृत्तीवेतन योजना.",
    },
    availabilityStatus: {
      en: "Open · Join via your Bank / Post Office",
      hi: "सक्रिय · बैंक या डाकघर से जुड़ें",
      mr: "सुरू · बँक किंवा पोस्ट ऑफिसद्वारे नोंदणी",
    },
    shortDescription: {
      en: "Guaranteed lifelong monthly pension of ₹1,000–₹5,000 after age 60, with spouse pension and corpus return to nominee.",
      hi: "60 वर्ष के बाद ₹1,000 से ₹5,000 प्रतिमाह आजीवन पेंशन, जीवनसाथी को पेंशन और नॉमिनी को राशि वापसी।",
      mr: "वयाच्या 60 नंतर ₹1,000–₹5,000 मासिक पेन्शन, जोडीदारास पेन्शन आणि नॉमिनीला मूळ निधी परतावा.",
    },
    eligibilityRules: {
      en: [
        "Indian citizen aged between 18 and 40 years at the time of joining.",
        "Must have a savings bank account or post office savings account linked with Aadhaar and mobile.",
        "Effective Oct 1, 2022: any citizen who is or has been an income-tax payer is NOT eligible to join.",
      ],
      hi: [
        "जुड़ने के समय भारतीय नागरिक की आयु 18 से 40 वर्ष के बीच होनी चाहिए।",
        "आधार और मोबाइल से जुड़ा बचत बैंक या डाकघर खाता होना चाहिए।",
        "1 अक्टूबर 2022 से कोई भी आयकर दाता इस योजना में शामिल होने के लिए पात्र नहीं है।",
      ],
      mr: [
        "सहभागी होताना भारतीय नागरिकाचे वय 18 ते 40 वर्षे दरम्यान असावे.",
        "आधार आणि मोबाईलशी संलग्न बचत बँक खाते किंवा पोस्ट ऑफिस खाते असावे.",
        "1 ऑक्टोबर 2022 पासून कोणताही आयकर भरणारा किंवा भरलेला नागरिक या योजनेस पात्र नाही.",
      ],
    },
    exclusions: {
      en: [
        "Citizens below 18 or above 40 years cannot newly enroll",
        "Current or former income-tax payers (effective 1 October 2022)",
      ],
      hi: [
        "18 वर्ष से कम या 40 वर्ष से अधिक आयु के व्यक्ति नया नामांकन नहीं कर सकते",
        "वर्तमान या पूर्व आयकर दाता",
      ],
      mr: [
        "18 वर्षांखालील किंवा 40 वर्षांवरील व्यक्ती नवीन नोंदणी करू शकत नाहीत",
        "सध्याचे किंवा माजी आयकर भरणारे नागरिक",
      ],
    },
    requiredDocuments: [
      {
        id: "savings-account",
        tier: "required",
        name: { en: "Savings Bank / Post Office Account", hi: "बचत बैंक / डाकघर खाता", mr: "बचत बँक / पोस्ट ऑफिस खाते" },
        whyRequired: { en: "Monthly/quarterly contributions are auto-debited and pension is credited here.", hi: "नियमित योगदान कटने और पेंशन प्राप्त करने के लिए।", mr: "मासिक हप्ता कपात आणि पेन्शन जमा होण्यासाठी." },
        whereToObtain: { en: "Your Bank Branch or Post Office", hi: "बैंक शाखा या डाकघर", mr: "तुमची बँक शाखा किंवा पोस्ट ऑफिस" },
      },
      {
        id: "aadhaar",
        tier: "required",
        name: { en: "Aadhaar Card & Active Mobile Number", hi: "आधार कार्ड और सक्रिय मोबाइल नंबर", mr: "आधार कार्ड व सक्रिय मोबाईल क्रमांक" },
        whyRequired: { en: "KYC, age verification (18–40), and SMS alerts.", hi: "KYC और आयु (18–40) सत्यापन के लिए।", mr: "KYC आणि वय (18–40) पडताळणीसाठी." },
        whereToObtain: { en: "UIDAI", hi: "UIDAI", mr: "UIDAI" },
      },
    ],
    applicationProcess: {
      en: [
        "Visit the bank branch or post office where you hold a savings account (or use net banking APY option).",
        "Fill out the APY registration form, choose pension slab (₹1,000 / ₹2,000 / ₹3,000 / ₹4,000 / ₹5,000) and nominee.",
        "Confirm non-taxpayer declaration and maintain sufficient balance for auto-debit contributions until age 60.",
      ],
      hi: [
        "जिस बैंक या डाकघर में आपका बचत खाता है वहाँ जाएं (या नेट बैंकिंग से APY चुनें)।",
        "APY फॉर्म भरें, ₹1,000 से ₹5,000 तक का पेंशन स्लैब और नॉमिनी चुनें।",
        "गैर-आयकरदाता घोषणा दें और 60 वर्ष की आयु तक ऑटो-डेबिट के लिए खाते में बैलेंस रखें।",
      ],
      mr: [
        "ज्या बँक किंवा पोस्ट ऑफिसमध्ये तुमचे बचत खाते आहे तेथे जा (किंवा नेट बँकिंग वापरा).",
        "APY नोंदणी फॉर्म भरा, ₹1,000 ते ₹5,000 पेन्शन स्लॅब आणि नॉमिनी निवडा.",
        "आयकरदाता नसल्याचे घोषणापत्र देऊन वयाच्या 60 पर्यंत हप्त्यासाठी खात्यात शिल्लक ठेवा.",
      ],
    },
    officialApplicationUrl: "https://www.npscra.proteantech.in/",
    sourceUrl: "https://www.myscheme.gov.in/",
    sourceTitle: "PFRDA / Protean CRA & myScheme APY Official Guidelines",
    sourceExcerpt:
      "Indian citizens aged 18–40 with a savings account who are not income-tax payers can subscribe for guaranteed pension of ₹1,000 to ₹5,000/month from age 60.",
    pageOrSection: "PFRDA APY Subscriber Guidelines",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["pension", "atal", "apy", "retirement", "60", "senior", "पेंशन", "पेन्शन"],
    questions: [
      {
        key: "age",
        prompt: {
          en: "What is your current age (in years)? (APY enrollment is for ages 18–40)",
          hi: "आपकी वर्तमान आयु कितनी है? (नामांकन 18–40 वर्ष के लिए है)",
          mr: "तुमचे सध्याचे वय किती आहे? (नोंदणी 18–40 वयोगटासाठी आहे)",
        },
        inputType: "number",
      },
      {
        key: "tax_payer",
        prompt: {
          en: "Are you or have you ever been an income-tax payer?",
          hi: "क्या आप वर्तमान में या पहले कभी आयकर दाता रहे हैं?",
          mr: "तुम्ही सध्या किंवा यापूर्वी कधी आयकर भरला आहे का?",
        },
        inputType: "boolean",
      },
    ],
  },
  {
    id: "mahadbt-post-matric",
    name: {
      en: "MahaDBT Post-Matric Scholarship (Maharashtra)",
      hi: "महाडीबीटी पोस्ट-मैट्रिक छात्रवृत्ति (महाराष्ट्र)",
      mr: "महाडीबीटी पोस्ट-मॅट्रिक शिष्यवृत्ती (महाराष्ट्र)",
    },
    department: {
      en: "Social Justice / Tribal / OBC Welfare & Higher Education Depts., Govt. of Maharashtra",
      hi: "सामाजिक न्याय / आदिवासी / ओबीसी कल्याण एवं उच्च शिक्षा विभाग, महाराष्ट्र",
      mr: "सामाजिक न्याय / आदिवासी / ओबीसी कल्याण व उच्च शिक्षण विभाग, महाराष्ट्र शासन",
    },
    level: "state",
    state: "Maharashtra",
    categories: ["education", "financial_assistance"],
    benefitType: "scholarship",
    benefitAmount: {
      en: "Tuition/exam fee reimbursement + maintenance allowance (varies by course & category)",
      hi: "ट्यूशन/परीक्षा शुल्क प्रतिपूर्ति + निर्वाह भत्ता (पाठ्यक्रम व श्रेणी के अनुसार)",
      mr: "शिक्षण/परीक्षा शुल्क प्रतिपूर्ती + निर्वाह भत्ता (अभ्यासक्रम व प्रवर्गानुसार)",
    },
    benefitSummary: {
      en: "Financial support for Class 10+ students domiciled in Maharashtra pursuing recognized higher, diploma, or degree education.",
      hi: "कक्षा 10 के बाद मान्यता प्राप्त कॉलेज/डिप्लोमा/डिग्री में पढ़ने वाले महाराष्ट्र के पात्र छात्रों को छात्रवृत्ति।",
      mr: "इयत्ता 10 वी नंतर महाविद्यालयीन, पदविका किंवा पदवी शिक्षण घेणाऱ्या महाराष्ट्रातील पात्र विद्यार्थ्यांना शिष्यवृत्ती.",
    },
    availabilityStatus: {
      en: "Maharashtra State · Academic cycle applications on MahaDBT",
      hi: "महाराष्ट्र राज्य · MahaDBT पोर्टल पर शैक्षणिक सत्र आवेदन",
      mr: "महाराष्ट्र राज्य · MahaDBT पोर्टलवर शैक्षणिक सत्रासाठी अर्ज",
    },
    shortDescription: {
      en: "Post-matric scholarships and freeships covering tuition fees and maintenance allowance for eligible Maharashtra students.",
      hi: "महाराष्ट्र के पात्र छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति जो कॉलेज शुल्क और भत्ता कवर करती है।",
      mr: "महाराष्ट्रातील पात्र विद्यार्थ्यांसाठी शिक्षण शुल्क व निर्वाह भत्ता देणारी पोस्ट-मॅट्रिक शिष्यवृत्ती.",
    },
    eligibilityRules: {
      en: [
        "Student must have passed Class 10 (SSC) and be enrolled in a recognized post-matric course.",
        "Must be a domicile of Maharashtra.",
        "Family annual income limits apply by category (e.g., up to ₹2.5 lakh for SC/ST; category-specific GR limits for OBC/VJNT/SBC/EBC).",
      ],
      hi: [
        "छात्र ने 10वीं (SSC) उत्तीर्ण की हो और मान्यता प्राप्त पोस्ट-मैट्रिक पाठ्यक्रम में प्रवेश लिया हो।",
        "महाराष्ट्र का अधिवास (Domicile) होना आवश्यक है।",
        "श्रेणी के अनुसार पारिवारिक वार्षिक आय सीमा लागू होती है (जैसे SC/ST के लिए ₹2.5 लाख तक)।",
      ],
      mr: [
        "विद्यार्थी 10 वी (SSC) उत्तीर्ण असावा आणि मान्यताप्राप्त पोस्ट-मॅट्रिक अभ्यासक्रमास प्रवेश घेतलेला असावा.",
        "महाराष्ट्राचे अधिवास प्रमाणपत्र (Domicile) आवश्यक आहे.",
        "प्रवर्गानुसार कौटुंबिक वार्षिक उत्पन्न मर्यादा लागू आहे (उदा. SC/ST साठी ₹2.5 लाखपर्यंत).",
      ],
    },
    exclusions: {
      en: [
        "Students not domiciled in Maharashtra (except specified GoI rules)",
        "Multiple failures in the same course or non-recognized institutions",
      ],
      hi: [
        "महाराष्ट्र से बाहर के अधिवासी छात्र",
        "गैर-मान्यता प्राप्त संस्थान या लगातार अनुत्तीर्ण होना",
      ],
      mr: [
        "महाराष्ट्राबाहेरील अधिवास असलेले विद्यार्थी",
        "अमान्यताप्राप्त संस्था किंवा सततची अनुत्तीर्णता",
      ],
    },
    requiredDocuments: [
      {
        id: "income-cert",
        tier: "required",
        name: { en: "Tehsildar Income Certificate", hi: "तहसीलदार आय प्रमाणपत्र", mr: "तहसीलदारांचा उत्पन्नाचा दाखला" },
        whyRequired: { en: "Verifies family annual income limit for the academic year.", hi: "शैक्षणिक वर्ष के लिए आय सीमा की पुष्टि करता है।", mr: "कुटुंबाच्या वार्षिक उत्पन्न मर्यादेची पडताळणी करते." },
        whereToObtain: { en: "Tehsil Office / Aaple Sarkar Kendra", hi: "तहसील कार्यालय / आपले सरकार", mr: "तहसील कार्यालय / आपले सरकार केंद्र" },
      },
      {
        id: "domicile-caste",
        tier: "conditional",
        name: { en: "Domicile & Caste Certificate (if category scheme)", hi: "अधिवास एवं जाति प्रमाणपत्र", mr: "अधिवास व जात प्रमाणपत्र (प्रवर्गानुसार)" },
        whyRequired: { en: "Confirms Maharashtra residency and social category.", hi: "निवास व श्रेणी की पुष्टि के लिए।", mr: "रहिवास आणि सामाजिक प्रवर्ग सिद्ध करण्यासाठी." },
        whereToObtain: { en: "Sub-Divisional Officer / Tehsil", hi: "तहसील / उप-विभागीय अधिकारी", mr: "उपविभागीय अधिकारी / तहसील" },
      },
      {
        id: "marksheet-bonafide",
        tier: "required",
        name: { en: "Previous Marksheet, Fee Receipt & Bonafide Certificate", hi: "पिछली मार्कशीट, फीस रसीद और बोनाफाइड प्रमाणपत्र", mr: "मागील गुणपत्रिका, शुल्क पावती आणि बोनाफाईड प्रमाणपत्र" },
        whyRequired: { en: "Proves current admission and previous exam pass status.", hi: "वर्तमान प्रवेश और पिछली परीक्षा उत्तीर्ण होने का प्रमाण।", mr: "चालू वर्षाचा प्रवेश आणि मागील परीक्षा उत्तीर्ण झाल्याचा पुरावा." },
        whereToObtain: { en: "Your College / Institute", hi: "आपका कॉलेज / संस्थान", mr: "तुमचे महाविद्यालय / संस्था" },
      },
      {
        id: "aadhaar-bank",
        tier: "required",
        name: { en: "Aadhaar Card & Aadhaar-Seeded Bank Account", hi: "आधार कार्ड और आधार-सीडेड बैंक खाता", mr: "आधार कार्ड आणि आधार-संलग्न बँक खाते" },
        whyRequired: { en: "DBT disbursement to student's bank account.", hi: "छात्र के खाते में DBT छात्रवृत्ति भेजने हेतु।", mr: "विद्यार्थ्याच्या खात्यात थेट शिष्यवृत्ती जमा करण्यासाठी." },
        whereToObtain: { en: "Bank Branch", hi: "बैंक शाखा", mr: "बँक शाखा" },
      },
    ],
    applicationProcess: {
      en: [
        "Visit mahadbt.maharashtra.gov.in and complete New Applicant Registration using Aadhaar.",
        "Fill Applicant Profile (Personal, Address, Academic, Hostel details) and upload documents.",
        "Use 'My Scheme' to check eligible Post-Matric schemes and submit before the academic deadline.",
        "Track verification by your college and department on the MahaDBT dashboard.",
      ],
      hi: [
        "mahadbt.maharashtra.gov.in पर आधार के साथ नया आवेदक पंजीकरण करें।",
        "प्रोफ़ाइल (व्यक्तिगत, पता, शैक्षणिक विवरण) भरें और दस्तावेज़ अपलोड करें।",
        "'My Scheme' से पात्र छात्रवृत्ति चुनें और अंतिम तिथि से पहले जमा करें।",
        "कॉलेज और विभाग द्वारा सत्यापन की स्थिति डैशबोर्ड पर देखें।",
      ],
      mr: [
        "mahadbt.maharashtra.gov.in वर आधार क्रमांकासह नवीन विद्यार्थी नोंदणी करा.",
        "प्रोफाइल (वैयक्तिक, पत्ता, शैक्षणिक माहिती) भरा आणि कागदपत्रे अपलोड करा.",
        "'My Scheme' मधून पात्र शिष्यवृत्ती योजना निवडून अंतिम तारखेपूर्वी अर्ज सादर करा.",
        "महाविद्यालय व विभागाची पडताळणी स्थिती डॅशबोर्डवर तपासा.",
      ],
    },
    officialApplicationUrl: "https://mahadbt.maharashtra.gov.in/",
    sourceUrl: "https://mahadbt.maharashtra.gov.in/",
    sourceTitle: "MahaDBT Official Portal — Govt. of Maharashtra",
    sourceExcerpt:
      "Post-Matric scholarships on MahaDBT support Maharashtra-domiciled students who have passed SSC and meet departmental category and family income criteria.",
    pageOrSection: "MahaDBT Scheme Rules",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["scholarship", "education", "student", "college", "mahadbt", "post matric", "शिष्यवृत्ती", "छात्रवृत्ति"],
    questions: [
      {
        key: "state",
        prompt: {
          en: "Are you a domicile of Maharashtra?",
          hi: "क्या आप महाराष्ट्र के अधिवासी (Domicile) हैं?",
          mr: "तुम्ही महाराष्ट्राचे अधिवासी (Domicile) आहात का?",
        },
        inputType: "select",
        options: [
          { value: "Maharashtra", label: { en: "Yes, Maharashtra", hi: "हाँ, महाराष्ट्र", mr: "होय, महाराष्ट्र" } },
          { value: "Other", label: { en: "No", hi: "नहीं", mr: "नाही" } },
        ],
      },
      {
        key: "is_student",
        prompt: {
          en: "Have you passed Class 10 and enrolled in a recognized post-matric college/diploma/degree course?",
          hi: "क्या आपने 10वीं पास कर ली है और किसी मान्यता प्राप्त कॉलेज/डिप्लोमा/डिग्री में प्रवेश लिया है?",
          mr: "तुम्ही 10 वी उत्तीर्ण होऊन मान्यताप्राप्त महाविद्यालय/पदविका/पदवी अभ्यासक्रमास प्रवेश घेतला आहे का?",
        },
        inputType: "boolean",
      },
      {
        key: "income_inr",
        prompt: {
          en: "What is your annual family income (in ₹)?",
          hi: "आपके परिवार की वार्षिक आय (₹ में) कितनी है?",
          mr: "तुमच्या कुटुंबाचे वार्षिक उत्पन्न (₹ मध्ये) किती आहे?",
        },
        inputType: "number",
      },
    ],
  },
  {
    id: "pm-mudra",
    name: {
      en: "Pradhan Mantri Mudra Yojana (PMMY)",
      hi: "प्रधानमंत्री मुद्रा योजना (PMMY)",
      mr: "प्रधानमंत्री मुद्रा योजना (PMMY)",
    },
    department: {
      en: "Department of Financial Services, Ministry of Finance, Govt. of India",
      hi: "वित्तीय सेवा विभाग, वित्त मंत्रालय, भारत सरकार",
      mr: "वित्तीय सेवा विभाग, वित्त मंत्रालय, भारत सरकार",
    },
    level: "central",
    state: "All India",
    categories: ["small_businesses", "employment"],
    benefitType: "loan",
    benefitAmount: {
      en: "Collateral-free business loan: Shishu (≤ ₹50k), Kishor (≤ ₹5L), Tarun (≤ ₹10L), Tarun Plus (≤ ₹20L)",
      hi: "बिना गारंटी व्यवसाय ऋण: शिशु (≤ ₹50,000), किशोर (≤ ₹5 लाख), तरुण (≤ ₹10 लाख), तरुण प्लस (≤ ₹20 लाख)",
      mr: "तारणमुक्त व्यवसाय कर्ज: शिशू (≤ ₹50,000), किशोर (≤ ₹5 लाख), तरुण (≤ ₹10 लाख), तरुण प्लस (≤ ₹20 लाख)",
    },
    benefitSummary: {
      en: "Bank/MFI credit (repayable business loan with interest, NOT a free grant) for micro and small non-farm enterprises.",
      hi: "छोटे गैर-कृषि व्यवसायों के लिए बैंक ऋण (ब्याज सहित चुकाने योग्य लोन, मुफ्त नकद नहीं)।",
      mr: "लहान गैर-शेती व्यवसायांसाठी बँक कर्ज (व्याजासह परतफेड करायचे कर्ज, मोफत अनुदान नाही).",
    },
    availabilityStatus: {
      en: "Open · Apply via JanSamarth or Bank branch",
      hi: "सक्रिय · जनसमर्थ पोर्टल या बैंक शाखा से आवेदन",
      mr: "सुरू · जनसमर्थ पोर्टल किंवा बँक शाखेतून अर्ज",
    },
    shortDescription: {
      en: "Institutional micro-enterprise loans up to ₹20 lakh for shopkeepers, vendors, small manufacturers, and service units.",
      hi: "दुकानदारों, छोटे निर्माताओं और सेवा इकाइयों के लिए ₹20 लाख तक का व्यवसाय ऋण।",
      mr: "दुकानदार, छोटे उत्पादक आणि सेवा उद्योगांसाठी ₹20 लाखपर्यंत संस्थात्मक व्यवसाय कर्ज.",
    },
    eligibilityRules: {
      en: [
        "Any Indian citizen with a viable non-farm income-generating micro/small business plan (manufacturing, trading, services, or allied agri activities).",
        "Tarun Plus (₹10L–₹20L) is only for borrowers who previously availed and successfully repaid a Tarun loan.",
        "Clean credit history and no willful loan default with banks/NBFCs.",
      ],
      hi: [
        "गैर-कृषि आय सृजन वाले व्यवसाय (दुकान, निर्माण, सेवा आदि) की योजना रखने वाला भारतीय नागरिक।",
        "तरुण प्लस (₹10–20 लाख) केवल उन उद्यमियों के लिए है जिन्होंने पिछला तरुण ऋण सफलतापूर्वक चुकाया है।",
        "बैंकों में डिफॉल्टर न होना आवश्यक है।",
      ],
      mr: [
        "व्यवसाय योजना (उत्पादन, व्यापार, सेवा किंवा शेतीपूरक व्यवसाय) असलेला कोणताही भारतीय नागरिक.",
        "तरुण प्लस (₹10–20 लाख) केवळ मागील तरुण कर्ज यशस्वीरित्या परतफेड केलेल्यांसाठी आहे.",
        "बँकेकडे कोणतीही थकबाकी (डिफॉल्ट) नसावी.",
      ],
    },
    exclusions: {
      en: [
        "This is a repayable bank loan, NOT a free grant or subsidy.",
        "Large corporate enterprises or willful defaulters.",
      ],
      hi: [
        "यह चुकाने योग्य बैंक ऋण है, मुफ्त अनुदान या नकद सहायता नहीं।",
        "बड़े कॉर्पोरेट या ऋण डिफॉल्टर।",
      ],
      mr: [
        "हे परतफेड करायचे बँक कर्ज आहे, मोफत अनुदान नाही.",
        "मोठे कॉर्पोरेट उद्योग किंवा कर्ज थकबाकीदार.",
      ],
    },
    requiredDocuments: [
      {
        id: "kyc",
        tier: "required",
        name: { en: "Aadhaar Card, PAN Card & Address Proof", hi: "आधार कार्ड, पैन कार्ड और पता प्रमाण", mr: "आधार कार्ड, पॅन कार्ड व पत्ता पुरावा" },
        whyRequired: { en: "Bank KYC and credit appraisal.", hi: "बैंक KYC और ऋण मूल्यांकन के लिए।", mr: "बँक KYC आणि कर्ज तपासणीसाठी." },
        whereToObtain: { en: "UIDAI / Income Tax PAN", hi: "UIDAI / आयकर विभाग", mr: "UIDAI / प्राप्तिकर विभाग" },
      },
      {
        id: "business-plan",
        tier: "required",
        name: { en: "Business Plan / Equipment Quotation & Udyam Registration (if available)", hi: "व्यवसाय योजना / कोटेशन और उद्यम पंजीकरण", mr: "व्यवसाय प्रकल्प अहवाल / कोटेशन व उद्यम नोंदणी" },
        whyRequired: { en: "Shows loan purpose and estimated cost.", hi: "ऋण के उद्देश्य और लागत का विवरण देता है।", mr: "कर्जाचा उद्देश आणि अंदाजे खर्च दर्शवतो." },
        whereToObtain: { en: "udyamregistration.gov.in & Supplier Quotation", hi: "udyamregistration.gov.in व विक्रेता कोटेशन", mr: "udyamregistration.gov.in व पुरवठादार कोटेशन" },
      },
    ],
    applicationProcess: {
      en: [
        "Prepare your business cost estimate and KYC documents.",
        "Apply online via jansamarth.in or visit a Public/Private Sector Bank, RRB, or MFI branch.",
        "Select category (Shishu / Kishor / Tarun / Tarun Plus) based on funding need and repayment track record.",
        "Complete bank appraisal and sign loan agreement (no collateral required).",
      ],
      hi: [
        "अपने व्यवसाय की लागत का अनुमान और KYC दस्तावेज़ तैयार रखें।",
        "jansamarth.in पर ऑनलाइन आवेदन करें या नजदीकी बैंक शाखा जाएं।",
        "आवश्यकता के अनुसार शिशु / किशोर / तरुण / तरुण प्लस श्रेणी चुनें।",
        "बैंक मूल्यांकन के बाद बिना गारंटी ऋण स्वीकृत प्राप्त करें।",
      ],
      mr: [
        "व्यवसायाच्या खर्चाचे अंदाजपत्रक आणि KYC कागदपत्रे तयार ठेवा.",
        "jansamarth.in वर ऑनलाइन अर्ज करा किंवा जवळच्या बँक शाखेत जा.",
        "गरजेनुसार शिशू / किशोर / तरुण / तरुण प्लस श्रेणी निवडा.",
        "बँक पडताळणीनंतर तारणमुक्त कर्ज करार पूर्ण करा.",
      ],
    },
    officialApplicationUrl: "https://www.jansamarth.in/",
    sourceUrl: "https://www.jansamarth.in/",
    sourceTitle: "JanSamarth / PMMY Official Lending Portal",
    sourceExcerpt:
      "PMMY provides collateral-free institutional credit up to ₹20 lakh across Shishu (up to ₹50,000), Kishor (₹50,001–₹5 lakh), Tarun (₹5–₹10 lakh), and Tarun Plus (₹10–₹20 lakh for repaid Tarun borrowers).",
    pageOrSection: "PMMY Official Lending Categories",
    lastVerifiedDate: "2026-03-15",
    verificationStatus: "verified",
    searchKeywords: ["business", "loan", "mudra", "pmmy", "shop", "startup", "micro", "उद्योग", "व्यवसाय", "कर्ज"],
    questions: [
      {
        key: "age",
        prompt: {
          en: "Are you at least 18 years old? Enter your age.",
          hi: "क्या आपकी आयु 18 वर्ष या अधिक है? आयु लिखें।",
          mr: "तुमचे वय किमान 18 वर्षे आहे का? वय लिहा.",
        },
        inputType: "number",
      },
      {
        key: "has_business_plan",
        prompt: {
          en: "Do you have an existing or planned non-farm small business (shop, service, manufacturing)?",
          hi: "क्या आपके पास कोई छोटा व्यवसाय (दुकान, सेवा, निर्माण) है या शुरू करने की योजना है?",
          mr: "तुमचा छोटा व्यवसाय (दुकान, सेवा, उत्पादन) आहे का किंवा सुरू करण्याची योजना आहे का?",
        },
        inputType: "boolean",
      },
    ],
  },
];

function boolVal(v: unknown): boolean | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  const s = String(v).trim().toLowerCase();
  if (["yes", "true", "1", "haan", "ha", "ho"].includes(s)) return true;
  if (["no", "false", "0", "nahi", "nahin"].includes(s)) return false;
  return null;
}

function numVal(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const cleaned = Number(String(v).replace(/,/g, "").trim());
  return Number.isNaN(cleaned) ? null : cleaned;
}

export function evaluateSchemeEligibility(
  schemeId: string,
  answers: Record<string, unknown>
): EligibilityEvaluationResult | null {
  const scheme = VERIFIED_SCHEMES.find((s) => s.id === schemeId);
  if (!scheme) return null;

  const conditions: EligibilityConditionResult[] = [];
  let hasFailed = false;
  let hasUnknown = false;

  const pushCond = (
    key: string,
    status: "passed" | "failed" | "unknown",
    en: string,
    hi: string,
    mr: string
  ) => {
    if (status === "failed") hasFailed = true;
    if (status === "unknown") hasUnknown = true;
    conditions.push({ key, status, explanation: { en, hi, mr } });
  };

  if (schemeId === "pm-kisan" || schemeId === "namo-shetkari") {
    if (schemeId === "namo-shetkari") {
      const state = String(answers.state ?? "").trim().toLowerCase();
      if (!state) {
        pushCond(
          "state",
          "unknown",
          "We still need to confirm whether you reside in Maharashtra.",
          "यह पुष्टि करनी बाकी है कि आप महाराष्ट्र के निवासी हैं या नहीं।",
          "तुम्ही महाराष्ट्राचे रहिवासी आहात का हे तपासणे बाकी आहे."
        );
      } else if (state.includes("maharashtra") || state === "mh") {
        pushCond(
          "state",
          "passed",
          "You meet the Maharashtra residency requirement.",
          "आप महाराष्ट्र निवास की शर्त पूरी करते हैं।",
          "तुम्ही महाराष्ट्र रहिवासाची अट पूर्ण करता."
        );
      } else {
        pushCond(
          "state",
          "failed",
          "Namo Shetkari is only for farmers residing in Maharashtra.",
          "नमो शेतकरी योजना केवल महाराष्ट्र के किसानों के लिए है।",
          "नमो शेतकरी योजना केवळ महाराष्ट्रातील शेतकऱ्यांसाठी आहे."
        );
      }
    }

    const ownsLand = boolVal(answers.owns_land);
    if (ownsLand === true) {
      pushCond(
        "owns_land",
        "passed",
        "You confirmed cultivable land ownership in official records.",
        "आपने सरकारी रिकॉर्ड में खेती योग्य भूमि होने की पुष्टि की है।",
        "तुम्ही सरकारी नोंदीत शेतीयोग्य जमीन असल्याचे सांगितले आहे."
      );
    } else if (ownsLand === false) {
      pushCond(
        "owns_land",
        "failed",
        "Cultivable land ownership in the family's name is required.",
        "परिवार के नाम खेती योग्य जमीन होना अनिवार्य है।",
        "कुटुंबाच्या नावे शेतीयोग्य जमीन असणे आवश्यक आहे."
      );
    } else {
      pushCond(
        "owns_land",
        "unknown",
        "We still need to confirm your cultivable land ownership status.",
        "आपकी खेती योग्य भूमि की स्थिति की पुष्टि करनी बाकी है।",
        "तुमच्या शेतीयोग्य जमिनीची स्थिती तपासणे बाकी आहे."
      );
    }

    if (schemeId === "pm-kisan") {
      const taxPayer = boolVal(answers.tax_payer);
      if (taxPayer === false) {
        pushCond(
          "tax_payer",
          "passed",
          "Not paying income tax satisfies the exclusion check.",
          "आयकर न भरने की शर्त पूरी होती है।",
          "आयकर न भरण्याची अट पूर्ण होते."
        );
      } else if (taxPayer === true) {
        pushCond(
          "tax_payer",
          "failed",
          "Income-tax payers in the last assessment year are excluded.",
          "पिछले वर्ष आयकर भरने वाले पात्र नहीं हैं।",
          "मागील वर्षी आयकर भरणारे पात्र नाहीत."
        );
      } else {
        pushCond(
          "tax_payer",
          "unknown",
          "Confirm that no family member paid income tax last year.",
          "पुष्टि करें कि परिवार में किसी ने पिछले वर्ष आयकर नहीं भरा।",
          "कुटुंबातील कोणीही मागील वर्षी आयकर भरलेला नाही याची खात्री करा."
        );
      }

      const govtEmp = boolVal(answers.govt_employee);
      if (govtEmp === true) {
        pushCond(
          "govt_employee",
          "failed",
          "Serving/retired govt employees (above Class IV/Group D) are excluded.",
          "सरकारी कर्मचारी/अधिकारी (ग्रुप D के अलावा) पात्र नहीं हैं।",
          "सरकारी कर्मचारी/अधिकारी (गट ड व्यतिरिक्त) पात्र नाहीत."
        );
      } else if (govtEmp === false) {
        pushCond(
          "govt_employee",
          "passed",
          "No excluded government employee in the family.",
          "परिवार में कोई अपवर्जित सरकारी कर्मचारी नहीं है।",
          "कुटुंबात कोणीही अपात्र सरकारी कर्मचारी नाही."
        );
      }
    }
  } else if (schemeId === "pm-jay") {
    const age = numVal(answers.age);
    const hasRation = boolVal(answers.has_ration_card);
    if (age !== null && age >= 70) {
      pushCond(
        "age",
        "passed",
        "At age 70+, you qualify for Ayushman Vay Vandana cover regardless of income.",
        "70+ आयु होने के कारण आप बिना आय सीमा के आयुष्मान वय वंदना के पात्र हैं।",
        "वय 70+ असल्याने तुम्ही उत्पन्नाच्या अटीशिवाय आयुष्मान वय वंदना योजनेस पात्र आहात."
      );
    } else if (hasRation === true) {
      pushCond(
        "has_ration_card",
        "passed",
        "Household meets SECC 2011 / Priority or Antyodaya Ration Card criterion.",
        "परिवार SECC 2011 / प्राथमिकता या अंत्योदय राशन कार्ड मानदंड पूरा करता है।",
        "कुटुंब SECC 2011 / प्राधान्य किंवा अंत्योदय रेशन कार्ड निकष पूर्ण करते."
      );
    } else if (hasRation === false && age !== null && age < 70) {
      pushCond(
        "has_ration_card",
        "failed",
        "Under-70 applicants must appear in SECC 2011 or hold an eligible NFSA ration card.",
        "70 से कम आयु के लिए SECC 2011 सूची या पात्र राशन कार्ड आवश्यक है।",
        "70 वर्षांखालील अर्जदारांचे नाव SECC 2011 किंवा पात्र रेशन कार्ड यादीत असणे आवश्यक आहे."
      );
    } else {
      pushCond(
        "has_ration_card",
        "unknown",
        "Check beneficiary.nha.gov.in to confirm SECC 2011 or NFSA ration card listing.",
        "SECC 2011 या राशन कार्ड सूची की पुष्टि के लिए beneficiary.nha.gov.in जांचें।",
        "SECC 2011 किंवा रेशन कार्ड यादीतील नावाची पडताळणी करणे बाकी आहे."
      );
    }
  } else if (schemeId === "ladki-bahin") {
    const state = String(answers.state ?? "").trim().toLowerCase();
    const gender = String(answers.gender ?? "").trim().toLowerCase();
    const age = numVal(answers.age);
    const income = numVal(answers.income_inr);
    const fourWheeler = boolVal(answers.owns_four_wheeler);

    if (!state) {
      pushCond("state", "unknown", "Maharashtra residency confirmation is pending.", "महाराष्ट्र निवास की पुष्टि बाकी है।", "महाराष्ट्र रहिवास पडताळणी बाकी आहे.");
    } else if (state.includes("maharashtra") || state === "mh") {
      pushCond("state", "passed", "You meet the Maharashtra residency requirement.", "आप महाराष्ट्र निवास की शर्त पूरी करती हैं।", "तुम्ही महाराष्ट्र रहिवासाची अट पूर्ण करता.");
    } else {
      pushCond("state", "failed", "Applicant must be a permanent resident of Maharashtra.", "आवेदक महाराष्ट्र की स्थायी निवासी होनी चाहिए।", "अर्जदार महाराष्ट्राच्या कायमस्वरूपी रहिवासी असाव्यात.");
    }

    if (!gender) {
      pushCond("gender", "unknown", "Confirm applicant gender.", "लिंग की पुष्टि बाकी है।", "अर्जदाराची माहिती बाकी आहे.");
    } else if (["female", "woman", "f", "mahila"].includes(gender)) {
      pushCond("gender", "passed", "Applicant meets the women-beneficiary criterion.", "महिला लाभार्थी पात्रता पूरी होती है।", "महिला लाभार्थी निकष पूर्ण होतो.");
    } else {
      pushCond("gender", "failed", "This scheme is exclusively for women residents of Maharashtra.", "यह योजना केवल महाराष्ट्र की महिलाओं के लिए है।", "ही योजना केवळ महाराष्ट्रातील महिलांसाठी आहे.");
    }

    if (age === null) {
      pushCond("age", "unknown", "Age (21–65 years) not yet provided.", "आयु (21–65 वर्ष) की पुष्टि बाकी है।", "वय (21–65 वर्षे) तपासणे बाकी आहे.");
    } else if (age >= 21 && age <= 65) {
      pushCond("age", "passed", `You meet the age requirement (${Math.trunc(age)} is between 21 and 65).`, `आप आयु सीमा (${Math.trunc(age)} वर्ष, 21–65 के बीच) पूरी करती हैं।`, `तुम्ही वयाची अट (${Math.trunc(age)} वर्षे, 21–65 दरम्यान) पूर्ण करता.`);
    } else {
      pushCond("age", "failed", `Age ${Math.trunc(age)} is outside the 21–65 years eligibility range.`, `आयु ${Math.trunc(age)} वर्ष 21–65 सीमा से बाहर है।`, `वय ${Math.trunc(age)} वर्षे हे 21–65 वयोमर्यादेबाहेर आहे.`);
    }

    if (income === null) {
      pushCond("income_inr", "unknown", "Annual family income (≤ ₹2,50,000) still needs confirmation.", "वार्षिक आय (≤ ₹2,50,000) की पुष्टि बाकी है।", "वार्षिक कुटुंब उत्पन्न (≤ ₹2,50,000) तपासणे बाकी आहे.");
    } else if (income <= 250000) {
      pushCond("income_inr", "passed", "Your income is within the ₹2,50,000 limit.", "आपकी पारिवारिक आय ₹2,50,000 की सीमा के भीतर है।", "तुमचे उत्पन्न ₹2,50,000 मर्यादेत आहे.");
    } else {
      pushCond("income_inr", "failed", "Annual family income exceeds the ₹2,50,000 limit.", "वार्षिक पारिवारिक आय ₹2,50,000 सीमा से अधिक है।", "वार्षिक उत्पन्न ₹2,50,000 मर्यादेपेक्षा जास्त आहे.");
    }

    if (fourWheeler === true) {
      pushCond("owns_four_wheeler", "failed", "Families owning a non-tractor 4-wheeler are excluded.", "ट्रैक्टर के अलावा 4-पहिया वाहन वाले परिवार पात्र नहीं हैं।", "ट्रॅक्टर व्यतिरिक्त चारचाकी वाहन असलेली कुटुंबे पात्र नाहीत.");
    } else if (fourWheeler === false) {
      pushCond("owns_four_wheeler", "passed", "No excluded 4-wheeler owned by the family.", "परिवार में कोई अपवर्जित चार पहिया वाहन नहीं है।", "कुटुंबाकडे अपात्र ठरणारे चारचाकी वाहन नाही.");
    }
  } else if (schemeId === "pm-vishwakarma") {
    const isArtisan = boolVal(answers.is_artisan);
    const age = numVal(answers.age);
    const govtEmp = boolVal(answers.govt_employee);

    if (isArtisan === true) {
      pushCond("is_artisan", "passed", "Working in a traditional hand-and-tool trade meets the target group.", "पारंपरिक कारीगर व्यवसाय की शर्त पूरी होती है।", "पारंपरिक कारागीर व्यवसायाची अट पूर्ण होते.");
    } else if (isArtisan === false) {
      pushCond("is_artisan", "failed", "Scheme covers 18 specified traditional hand-and-tool trades only.", "यह योजना केवल 18 पारंपरिक कारीगर व्यवसायों के लिए है।", "ही योजना केवळ 18 पारंपरिक कारागीर व्यवसायांसाठी आहे.");
    } else {
      pushCond("is_artisan", "unknown", "Confirm if your work falls under one of the 18 traditional trades.", "पुष्टि करें कि आपका काम 18 पारंपरिक व्यवसायों में आता है या नहीं।", "तुमचा व्यवसाय 18 पारंपरिक व्यवसायांपैकी एक आहे का ते तपासा.");
    }

    if (age === null) {
      pushCond("age", "unknown", "Minimum age (18+) still needs confirmation.", "न्यूनतम आयु (18+) की पुष्टि बाकी है।", "किमान वय (18+) तपासणे बाकी आहे.");
    } else if (age >= 18) {
      pushCond("age", "passed", "You meet the minimum age requirement (18+).", "आप न्यूनतम आयु (18+) की शर्त पूरी करते हैं।", "तुम्ही किमान वयाची अट (18+) पूर्ण करता.");
    } else {
      pushCond("age", "failed", "Applicant must be at least 18 years old.", "आवेदक की आयु कम से कम 18 वर्ष होनी चाहिए।", "अर्जदाराचे वय किमान 18 वर्षे असणे आवश्यक आहे.");
    }

    if (govtEmp === true) {
      pushCond("govt_employee", "failed", "Government employees and their family members are excluded.", "सरकारी कर्मचारी और उनके परिवार पात्र नहीं हैं।", "सरकारी कर्मचारी आणि त्यांचे कुटुंबीय पात्र नाहीत.");
    } else if (govtEmp === false) {
      pushCond("govt_employee", "passed", "No government employee in the family.", "परिवार में कोई सरकारी कर्मचारी नहीं है।", "कुटुंबात कोणी सरकारी कर्मचारी नाही.");
    }
  } else if (schemeId === "pm-surya-ghar") {
    const roof = boolVal(answers.owns_house_with_roof);
    const elec = boolVal(answers.has_electricity_connection);
    if (roof === true) {
      pushCond("owns_house_with_roof", "passed", "House ownership with suitable roof confirmed.", "छत वाले स्वयं के मकान की पुष्टि हुई।", "छत असलेले स्वतःचे घर असल्याची पुष्टी झाली.");
    } else if (roof === false) {
      pushCond("owns_house_with_roof", "failed", "Requires owning a house with a roof suitable for solar panels.", "सोलर पैनल लगाने योग्य छत वाला अपना मकान आवश्यक है।", "सोलर पॅनेलसाठी योग्य छत असलेले स्वतःचे घर आवश्यक आहे.");
    } else {
      pushCond("owns_house_with_roof", "unknown", "Confirm house ownership and suitable rooftop space.", "मकान स्वामित्व और छत की उपलब्धता की पुष्टि बाकी है।", "घरमालकी आणि छताची उपलब्धता तपासणे बाकी आहे.");
    }

    if (elec === true) {
      pushCond("has_electricity_connection", "passed", "Valid residential grid electricity connection confirmed.", "वैध आवासीय बिजली कनेक्शन की पुष्टि हुई।", "वैध घरगुती वीज कनेक्शनची पुष्टी झाली.");
    } else if (elec === false) {
      pushCond("has_electricity_connection", "failed", "An active residential electricity connection is required.", "सक्रिय आवासीय बिजली कनेक्शन अनिवार्य है।", "सक्रिय घरगुती वीज कनेक्शन असणे आवश्यक आहे.");
    } else {
      pushCond("has_electricity_connection", "unknown", "Confirm you have a residential electricity consumer number.", "बिजली कंज्यूमर नंबर होने की पुष्टि बाकी है।", "घरगुती वीज ग्राहक क्रमांक असल्याची खात्री करणे बाकी आहे.");
    }
  } else if (schemeId === "atal-pension-yojana") {
    const age = numVal(answers.age);
    const taxPayer = boolVal(answers.tax_payer);
    if (age === null) {
      pushCond("age", "unknown", "Age (18–40 years) not yet provided.", "आयु (18–40 वर्ष) की पुष्टि बाकी है।", "वय (18–40 वर्षे) तपासणे बाकी आहे.");
    } else if (age >= 18 && age <= 40) {
      pushCond("age", "passed", "You meet the enrollment age requirement (18–40 years).", "आप नामांकन आयु सीमा (18–40 वर्ष) पूरी करते हैं।", "तुम्ही नोंदणी वयोमर्यादा (18–40 वर्षे) पूर्ण करता.");
    } else {
      pushCond("age", "failed", "New enrollment is open only to citizens aged 18–40 years.", "नया नामांकन केवल 18–40 वर्ष के नागरिकों के लिए है।", "नवीन नोंदणी केवळ 18–40 वयोगटासाठीच खुली आहे.");
    }

    if (taxPayer === false) {
      pushCond("tax_payer", "passed", "Non-taxpayer status meets current APY rules.", "गैर-आयकरदाता स्थिति APY नियमों के अनुरूप है।", "आयकरदाता नसल्यामुळे APY अटी पूर्ण होतात.");
    } else if (taxPayer === true) {
      pushCond("tax_payer", "failed", "Effective Oct 2022, current or past income-tax payers cannot newly join APY.", "अक्टूबर 2022 से आयकर दाता APY में नया नामांकन नहीं कर सकते।", "ऑक्टोबर 2022 पासून आयकर भरणारे नवीन APY खाते उघडू शकत नाहीत.");
    } else {
      pushCond("tax_payer", "unknown", "Confirm you have never been an income-tax payer.", "पुष्टि करें कि आप कभी आयकर दाता नहीं रहे हैं।", "तुम्ही कधीही आयकर भरलेला नाही याची खात्री करा.");
    }
  } else if (schemeId === "mahadbt-post-matric") {
    const state = String(answers.state ?? "").trim().toLowerCase();
    const isStudent = boolVal(answers.is_student);
    const income = numVal(answers.income_inr);

    if (!state) {
      pushCond("state", "unknown", "Maharashtra domicile confirmation is pending.", "महाराष्ट्र अधिवास की पुष्टि बाकी है।", "महाराष्ट्र अधिवास पडताळणी बाकी आहे.");
    } else if (state.includes("maharashtra") || state === "mh") {
      pushCond("state", "passed", "Maharashtra domicile requirement met.", "महाराष्ट्र अधिवास की शर्त पूरी होती है।", "महाराष्ट्र अधिवासाची अट पूर्ण होते.");
    } else {
      pushCond("state", "failed", "MahaDBT scholarships require Maharashtra domicile.", "MahaDBT छात्रवृत्ति के लिए महाराष्ट्र अधिवास आवश्यक है।", "MahaDBT शिष्यवृत्तीसाठी महाराष्ट्राचा अधिवास आवश्यक आहे.");
    }

    if (isStudent === true) {
      pushCond("is_student", "passed", "Enrolled in a post-matric course after passing Class 10.", "10वीं के बाद पोस्ट-मैट्रिक पाठ्यक्रम में प्रवेश की पुष्टि हुई।", "10 वी नंतर पोस्ट-मॅट्रिक अभ्यासक्रमातील प्रवेशाची पुष्टी झाली.");
    } else if (isStudent === false) {
      pushCond("is_student", "failed", "Must have passed Class 10 and be enrolled in a post-matric course.", "10वीं उत्तीर्ण और पोस्ट-मैट्रिक कोर्स में प्रवेश अनिवार्य है।", "10 वी उत्तीर्ण व पोस्ट-मॅट्रिक अभ्यासक्रमात प्रवेश आवश्यक आहे.");
    } else {
      pushCond("is_student", "unknown", "Confirm current post-matric admission status.", "वर्तमान कॉलेज प्रवेश स्थिति की पुष्टि बाकी है।", "सध्याच्या महाविद्यालयीन प्रवेशाची माहिती बाकी आहे.");
    }

    if (income === null) {
      pushCond("income_inr", "unknown", "Family income still needed (category caps apply, e.g. ≤ ₹2.5 lakh).", "पारिवारिक आय सीमा (जैसे ≤ ₹2.5 लाख) की पुष्टि बाकी है।", "कौटुंबिक उत्पन्न मर्यादा (उदा. ≤ ₹2.5 लाख) तपासणे बाकी आहे.");
    } else if (income <= 250000) {
      pushCond("income_inr", "passed", "Income is within the ₹2,50,000 threshold used by major post-matric schemes.", "आय प्रमुख पोस्ट-मैट्रिक योजनाओं की ₹2,50,000 सीमा के भीतर है।", "उत्पन्न प्रमुख पोस्ट-मॅट्रिक योजनांच्या ₹2,50,000 मर्यादेत आहे.");
    } else {
      pushCond("income_inr", "unknown", "Income exceeds ₹2.5L; check specific department freeship/EBC caps (up to ₹8L) on MahaDBT.", "आय ₹2.5 लाख से अधिक है; MahaDBT पर विशेष EBC/फ्रीशिप सीमा जांचें।", "उत्पन्न ₹2.5 लाखापेक्षा जास्त आहे; MahaDBT वर विशेष फ्रीशिप/EBC मर्यादा तपासा.");
    }
  } else if (schemeId === "pm-mudra") {
    const age = numVal(answers.age);
    const biz = boolVal(answers.has_business_plan);
    if (age === null) {
      pushCond("age", "unknown", "Confirm applicant is 18+.", "आयु (18+) की पुष्टि बाकी है।", "वय (18+) तपासणे बाकी आहे.");
    } else if (age >= 18) {
      pushCond("age", "passed", "Applicant meets adult age requirement (18+).", "आवेदक 18+ आयु शर्त पूरी करते हैं।", "अर्जदार 18+ वयाची अट पूर्ण करतात.");
    } else {
      pushCond("age", "failed", "Applicant must be at least 18 years old.", "आवेदक की आयु कम से कम 18 वर्ष होनी चाहिए।", "अर्जदाराचे वय किमान 18 वर्षे असावे.");
    }

    if (biz === true) {
      pushCond("has_business_plan", "passed", "Non-farm micro/small enterprise activity confirmed.", "गैर-कृषि सूक्ष्म/लघु व्यवसाय की पुष्टि हुई।", "लघु व्यवसाय योजनेची पुष्टी झाली.");
    } else if (biz === false) {
      pushCond("has_business_plan", "failed", "PMMY is only for viable non-farm income-generating businesses.", "PMMY केवल आय सृजन वाले गैर-कृषि व्यवसायों के लिए है।", "PMMY केवळ व्यवसाय उभारणी किंवा विस्तारासाठी आहे.");
    } else {
      pushCond("has_business_plan", "unknown", "Confirm business activity details for bank credit appraisal.", "बैंक मूल्यांकन हेतु व्यवसाय विवरण की पुष्टि बाकी है।", "बँक तपासणीसाठी व्यवसायाची माहिती बाकी आहे.");
    }
  }

  let outcome: EligibilityOutcome;
  if (hasFailed) {
    outcome = "does_not_meet";
  } else if (hasUnknown) {
    outcome = "more_info_required";
  } else {
    outcome = "potentially_eligible";
  }

  const nextAction =
    outcome === "does_not_meet"
      ? {
          en: "One or more official conditions were not met. Review alternative schemes or confirm exceptions at the official portal.",
          hi: "एक या अधिक आधिकारिक शर्तें पूरी नहीं हुईं। अन्य योजनाएं देखें या आधिकारिक पोर्टल पर अपवाद जांचें।",
          mr: "एक किंवा अधिक अधिकृत अटी पूर्ण झाल्या नाहीत. इतर योजना पहा किंवा अधिकृत पोर्टलवर तपासणी करा.",
        }
      : outcome === "more_info_required"
      ? {
          en: "Answer or verify the remaining unknown conditions and keep the required documents ready.",
          hi: "बाकी बची जानकारी की पुष्टि करें और आवश्यक दस्तावेज़ तैयार रखें।",
          mr: "राहिलेल्या अटींची माहिती तपासा आणि आवश्यक कागदपत्रे तयार ठेवा.",
        }
      : {
          en: "Proceed to prepare your required documents checklist and verify final submission on the official portal.",
          hi: "आवश्यक दस्तावेज़ों की चेकलिस्ट तैयार करें और आधिकारिक पोर्टल पर आवेदन की पुष्टि करें।",
          mr: "आवश्यक कागदपत्रांची यादी तयार करा आणि अधिकृत पोर्टलवर अंतिम पडताळणी करून अर्ज करा.",
        };

  return {
    schemeId: scheme.id,
    schemeName: scheme.name.en,
    outcome,
    conditions,
    nextAction,
    disclaimer: {
      en: "SaathiLens is an independent AI assistant. Final eligibility and approval are determined by the relevant government authority.",
      hi: "SaathiLens एक स्वतंत्र AI सहायक है। अंतिम पात्रता और स्वीकृति संबंधित सरकारी प्राधिकरण द्वारा तय की जाती है।",
      mr: "SaathiLens हा स्वतंत्र AI मदतनीस आहे. अंतिम पात्रता व मंजुरी संबंधित शासकीय प्राधिकरणाद्वारे निश्चित केली जाते.",
    },
    sourceUrl: scheme.sourceUrl,
    lastVerifiedDate: scheme.lastVerifiedDate,
  };
}

export function matchSchemesForProfile(
  profile: SchemeMatchProfile,
  lang: Language = "en"
): SchemeMatchResult[] {
  const results: SchemeMatchResult[] = [];
  const stateLow = (profile.state ?? "").trim().toLowerCase();
  const occLow = (profile.occupation ?? "").trim().toLowerCase();

  for (const scheme of VERIFIED_SCHEMES) {
    // Filter out schemes strictly for another state if user selected a different state
    if (scheme.level === "state" && stateLow && !stateLow.includes("maharashtra") && stateLow !== "all") {
      continue;
    }

    const passed: string[] = [];
    const unknown: string[] = [];
    const failed: string[] = [];

    if (scheme.id === "pm-kisan" || scheme.id === "namo-shetkari") {
      if (scheme.id === "namo-shetkari") {
        if (stateLow.includes("maharashtra")) passed.push(lang === "mr" ? "महाराष्ट्र रहिवास" : lang === "hi" ? "महाराष्ट्र निवासी" : "Resides in Maharashtra");
        else unknown.push(lang === "mr" ? "महाराष्ट्र रहिवास तपासा" : lang === "hi" ? "महाराष्ट्र निवास पुष्टि" : "Confirm Maharashtra residency");
      }
      if (profile.ownsLand === true || occLow.includes("farm") || occLow.includes("agri")) {
        passed.push(lang === "mr" ? "शेती व जमीन मालकी" : lang === "hi" ? "किसान / भूमि स्वामित्व" : "Farmer / cultivable land match");
      } else if (profile.ownsLand === false) {
        failed.push(lang === "mr" ? "शेतीयोग्य जमीन आवश्यक" : lang === "hi" ? "खेती योग्य भूमि आवश्यक" : "Requires cultivable land ownership");
      } else {
        unknown.push(lang === "mr" ? "शेतीयोग्य जमीन तपासा" : lang === "hi" ? "भूमि स्वामित्व जांचें" : "Confirm cultivable land ownership");
      }
      if (profile.isTaxPayer === true) {
        failed.push(lang === "mr" ? "आयकर भरणारे अपात्र" : lang === "hi" ? "आयकर दाता अपात्र" : "Income-tax payers excluded");
      } else if (profile.isTaxPayer === false) {
        passed.push(lang === "mr" ? "आयकरदाता नाही" : lang === "hi" ? "गैर-आयकरदाता" : "Non-taxpayer status");
      }
    } else if (scheme.id === "pm-jay") {
      if (profile.age !== undefined && profile.age !== null && profile.age >= 70) {
        passed.push(lang === "mr" ? "वय 70+ वय वंदना पात्र" : lang === "hi" ? "70+ आयु वय वंदना पात्र" : "Aged 70+ (Vay Vandana eligible)");
      } else if (profile.hasRationCard === true) {
        passed.push(lang === "mr" ? "रेशन कार्ड आधारित पात्रता" : lang === "hi" ? "राशन कार्ड मानदंड" : "Ration card / household criterion");
      } else if (profile.annualIncome !== undefined && profile.annualIncome !== null && profile.annualIncome <= 250000) {
        unknown.push(lang === "mr" ? "SECC / रेशन कार्ड यादी तपासा" : lang === "hi" ? "SECC / राशन कार्ड जांचें" : "Check SECC / NFSA Ration Card listing");
      } else {
        unknown.push(lang === "mr" ? "SECC / 70+ वय तपासा" : lang === "hi" ? "SECC सूची या आयु 70+ जांचें" : "Verify SECC listing or age 70+");
      }
    } else if (scheme.id === "ladki-bahin") {
      if (profile.gender && profile.gender !== "female") {
        failed.push(lang === "mr" ? "केवळ महिलांसाठी" : lang === "hi" ? "केवल महिलाओं के लिए" : "Women-only scheme");
      } else if (profile.gender === "female") {
        passed.push(lang === "mr" ? "महिला अर्जदार" : lang === "hi" ? "महिला आवेदक" : "Woman applicant");
      } else {
        unknown.push(lang === "mr" ? "महिला लाभार्थी अट" : lang === "hi" ? "महिला आवेदक पुष्टि" : "Confirm woman applicant");
      }
      if (stateLow.includes("maharashtra")) passed.push(lang === "mr" ? "महाराष्ट्र रहिवास" : lang === "hi" ? "महाराष्ट्र निवासी" : "Maharashtra resident");
      else unknown.push(lang === "mr" ? "महाराष्ट्र अधिवास" : lang === "hi" ? "महाराष्ट्र निवास" : "Maharashtra domicile required");

      if (profile.age !== undefined && profile.age !== null) {
        if (profile.age >= 21 && profile.age <= 65) passed.push(lang === "mr" ? "वय 21–65 दरम्यान" : lang === "hi" ? "आयु 21–65 के बीच" : "Age within 21–65");
        else failed.push(lang === "mr" ? "वय 21–65 मर्यादेबाहेर" : lang === "hi" ? "आयु 21–65 से बाहर" : "Outside 21–65 age range");
      }
      if (profile.annualIncome !== undefined && profile.annualIncome !== null) {
        if (profile.annualIncome <= 250000) passed.push(lang === "mr" ? "उत्पन्न ≤ ₹2.5 लाख" : lang === "hi" ? "आय ≤ ₹2.5 लाख" : "Income ≤ ₹2,50,000");
        else failed.push(lang === "mr" ? "उत्पन्न ₹2.5 लाखापेक्षा जास्त" : lang === "hi" ? "आय ₹2.5 लाख से अधिक" : "Income above ₹2,50,000");
      }
    } else if (scheme.id === "mahadbt-post-matric") {
      if (profile.isStudent === true || occLow.includes("student")) {
        passed.push(lang === "mr" ? "विद्यार्थी स्थिती" : lang === "hi" ? "छात्र स्थिति" : "Student pursuing post-matric education");
      } else if (profile.isStudent === false) {
        failed.push(lang === "mr" ? "विद्यार्थ्यांसाठी योजना" : lang === "hi" ? "छात्रों के लिए योजना" : "Only for enrolled post-matric students");
      } else {
        unknown.push(lang === "mr" ? "महाविद्यालयीन प्रवेश तपासा" : lang === "hi" ? "कॉलेज प्रवेश पुष्टि" : "Confirm post-matric enrollment");
      }
      if (stateLow.includes("maharashtra")) passed.push(lang === "mr" ? "महाराष्ट्र अधिवास" : lang === "hi" ? "महाराष्ट्र अधिवास" : "Maharashtra domicile");
      else unknown.push(lang === "mr" ? "महाराष्ट्र अधिवास आवश्यक" : lang === "hi" ? "महाराष्ट्र अधिवास आवश्यक" : "Maharashtra domicile required");
    } else if (scheme.id === "pm-vishwakarma") {
      if (profile.isArtisan === true || occLow.includes("artisan") || occLow.includes("craft")) {
        passed.push(lang === "mr" ? "पारंपरिक कारागीर" : lang === "hi" ? "पारंपरिक कारीगर" : "Traditional artisan trade");
      } else if (profile.isArtisan === false) {
        failed.push(lang === "mr" ? "18 पारंपरिक व्यवसायांपैकी एक आवश्यक" : lang === "hi" ? "18 पारंपरिक व्यवसायों के लिए" : "Requires one of 18 traditional trades");
      } else {
        unknown.push(lang === "mr" ? "18 व्यवसायांत सहभाग तपासा" : lang === "hi" ? "18 पारंपरिक व्यापार जांचें" : "Check if trade is in 18 covered crafts");
      }
      if (profile.age !== undefined && profile.age !== null && profile.age >= 18) {
        passed.push(lang === "mr" ? "वय 18+" : lang === "hi" ? "आयु 18+" : "Age 18+");
      }
    } else if (scheme.id === "pm-mudra") {
      if (occLow.includes("business") || occLow.includes("self") || profile.isArtisan === true) {
        passed.push(lang === "mr" ? "लघु व्यवसाय / स्वयंरोजगार" : lang === "hi" ? "व्यवसाय / स्व-रोजगार" : "Small business / self-employed interest");
      } else {
        unknown.push(lang === "mr" ? "गैर-शेती व्यवसाय योजना तपासा" : lang === "hi" ? "व्यवसाय योजना जांचें" : "Confirm non-farm business plan");
      }
      if (profile.age !== undefined && profile.age !== null && profile.age >= 18) {
        passed.push(lang === "mr" ? "वय 18+" : lang === "hi" ? "आयु 18+" : "Age 18+");
      }
    } else if (scheme.id === "pm-surya-ghar") {
      if (profile.ownsHouseWithRoof === true) {
        passed.push(lang === "mr" ? "स्वतःचे घर व छत" : lang === "hi" ? "स्वयं का छत वाला मकान" : "House with rooftop available");
      } else if (profile.ownsHouseWithRoof === false) {
        failed.push(lang === "mr" ? "छतासह घरमालकी आवश्यक" : lang === "hi" ? "छत सहित मकान स्वामित्व आवश्यक" : "Requires own house with suitable roof");
      } else {
        unknown.push(lang === "mr" ? "छतासह घर व वीज मीटर तपासा" : lang === "hi" ? "मकान और बिजली कनेक्शन जांचें" : "Confirm rooftop ownership & electricity connection");
      }
    } else if (scheme.id === "atal-pension-yojana") {
      if (profile.age !== undefined && profile.age !== null) {
        if (profile.age >= 18 && profile.age <= 40) passed.push(lang === "mr" ? "वय 18–40 दरम्यान" : lang === "hi" ? "आयु 18–40 के बीच" : "Age within 18–40 enrollment window");
        else failed.push(lang === "mr" ? "नवीन नोंदणी 18–40 वयासाठी" : lang === "hi" ? "नया नामांकन 18–40 आयु के लिए" : "New enrollment requires age 18–40");
      } else {
        unknown.push(lang === "mr" ? "वय 18–40 तपासा" : lang === "hi" ? "आयु 18–40 जांचें" : "Confirm age 18–40");
      }
      if (profile.isTaxPayer === true) {
        failed.push(lang === "mr" ? "आयकर भरणारे अपात्र" : lang === "hi" ? "आयकर दाता अपात्र" : "Income-tax payers excluded");
      } else if (profile.isTaxPayer === false) {
        passed.push(lang === "mr" ? "आयकरदाता नाही" : lang === "hi" ? "गैर-आयकरदाता" : "Non-taxpayer status");
      }
    }

    if (failed.length > 0) continue;

    const tier: "strong_match" | "needs_more_info" =
      passed.length >= 2 || (passed.length >= 1 && unknown.length === 0)
        ? "strong_match"
        : "needs_more_info";

    const rankScore = passed.length * 10 - unknown.length;
    results.push({
      scheme,
      tier,
      passedCriteria: passed,
      unknownCriteria: unknown,
      failedCriteria: failed,
      rankScore,
    });
  }

  results.sort((a, b) => b.rankScore - a.rankScore);
  return results;
}
