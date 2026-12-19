import type { BenefitType, Language, SchemeCategory } from "../shared/types.ts";

export interface UIStrings {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    schemes: string;
    scan: string;
    files: string;
    profile: string;
  };
  header: {
    guestMode: string;
    askSaathi: string;
  };
  home: {
    greeting: string;
    subGreeting: string;
    scanCardTitle: string;
    scanCardDesc: string;
    scanBtn: string;
    uploadBtn: string;
    voiceBtn: string;
    quickActionsTitle: string;
    qaFindSchemes: string;
    qaCheckEligibility: string;
    qaUnderstandNotice: string;
    qaDocsNeeded: string;
    trySampleTitle: string;
    trySampleBtn: string;
    continueTitle: string;
    recommendedTitle: string;
    recentTitle: string;
    noRecentTitle: string;
    noRecentDesc: string;
    sampleBadge: string;
    resumeBtn: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    startCamera: string;
    switchCamera: string;
    captureBtn: string;
    uploadBtn: string;
    retakeBtn: string;
    rotateBtn: string;
    addPageBtn: string;
    analyzeBtn: string;
    trySampleBtn: string;
    pagesQueued: string;
    qualityGood: string;
    qualityBlurry: string;
    qualityDark: string;
    qualityBright: string;
    qualitySmall: string;
    cameraDenied: string;
    cameraDeniedDesc: string;
    consentTitle: string;
    consentBody: string;
    consentCheckbox: string;
    stages: string[];
    offlineFallbackTitle: string;
    offlineFallbackDesc: string;
    useOfflineSampleBtn: string;
    unsupportedFile: string;
  };
  docIntel: {
    backBtn: string;
    demoBanner: string;
    liveBanner: string;
    fiveQTitle: string;
    q1: string;
    q2: string;
    q3: string;
    q4: string;
    q5: string;
    overviewTitle: string;
    docType: string;
    authority: string;
    docDate: string;
    refNumber: string;
    detectedLang: string;
    selectedLang: string;
    revealRef: string;
    hideRef: string;
    plainTitle: string;
    listenBtn: string;
    stopListenBtn: string;
    replayBtn: string;
    importantTitle: string;
    dueDates: string;
    amounts: string;
    deadlines: string;
    reqDocs: string;
    contacts: string;
    department: string;
    eligibility: string;
    penalties: string;
    nothingFound: string;
    unreadableTitle: string;
    nextStepsTitle: string;
    formTitle: string;
    formSubtitle: string;
    mandatory: string;
    optional: string;
    askAboutField: string;
    evidenceTitle: string;
    whyAnswerTitle: string;
    sourceUploaded: string;
    sourceGuideline: string;
    sourceGuidance: string;
    relatedSchemesTitle: string;
    saveToFiles: string;
    savedToFiles: string;
    askSaathiDoc: string;
    disclaimer: string;
  };
  schemes: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    findForMeBtn: string;
    allCategories: string;
    allLevels: string;
    central: string;
    state: string;
    allBenefits: string;
    allStates: string;
    noResults: string;
    verifiedLabel: string;
    lastVerified: string;
    viewDetails: string;
    checkEligibility: string;
    listenScheme: string;
    viewDocs: string;
    applyOfficial: string;
    askSaathi: string;
    saveScheme: string;
    savedScheme: string;
    eligibilityTitle: string;
    exclusionsTitle: string;
    processTitle: string;
    docsTitle: string;
    sourceTitle: string;
    disclaimer: string;
    loanWarning: string;
    insuranceWarning: string;
  };
  eligibility: {
    title: string;
    stepOf: string;
    yes: string;
    no: string;
    dontKnow: string;
    skip: string;
    next: string;
    back: string;
    seeResult: string;
    restart: string;
    outcomes: {
      potentially_eligible: string;
      does_not_meet: string;
      more_info_required: string;
      official_verification_required: string;
    };
    passed: string;
    failed: string;
    unknown: string;
    openChecklist: string;
    matcherTitle: string;
    matcherDesc: string;
    strongMatches: string;
    needsInfoMatches: string;
    passedReasons: string;
    needsConfirm: string;
    recalculate: string;
  };
  files: {
    title: string;
    subtitle: string;
    tabDocs: string;
    tabSavedSchemes: string;
    tabChecklists: string;
    emptyDocs: string;
    emptySchemes: string;
    openBtn: string;
    deleteBtn: string;
    clearSessionBtn: string;
    prepProgress: string;
    docTierRequired: string;
    docTierConditional: string;
    docTierOptional: string;
    whyNeeded: string;
    whereToGet: string;
    identifyWithScan: string;
    shareChecklist: string;
    copiedChecklist: string;
    identificationNote: string;
  };
  profile: {
    title: string;
    guestBadge: string;
    guestDesc: string;
    languageTitle: string;
    accessibilityTitle: string;
    largeText: string;
    largeTextDesc: string;
    highContrast: string;
    highContrastDesc: string;
    reducedMotion: string;
    reducedMotionDesc: string;
    lowBandwidth: string;
    lowBandwidthDesc: string;
    privacyTitle: string;
    privacyItems: string[];
    clearAllData: string;
    clearedConfirm: string;
    disclaimerTitle: string;
    disclaimerBody: string;
  };
  saathi: {
    title: string;
    subtitle: string;
    liveVoiceTab: string;
    chatVoiceTab: string;
    startLive: string;
    stopLive: string;
    liveListening: string;
    liveConnecting: string;
    pushToTalk: string;
    recordingStop: string;
    inputPlaceholder: string;
    sendBtn: string;
    editTranscriptHint: string;
    replayBtn: string;
    stopSpeakBtn: string;
    whyThisAnswer: string;
    askExamplesTitle: string;
    examples: string[];
    micDenied: string;
    contextActiveDoc: string;
    contextActiveScheme: string;
    handoffTitle: string;
    handoffDesc: string;
    findCsc: string;
  };
  categories: Record<SchemeCategory, string>;
  benefitTypes: Record<BenefitType, string>;
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    appName: "SaathiLens",
    tagline: "Understand documents. Discover your benefits.",
    nav: {
      home: "Home",
      schemes: "Schemes",
      scan: "Scan",
      files: "My Files",
      profile: "Profile",
    },
    header: {
      guestMode: "Guest Mode",
      askSaathi: "Ask Saathi",
    },
    home: {
      greeting: "Namaste, how can I help you today?",
      subGreeting: "Scan a document or ask me about government benefits.",
      scanCardTitle: "Scan any official paper or notice",
      scanCardDesc: "Understand what it means, deadlines, and exact steps in plain words.",
      scanBtn: "Scan a document",
      uploadBtn: "Upload PDF or image",
      voiceBtn: "Ask by voice",
      quickActionsTitle: "Quick actions",
      qaFindSchemes: "Find schemes for me",
      qaCheckEligibility: "Check eligibility",
      qaUnderstandNotice: "Understand a notice",
      qaDocsNeeded: "Documents I need",
      trySampleTitle: "Try a sample document",
      trySampleBtn: "Try a sample document",
      continueTitle: "Continue where you left off",
      recommendedTitle: "Verified schemes to explore",
      recentTitle: "Recently scanned documents",
      noRecentTitle: "No scanned documents yet",
      noRecentDesc: "Scan a notice, upload a PDF, or open one of the 5 synthetic sample documents below to see how SaathiLens works.",
      sampleBadge: "Synthetic Sample · Fictional Data",
      resumeBtn: "Open",
    },
    scanner: {
      title: "Smart Document Scanner",
      subtitle: "Place the full page inside the frame in good lighting.",
      startCamera: "Enable Camera",
      switchCamera: "Switch Camera",
      captureBtn: "Capture Page",
      uploadBtn: "Upload PDF / Image",
      retakeBtn: "Retake",
      rotateBtn: "Rotate 90°",
      addPageBtn: "Add Another Page",
      analyzeBtn: "Understand Document",
      trySampleBtn: "Try a sample document",
      pagesQueued: "page(s) ready",
      qualityGood: "Image framing and clarity look good.",
      qualityBlurry: "Document is blurry — hold steady and tap to focus.",
      qualityDark: "Improve lighting — move to a brighter spot.",
      qualityBright: "Too much glare — tilt the paper slightly.",
      qualitySmall: "Move closer or use a higher-resolution photo; text looks too small.",
      cameraDenied: "Camera access was denied or unavailable",
      cameraDeniedDesc: "You can still upload a PDF or photograph from your device, or try a synthetic sample document.",
      consentTitle: "Before we read your document",
      consentBody: "Your uploaded image or PDF is sent securely to our server and Google Gemini to explain it in your language. Raw files are not saved on our server.",
      consentCheckbox: "I understand and want SaathiLens to analyze this document.",
      stages: [
        "Reading your document",
        "Understanding the information",
        "Checking important details",
        "Finding relevant guidance",
        "Preparing your explanation",
      ],
      offlineFallbackTitle: "Live AI analysis is currently unavailable",
      offlineFallbackDesc: "The live server API key is not active or quota was reached. You can open a clearly labelled Offline Demo sample instead.",
      useOfflineSampleBtn: "Open Offline Demo Sample",
      unsupportedFile: "Unsupported file type or size. Please select a JPEG, PNG, WebP image, or PDF under 8 MB.",
    },
    docIntel: {
      backBtn: "Back to Scanner",
      demoBanner: "Offline Demo Sample (Pre-validated fictional data — not a live AI response)",
      liveBanner: "Live Gemini Multimodal Analysis · Grounded in Verified Guidelines",
      fiveQTitle: "Key Answers at a Glance",
      q1: "1. What is this document?",
      q2: "2. Why did I receive it?",
      q3: "3. What do I need to do?",
      q4: "4. When do I need to do it?",
      q5: "5. What happens if I ignore it?",
      overviewTitle: "Document Overview",
      docType: "Document type",
      authority: "Issuing authority",
      docDate: "Document date",
      refNumber: "Reference number",
      detectedLang: "Document language",
      selectedLang: "Explanation language",
      revealRef: "Show",
      hideRef: "Hide",
      plainTitle: "Plain-Language Explanation",
      listenBtn: "Listen to explanation",
      stopListenBtn: "Stop listening",
      replayBtn: "Replay",
      importantTitle: "Important Information",
      dueDates: "Due dates",
      amounts: "Payment / benefit amounts",
      deadlines: "Application deadlines",
      reqDocs: "Required documents",
      contacts: "Contact / portal details",
      department: "Government department",
      eligibility: "Eligibility conditions",
      penalties: "Penalties / consequences mentioned",
      nothingFound: "Not specified in document",
      unreadableTitle: "Missing or Unclear Details",
      nextStepsTitle: "What You Should Do Next",
      formTitle: "Form-Filling Assistant",
      formSubtitle: "Each field explained in simple words. SaathiLens never auto-submits forms or invents personal details.",
      mandatory: "Mandatory",
      optional: "Optional",
      askAboutField: "Ask Saathi about this field",
      evidenceTitle: "Source Evidence (Why this answer?)",
      whyAnswerTitle: "View supporting excerpts and official links",
      sourceUploaded: "From uploaded document",
      sourceGuideline: "From official scheme guidelines",
      sourceGuidance: "General explanatory guidance",
      relatedSchemesTitle: "Related Government Schemes",
      saveToFiles: "Save to My Files (this browser)",
      savedToFiles: "Saved in My Files",
      askSaathiDoc: "Ask Saathi about this document",
      disclaimer: "SaathiLens is an independent AI assistant. Final eligibility and approval are determined by the relevant government authority.",
    },
    schemes: {
      title: "Government Schemes",
      subtitle: "Verified Central & Maharashtra welfare schemes with official links.",
      searchPlaceholder: "Try: 'farmer in Maharashtra', 'father is 65', 'education scholarship'...",
      findForMeBtn: "Find schemes for me",
      allCategories: "All categories",
      allLevels: "All levels",
      central: "Central Govt",
      state: "State Govt",
      allBenefits: "All benefit types",
      allStates: "All India + Maharashtra",
      noResults: "No verified schemes matched your filters. Try clearing a filter or asking Saathi.",
      verifiedLabel: "Verified Official Source",
      lastVerified: "Last verified",
      viewDetails: "View details",
      checkEligibility: "Check my eligibility",
      listenScheme: "Listen to this scheme",
      viewDocs: "View required documents",
      applyOfficial: "Apply on official portal",
      askSaathi: "Ask Saathi",
      saveScheme: "Save scheme",
      savedScheme: "Saved",
      eligibilityTitle: "Eligibility Requirements",
      exclusionsTitle: "Key Exclusions",
      processTitle: "Application Procedure",
      docsTitle: "Required Documents",
      sourceTitle: "Official Source & Verification",
      disclaimer: "SaathiLens is an independent AI assistant. Final eligibility and approval are determined by the relevant government authority.",
      loanWarning: "This is a repayable loan with interest, not a free cash grant.",
      insuranceWarning: "This is health insurance coverage paid directly to hospitals, not free cash.",
    },
    eligibility: {
      title: "Eligibility Checker",
      stepOf: "Question",
      yes: "Yes",
      no: "No",
      dontKnow: "I don't know",
      skip: "Skip",
      next: "Next",
      back: "Back",
      seeResult: "Check Result",
      restart: "Check Again",
      outcomes: {
        potentially_eligible: "Potentially eligible",
        does_not_meet: "Does not meet stated criteria",
        more_info_required: "More information required",
        official_verification_required: "Official verification required",
      },
      passed: "Condition passed",
      failed: "Condition not met",
      unknown: "Needs confirmation",
      openChecklist: "Open Document Checklist",
      matcherTitle: "Find Schemes for Me",
      matcherDesc: "Answer a few quick questions to see verified schemes ranked by transparent eligibility rules.",
      strongMatches: "Strong Potential Matches",
      needsInfoMatches: "Schemes Requiring More Information",
      passedReasons: "Matched criteria",
      needsConfirm: "Still to confirm",
      recalculate: "Update & Recalculate",
    },
    files: {
      title: "My Files & Checklists",
      subtitle: "Saved analyses, bookmarked schemes, and document preparation checklists stored locally on this device.",
      tabDocs: "Saved Documents",
      tabSavedSchemes: "Saved Schemes",
      tabChecklists: "Document Checklists",
      emptyDocs: "No documents saved on this device yet. Analyze a document or sample and choose 'Save to My Files'.",
      emptySchemes: "No saved schemes yet. Bookmark any scheme from the Schemes tab to prepare its documents here.",
      openBtn: "Open",
      deleteBtn: "Delete",
      clearSessionBtn: "Clear Current Session",
      prepProgress: "Preparation progress",
      docTierRequired: "Required",
      docTierConditional: "Conditional",
      docTierOptional: "Optional",
      whyNeeded: "Why required",
      whereToGet: "Where to obtain",
      identifyWithScan: "Identify with Scan",
      shareChecklist: "Copy Checklist",
      copiedChecklist: "Checklist copied",
      identificationNote: "Note: Scanning helps identify what document you hold; only the issuing government office can officially verify authenticity.",
    },
    profile: {
      title: "Profile, Accessibility & Privacy",
      guestBadge: "Guest Session (No Registration Required)",
      guestDesc: "Use all SaathiLens features without creating an account. Preferences and saved checklists stay in your browser.",
      languageTitle: "App & Voice Language",
      accessibilityTitle: "Accessibility & Low-Bandwidth",
      largeText: "Large Text Mode",
      largeTextDesc: "Increases text size across all screens for easier reading.",
      highContrast: "High Contrast Mode",
      highContrastDesc: "Increases text and border contrast for outdoor daylight visibility.",
      reducedMotion: "Reduced Motion",
      reducedMotionDesc: "Minimizes screen transitions and animations.",
      lowBandwidth: "Low-Bandwidth Compression",
      lowBandwidthDesc: "Compresses scanned images further to save mobile data.",
      privacyTitle: "Privacy & Data Safeguards",
      privacyItems: [
        "Documents are processed server-side and never persisted on our server.",
        "Sensitive reference numbers are masked by default on screen.",
        "No API keys are ever exposed to the browser.",
        "You can delete saved local items or clear your session anytime.",
      ],
      clearAllData: "Delete All Saved Local Data",
      clearedConfirm: "All local session data cleared.",
      disclaimerTitle: "Independent Assistant Notice",
      disclaimerBody: "SaathiLens is an independent AI assistant. It is not affiliated with any government department. Final eligibility and approval are determined by the relevant government authority.",
    },
    saathi: {
      title: "Saathi — Voice & Chat Helper",
      subtitle: "Ask naturally in English, Hindi, or Marathi.",
      liveVoiceTab: "Live Voice & Camera",
      chatVoiceTab: "Voice & Text Chat",
      startLive: "Start Live Voice",
      stopLive: "Stop Live Voice",
      liveListening: "Listening… speak naturally",
      liveConnecting: "Connecting to live voice…",
      pushToTalk: "Hold or Tap to Speak",
      recordingStop: "Stop Recording",
      inputPlaceholder: "Type or speak your question...",
      sendBtn: "Send",
      editTranscriptHint: "You can edit the transcribed text before sending.",
      replayBtn: "Listen",
      stopSpeakBtn: "Stop",
      whyThisAnswer: "Why this answer?",
      askExamplesTitle: "Try asking:",
      examples: [
        "Am I eligible for PM-KISAN?",
        "Mujhe ye form kaise bharna hai?",
        "या योजनेसाठी मला कोणती कागदपत्रे लागतील?",
      ],
      micDenied: "Microphone permission was denied. You can type your question below instead.",
      contextActiveDoc: "Using active document context",
      contextActiveScheme: "Using active scheme context",
      handoffTitle: "Not confirmed in verified guidelines",
      handoffDesc: "Visit your nearest Common Service Centre (CSC) or official scheme office for confirmation.",
      findCsc: "Find Nearest CSC",
    },
    categories: {
      agriculture: "Agriculture",
      education: "Education",
      healthcare: "Healthcare",
      women_children: "Women & Children",
      senior_citizens: "Senior Citizens",
      employment: "Employment",
      housing: "Housing",
      financial_assistance: "Financial Assistance",
      small_businesses: "Small Businesses",
      social_security: "Social Security",
    },
    benefitTypes: {
      direct_assistance: "Direct Financial Assistance",
      loan: "Loan (Repayable Credit)",
      insurance: "Insurance Coverage",
      subsidy: "Subsidy",
      scholarship: "Scholarship",
      pension: "Pension Benefit",
    },
  },
  hi: {
    appName: "SaathiLens",
    tagline: "दस्तावेज़ समझें। अपने लाभ जानें।",
    nav: {
      home: "होम",
      schemes: "योजनाएं",
      scan: "स्कैन",
      files: "मेरी फाइलें",
      profile: "प्रोफ़ाइल",
    },
    header: {
      guestMode: "गेस्ट मोड",
      askSaathi: "साथी से पूछें",
    },
    home: {
      greeting: "नमस्ते, आज मैं आपकी क्या मदद कर सकता हूँ?",
      subGreeting: "कोई दस्तावेज़ स्कैन करें या सरकारी योजनाओं के बारे में पूछें।",
      scanCardTitle: "कोई भी सरकारी नोटिस या फॉर्म स्कैन करें",
      scanCardDesc: "सरल भाषा में मतलब, अंतिम तिथि और जरूरी कदम तुरंत समझें।",
      scanBtn: "दस्तावेज़ स्कैन करें",
      uploadBtn: "PDF या फोटो अपलोड करें",
      voiceBtn: "बोलकर पूछें",
      quickActionsTitle: "त्वरित सहायता",
      qaFindSchemes: "मेरे लिए योजनाएं खोजें",
      qaCheckEligibility: "पात्रता जांचें",
      qaUnderstandNotice: "नोटिस समझें",
      qaDocsNeeded: "जरूरी दस्तावेज़",
      trySampleTitle: "नमुना दस्तावेज़ आज़माएं",
      trySampleBtn: "नमुना दस्तावेज़ देखें",
      continueTitle: "जहाँ आपने छोड़ा था वहाँ से जारी रखें",
      recommendedTitle: "सत्यापित सरकारी योजनाएं",
      recentTitle: "हाल ही में स्कैन किए गए दस्तावेज़",
      noRecentTitle: "अभी कोई स्कैन किया हुआ दस्तावेज़ नहीं है",
      noRecentDesc: "SaathiLens कैसे काम करता है यह देखने के लिए कोई नोटिस स्कैन करें, PDF अपलोड करें, या नीचे दिए गए 5 सिंथेटिक नमुना दस्तावेज़ों में से एक खोलें।",
      sampleBadge: "सिंथेटिक नमुना · काल्पनिक डेटा",
      resumeBtn: "खोलें",
    },
    scanner: {
      title: "स्मार्ट दस्तावेज़ स्कैनर",
      subtitle: "अच्छी रोशनी में पूरा पेज फ्रेम के अंदर रखें।",
      startCamera: "कैमरा चालू करें",
      switchCamera: "कैमरा बदलें",
      captureBtn: "फोटो खींचें",
      uploadBtn: "PDF / फोटो चुनें",
      retakeBtn: "दोबारा लें",
      rotateBtn: "90° घुमाएं",
      addPageBtn: "एक और पेज जोड़ें",
      analyzeBtn: "दस्तावेज़ समझें",
      trySampleBtn: "नमुना दस्तावेज़ आज़माएं",
      pagesQueued: "पेज तैयार हैं",
      qualityGood: "फोटो की स्पष्टता और रोशनी ठीक है।",
      qualityBlurry: "दस्तावेज़ धुंधला है — फोन स्थिर रखें।",
      qualityDark: "रोशनी कम है — उजाले वाली जगह पर जाएं।",
      qualityBright: "बहुत अधिक चमक है — कागज़ को थोड़ा तिरछा करें।",
      qualitySmall: "थोड़ा पास लाएं या साफ फोटो अपलोड करें।",
      cameraDenied: "कैमरा अनुमति नहीं मिली या कैमरा उपलब्ध नहीं है",
      cameraDeniedDesc: "आप अपने फोन से PDF या फोटो अपलोड कर सकते हैं, या नमुना दस्तावेज़ आज़मा सकते हैं।",
      consentTitle: "दस्तावेज़ पढ़ने से पहले",
      consentBody: "सरल भाषा में समझाने के लिए आपका दस्तावेज़ सुरक्षित रूप से हमारे सर्वर और Google Gemini पर भेजा जाता है। सर्वर पर कोई कच्ची फाइल सेव नहीं होती।",
      consentCheckbox: "मैं समझता/समझती हूँ और इस दस्तावेज़ का विश्लेषण करना चाहता/चाहती हूँ।",
      stages: [
        "आपका दस्तावेज़ पढ़ा जा रहा है",
        "जानकारी को समझा जा रहा है",
        "महत्वपूर्ण विवरण जांचे जा रहे हैं",
        "संबंधित मार्गदर्शन खोजा जा रहा है",
        "आपकी सरल व्याख्या तैयार हो रही है",
      ],
      offlineFallbackTitle: "लाइव AI विश्लेषण अभी उपलब्ध नहीं है",
      offlineFallbackDesc: "सर्वर API कुंजी सक्रिय नहीं है या कोटा पूरा हो गया है। आप स्पष्ट रूप से चिह्नित ऑफ़लाइन डेमो नमुना खोल सकते हैं।",
      useOfflineSampleBtn: "ऑफ़लाइन डेमो नमुना खोलें",
      unsupportedFile: "असमर्थित फाइल प्रकार या आकार। कृपया 8 MB से कम की JPEG, PNG, WebP या PDF चुनें।",
    },
    docIntel: {
      backBtn: "स्कैनर पर लौटें",
      demoBanner: "ऑफ़लाइन डेमो नमुना (पूर्व-सत्यापित काल्पनिक डेटा — लाइव AI उत्तर नहीं)",
      liveBanner: "लाइव Gemini विश्लेषण · सत्यापित दिशानिर्देशों पर आधारित",
      fiveQTitle: "मुख्य बातें एक नज़र में",
      q1: "1. यह दस्तावेज़ क्या है?",
      q2: "2. यह मुझे क्यों मिला?",
      q3: "3. मुझे क्या करना होगा?",
      q4: "4. मुझे यह कब तक करना है?",
      q5: "5. अगर मैंने इसे अनदेखा किया तो क्या होगा?",
      overviewTitle: "दस्तावेज़ का सारांश",
      docType: "दस्तावेज़ का प्रकार",
      authority: "जारी करने वाला कार्यालय",
      docDate: "दस्तावेज़ की तारीख",
      refNumber: "संदर्भ संख्या",
      detectedLang: "दस्तावेज़ की भाषा",
      selectedLang: "व्याख्या की भाषा",
      revealRef: "दिखाएं",
      hideRef: "छिपाएं",
      plainTitle: "सरल शब्दों में समझें",
      listenBtn: "व्याख्या सुनें",
      stopListenBtn: "सुनना बंद करें",
      replayBtn: "दोबारा सुनें",
      importantTitle: "महत्वपूर्ण जानकारी",
      dueDates: "देय तिथियाँ",
      amounts: "राशि / भुगतान",
      deadlines: "आवेदन की अंतिम तिथि",
      reqDocs: "आवश्यक दस्तावेज़",
      contacts: "संपर्क / पोर्टल विवरण",
      department: "सरकारी विभाग",
      eligibility: "पात्रता शर्तें",
      penalties: "जुर्माना / परिणाम",
      nothingFound: "दस्तावेज़ में उल्लेखित नहीं",
      unreadableTitle: "अस्पष्ट या अनुपस्थित विवरण",
      nextStepsTitle: "आगे क्या करें (चेकलिस्ट)",
      formTitle: "फॉर्म भरने में सहायता",
      formSubtitle: "हर कॉलम का सरल अर्थ। SaathiLens कभी भी अपने आप फॉर्म जमा नहीं करता या गलत जानकारी नहीं बनाता।",
      mandatory: "अनिवार्य",
      optional: "वैकल्पिक",
      askAboutField: "इस कॉलम के बारे में साथी से पूछें",
      evidenceTitle: "स्रोत प्रमाण (यह उत्तर क्यों?)",
      whyAnswerTitle: "दस्तावेज़ के अंश और आधिकारिक लिंक देखें",
      sourceUploaded: "अपलोड किए गए दस्तावेज़ से",
      sourceGuideline: "आधिकारिक योजना दिशानिर्देशों से",
      sourceGuidance: "सामान्य मार्गदर्शक जानकारी",
      relatedSchemesTitle: "संबंधित सरकारी योजनाएं",
      saveToFiles: "मेरी फाइलों में सेव करें",
      savedToFiles: "मेरी फाइलों में सेव है",
      askSaathiDoc: "इस दस्तावेज़ के बारे में साथी से पूछें",
      disclaimer: "SaathiLens एक स्वतंत्र AI सहायक है। अंतिम पात्रता और स्वीकृति संबंधित सरकारी प्राधिकरण द्वारा तय की जाती है।",
    },
    schemes: {
      title: "सरकारी योजनाएं",
      subtitle: "आधिकारिक लिंक के साथ सत्यापित केंद्र और महाराष्ट्र कल्याणकारी योजनाएं।",
      searchPlaceholder: "खोजें: 'महाराष्ट्र में किसान', 'पिता 65 वर्ष के हैं', 'छात्रवृत्ति'...",
      findForMeBtn: "मेरे लिए योजनाएं खोजें",
      allCategories: "सभी श्रेणियाँ",
      allLevels: "सभी स्तर",
      central: "केंद्र सरकार",
      state: "राज्य सरकार",
      allBenefits: "सभी लाभ प्रकार",
      allStates: "पूरा भारत + महाराष्ट्र",
      noResults: "आपके फ़िल्टर से कोई सत्यापित योजना नहीं मिली। फ़िल्टर हटाएं या साथी से पूछें।",
      verifiedLabel: "सत्यापित आधिकारिक स्रोत",
      lastVerified: "अंतिम सत्यापन",
      viewDetails: "विवरण देखें",
      checkEligibility: "मेरी पात्रता जांचें",
      listenScheme: "इस योजना को सुनें",
      viewDocs: "आवश्यक दस्तावेज़ देखें",
      applyOfficial: "आधिकारिक पोर्टल पर आवेदन करें",
      askSaathi: "साथी से पूछें",
      saveScheme: "योजना सेव करें",
      savedScheme: "सेव की गई",
      eligibilityTitle: "पात्रता की शर्तें",
      exclusionsTitle: "प्रमुख अपवर्जन (कौन पात्र नहीं)",
      processTitle: "आवेदन की प्रक्रिया",
      docsTitle: "आवश्यक दस्तावेज़",
      sourceTitle: "आधिकारिक स्रोत व सत्यापन",
      disclaimer: "SaathiLens एक स्वतंत्र AI सहायक है। अंतिम पात्रता और स्वीकृति संबंधित सरकारी प्राधिकरण द्वारा तय की जाती है।",
      loanWarning: "यह ब्याज सहित चुकाने वाला ऋण है, मुफ्त नकद सहायता नहीं।",
      insuranceWarning: "यह अस्पताल इलाज के लिए स्वास्थ्य बीमा कवर है, मुफ्त नकद राशि नहीं।",
    },
    eligibility: {
      title: "पात्रता जांच",
      stepOf: "प्रश्न",
      yes: "हाँ",
      no: "नहीं",
      dontKnow: "मुझे नहीं पता",
      skip: "छोड़ें",
      next: "आगे",
      back: "पीछे",
      seeResult: "परिणाम देखें",
      restart: "फिर से जांचें",
      outcomes: {
        potentially_eligible: "संभावित रूप से पात्र",
        does_not_meet: "बताई गई शर्तों पर खरा नहीं उतरता",
        more_info_required: "अधिक जानकारी आवश्यक",
        official_verification_required: "आधिकारिक सत्यापन आवश्यक",
      },
      passed: "शर्त पूरी हुई",
      failed: "शर्त पूरी नहीं हुई",
      unknown: "पुष्टि आवश्यक",
      openChecklist: "दस्तावेज़ चेकलिस्ट खोलें",
      matcherTitle: "मेरे लिए योजनाएं खोजें",
      matcherDesc: "कुछ आसान सवालों के जवाब दें और पारदर्शी सरकारी नियमों के आधार पर योजनाएं देखें।",
      strongMatches: "प्रबल संभावित योजनाएं",
      needsInfoMatches: "अतिरिक्त जानकारी वाली योजनाएं",
      passedReasons: "मेल खाने वाली शर्तें",
      needsConfirm: "पुष्टि बाकी है",
      recalculate: "बदलें और फिर जांचें",
    },
    files: {
      title: "मेरी फाइलें व चेकलिस्ट",
      subtitle: "इस डिवाइस पर सेव किए गए विश्लेषण, योजनाएं और दस्तावेज़ तैयारी चेकलिस्ट।",
      tabDocs: "सेव दस्तावेज़",
      tabSavedSchemes: "सेव योजनाएं",
      tabChecklists: "दस्तावेज़ चेकलिस्ट",
      emptyDocs: "इस डिवाइस पर अभी कोई दस्तावेज़ सेव नहीं है। विश्लेषण करने के बाद 'मेरी फाइलों में सेव करें' दबाएं।",
      emptySchemes: "अभी कोई योजना सेव नहीं है। दस्तावेज़ तैयारी के लिए किसी योजना को सेव करें।",
      openBtn: "खोलें",
      deleteBtn: "हटाएं",
      clearSessionBtn: "वर्तमान सत्र साफ़ करें",
      prepProgress: "तैयारी प्रगति",
      docTierRequired: "अनिवार्य",
      docTierConditional: "शर्त अनुसार",
      docTierOptional: "वैकल्पिक",
      whyNeeded: "क्यों जरूरी है",
      whereToGet: "कहाँ से प्राप्त करें",
      identifyWithScan: "स्कैन से पहचानें",
      shareChecklist: "चेकलिस्ट कॉपी करें",
      copiedChecklist: "चेकलिस्ट कॉपी हुई",
      identificationNote: "नोट: स्कैन केवल दस्तावेज़ की पहचान करने में मदद करता है; आधिकारिक सत्यापन केवल संबंधित सरकारी कार्यालय ही करता है।",
    },
    profile: {
      title: "प्रोफ़ाइल, सुगमता और गोपनीयता",
      guestBadge: "गेस्ट सत्र (पंजीकरण की आवश्यकता नहीं)",
      guestDesc: "बिना खाता बनाए सभी सुविधाओं का उपयोग करें। आपकी प्राथमिकताएं और चेकलिस्ट आपके ब्राउज़र में रहती हैं।",
      languageTitle: "ऐप और आवाज़ की भाषा",
      accessibilityTitle: "सुगमता और कम डेटा मोड",
      largeText: "बड़ा टेक्स्ट मोड",
      largeTextDesc: "आसानी से पढ़ने के लिए सभी स्क्रीन पर अक्षर बड़े करें।",
      highContrast: "उच्च कंट्रास्ट मोड",
      highContrastDesc: "धूप में स्पष्ट दिखने के लिए गहरा टेक्स्ट और बॉर्डर।",
      reducedMotion: "कम एनीमेशन मोड",
      reducedMotionDesc: "स्क्रीन हिलने और एनीमेशन को कम करता है।",
      lowBandwidth: "कम डेटा इमेज संपीड़न",
      lowBandwidthDesc: "मोबाइल डेटा बचाने के लिए स्कैन फोटो का आकार कम करता है।",
      privacyTitle: "गोपनीयता और सुरक्षा",
      privacyItems: [
        "दस्तावेज़ सर्वर पर संसाधित होते हैं और कभी सर्वर पर सेव नहीं किए जाते।",
        "संवेदनशील संदर्भ संख्याएं स्क्रीन पर डिफ़ॉल्ट रूप से छिपी रहती हैं।",
        "कोई भी API कुंजी ब्राउज़र में नहीं भेजी जाती।",
        "आप कभी भी अपना स्थानीय डेटा हटा सकते हैं।",
      ],
      clearAllData: "सभी सेव किया गया स्थानीय डेटा हटाएं",
      clearedConfirm: "सभी स्थानीय डेटा हटा दिया गया।",
      disclaimerTitle: "स्वतंत्र सहायक सूचना",
      disclaimerBody: "SaathiLens एक स्वतंत्र AI सहायक है। यह किसी सरकारी विभाग से संबद्ध नहीं है। अंतिम पात्रता और स्वीकृति संबंधित सरकारी प्राधिकरण द्वारा तय की जाती है।",
    },
    saathi: {
      title: "साथी — आवाज़ और चैट सहायक",
      subtitle: "हिन्दी, मराठी या अंग्रेजी में सहजता से पूछें।",
      liveVoiceTab: "लाइव आवाज़ व कैमरा",
      chatVoiceTab: "आवाज़ और टेक्स्ट चैट",
      startLive: "लाइव आवाज़ शुरू करें",
      stopLive: "लाइव आवाज़ बंद करें",
      liveListening: "सुन रहा हूँ… कृपया बोलें",
      liveConnecting: "लाइव आवाज़ से जुड़ रहा है…",
      pushToTalk: "बोलने के लिए दबाएं",
      recordingStop: "रिकॉर्डिंग रोकें",
      inputPlaceholder: "अपना सवाल लिखें या बोलें...",
      sendBtn: "भेजें",
      editTranscriptHint: "भेजने से पहले आप लिखे गए टेक्स्ट को सुधार सकते हैं।",
      replayBtn: "सुनें",
      stopSpeakBtn: "रोकें",
      whyThisAnswer: "यह उत्तर क्यों?",
      askExamplesTitle: "पूछकर देखें:",
      examples: [
        "क्या मैं PM-KISAN के लिए पात्र हूँ?",
        "मुझे ये फॉर्म कैसे भरना है?",
        "या योजनेसाठी मला कोणती कागदपत्रे लागतील?",
      ],
      micDenied: "माइक्रोफ़ोन की अनुमति नहीं मिली। आप नीचे अपना सवाल टाइप कर सकते हैं।",
      contextActiveDoc: "सक्रिय दस्तावेज़ के संदर्भ में",
      contextActiveScheme: "सक्रिय योजना के संदर्भ में",
      handoffTitle: "उपलब्ध दिशानिर्देशों से पुष्टि नहीं हो सकी",
      handoffDesc: "सटीक पुष्टि के लिए अपने नजदीकी CSC या सरकारी कार्यालय में मानव सहायक से पूछें।",
      findCsc: "नजदीकी CSC खोजें",
    },
    categories: {
      agriculture: "कृषि",
      education: "शिक्षा",
      healthcare: "स्वास्थ्य सेवा",
      women_children: "महिला एवं बाल",
      senior_citizens: "वरिष्ठ नागरिक",
      employment: "रोज़गार",
      housing: "आवास",
      financial_assistance: "आर्थिक सहायता",
      small_businesses: "लघु व्यवसाय",
      social_security: "सामाजिक सुरक्षा",
    },
    benefitTypes: {
      direct_assistance: "सीधी आर्थिक सहायता",
      loan: "ऋण (वापस करने योग्य लोन)",
      insurance: "बीमा सुरक्षा",
      subsidy: "सब्सिडी",
      scholarship: "छात्रवृत्ति",
      pension: "पेंशन लाभ",
    },
  },
  mr: {
    appName: "SaathiLens",
    tagline: "कागदपत्रे समजून घ्या. तुमचे लाभ ओळखा.",
    nav: {
      home: "होम",
      schemes: "योजना",
      scan: "स्कॅन",
      files: "माझ्या फाइल्स",
      profile: "प्रोफाइल",
    },
    header: {
      guestMode: "गेस्ट मोड",
      askSaathi: "साथीला विचारा",
    },
    home: {
      greeting: "नमस्कार, आज मी तुम्हाला कशी मदत करू?",
      subGreeting: "कागदपत्र स्कॅन करा किंवा सरकारी योजनांबद्दल विचारा.",
      scanCardTitle: "कोणतेही शासकीय पत्र किंवा फॉर्म स्कॅन करा",
      scanCardDesc: "कागदपत्राचा अर्थ, अंतिम तारीख आणि पुढील पावले सोप्या मराठीत समजून घ्या.",
      scanBtn: "कागदपत्र स्कॅन करा",
      uploadBtn: "PDF किंवा फोटो अपलोड करा",
      voiceBtn: "बोलून विचारा",
      quickActionsTitle: "झटपट मदत",
      qaFindSchemes: "माझ्यासाठी योजना शोधा",
      qaCheckEligibility: "पात्रता तपासा",
      qaUnderstandNotice: "नोटीस समजून घ्या",
      qaDocsNeeded: "आवश्यक कागदपत्रे",
      trySampleTitle: "नमुना कागदपत्र तपासून पहा",
      trySampleBtn: "नमुना कागदपत्र पहा",
      continueTitle: "जिथे थांबला होता तेथून पुढे सुरू करा",
      recommendedTitle: "पडताळलेल्या शासकीय योजना",
      recentTitle: "नुकतीच स्कॅन केलेली कागदपत्रे",
      noRecentTitle: "अजून कोणतेही स्कॅन केलेले कागदपत्र नाही",
      noRecentDesc: "SaathiLens कसे काम करते हे पाहण्यासाठी नोटीस स्कॅन करा, PDF अपलोड करा किंवा खालील ५ नमुना कागदपत्रांपैकी एक उघडा.",
      sampleBadge: "नमुना कागदपत्र · काल्पनिक माहिती",
      resumeBtn: "उघडा",
    },
    scanner: {
      title: "स्मार्ट कागदपत्र स्कॅनर",
      subtitle: "चांगल्या उजेडात संपूर्ण पान चौकटीत धरा.",
      startCamera: "कॅमेरा सुरू करा",
      switchCamera: "कॅमेरा बदला",
      captureBtn: "फोटो घ्या",
      uploadBtn: "PDF / फोटो निवडा",
      retakeBtn: "पुन्हा घ्या",
      rotateBtn: "90° फिरवा",
      addPageBtn: "आणखी पान जोडा",
      analyzeBtn: "कागदपत्र समजून घ्या",
      trySampleBtn: "नमुना कागदपत्र तपासा",
      pagesQueued: "पाने तयार आहेत",
      qualityGood: "फोटोचा फोकस आणि उजेड योग्य आहे.",
      qualityBlurry: "कागदपत्र अंधूक दिसत आहे — फोन स्थिर धरा.",
      qualityDark: "उजेड कमी आहे — थोड्या प्रकाशमान जागेत या.",
      qualityBright: "जास्त चमक येत आहे — कागद थोडा तिरका धरा.",
      qualitySmall: "थोड्या जवळून किंवा स्पष्ट फोटो घ्या.",
      cameraDenied: "कॅमेरा परवानगी नाकारली किंवा उपलब्ध नाही",
      cameraDeniedDesc: "तुम्ही फोनवरून PDF किंवा फोटो अपलोड करू शकता, किंवा नमुना कागदपत्र वापरू शकता.",
      consentTitle: "कागदपत्र वाचण्यापूर्वी",
      consentBody: "तुमच्या भाषेत समजावून सांगण्यासाठी अपलोड केलेला फोटो किंवा PDF सुरक्षितपणे आमच्या सर्व्हरवर आणि Google Gemini कडे पाठवला जातो. सर्व्हरवर कोणतीही फाइल जतन केली जात नाही.",
      consentCheckbox: "मला समजले आहे आणि हे कागदपत्र तपासायचे आहे.",
      stages: [
        "तुमचे कागदपत्र वाचले जात आहे",
        "माहिती समजून घेतली जात आहे",
        "महत्त्वाचे तपशील तपासले जात आहेत",
        "संबंधित शासकीय मार्गदर्शन शोधले जात आहे",
        "तुमच्यासाठी सोपे स्पष्टीकरण तयार होत आहे",
      ],
      offlineFallbackTitle: "थेट AI विश्लेषण सध्या उपलब्ध नाही",
      offlineFallbackDesc: "सर्व्हर API की सक्रिय नाही किंवा मर्यादा पूर्ण झाली आहे. तुम्ही स्पष्टपणे नमूद केलेला ऑफलाइन डेमो नमुना पाहू शकता.",
      useOfflineSampleBtn: "ऑफलाइन डेमो नमुना उघडा",
      unsupportedFile: "अवैध फाइल प्रकार किंवा आकार. कृपया 8 MB पेक्षा कमी JPEG, PNG, WebP किंवा PDF निवडा.",
    },
    docIntel: {
      backBtn: "स्कॅनरकडे परत जा",
      demoBanner: "ऑफलाइन डेमो नमुना (पूर्व-तपासलेली काल्पनिक माहिती — थेट AI उत्तर नाही)",
      liveBanner: "थेट Gemini विश्लेषण · अधिकृत मार्गदर्शक तत्वांवर आधारित",
      fiveQTitle: "पाच महत्त्वाची उत्तरे एका नजरेत",
      q1: "1. हे कागदपत्र काय आहे?",
      q2: "2. हे मला का मिळाले आहे?",
      q3: "3. मला काय करावे लागेल?",
      q4: "4. मला हे कधीपर्यंत करायचे आहे?",
      q5: "5. दुर्लक्ष केल्यास काय होईल?",
      overviewTitle: "कागदपत्राचा सारांश",
      docType: "कागदपत्राचा प्रकार",
      authority: "जारी करणारे कार्यालय",
      docDate: "कागदपत्राची तारीख",
      refNumber: "संदर्भ क्रमांक",
      detectedLang: "कागदपत्राची भाषा",
      selectedLang: "स्पष्टीकरणाची भाषा",
      revealRef: "दाखवा",
      hideRef: "लपवा",
      plainTitle: "सोप्या भाषेत स्पष्टीकरण",
      listenBtn: "स्पष्टीकरण ऐका",
      stopListenBtn: "ऐकणे थांबवा",
      replayBtn: "पुन्हा ऐका",
      importantTitle: "महत्त्वाची माहिती",
      dueDates: "देय तारखा",
      amounts: "रक्कम / लाभ",
      deadlines: "अर्जाची अंतिम मुदत",
      reqDocs: "आवश्यक कागदपत्रे",
      contacts: "संपर्क / पोर्टल माहिती",
      department: "शासकीय विभाग",
      eligibility: "पात्रता अटी",
      penalties: "दंड / परिणाम",
      nothingFound: "कागदपत्रात नमूद नाही",
      unreadableTitle: "न वाचता येणारी किंवा गहाळ माहिती",
      nextStepsTitle: "पुढे काय करावे (कृती यादी)",
      formTitle: "अर्ज भरण्यासाठी मदत",
      formSubtitle: "प्रत्येक रकान्याचा सोपा अर्थ. SaathiLens स्वतःहून अर्ज सबमिट करत नाही किंवा माहिती तयार करत नाही.",
      mandatory: "बंधनकारक",
      optional: "ऐच्छिक",
      askAboutField: "या रकान्याबद्दल साथीला विचारा",
      evidenceTitle: "स्रोत पुरावा (हे उत्तर का?)",
      whyAnswerTitle: "मूळ कागदपत्रातील उतारे व अधिकृत दुवे पहा",
      sourceUploaded: "अपलोड केलेल्या कागदपत्रातून",
      sourceGuideline: "अधिकृत योजना नियमावलीतून",
      sourceGuidance: "सामान्य मार्गदर्शक माहिती",
      relatedSchemesTitle: "संबंधित शासकीय योजना",
      saveToFiles: "माझ्या फाइल्समध्ये जतन करा",
      savedToFiles: "माझ्या फाइल्समध्ये जतन केले",
      askSaathiDoc: "या कागदपत्राबद्दल साथीला विचारा",
      disclaimer: "SaathiLens हा स्वतंत्र AI मदतनीस आहे. अंतिम पात्रता व मंजुरी संबंधित शासकीय प्राधिकरणाद्वारे निश्चित केली जाते.",
    },
    schemes: {
      title: "शासकीय योजना",
      subtitle: "अधिकृत दुव्यांसह पडताळलेल्या केंद्र व महाराष्ट्र राज्य योजना.",
      searchPlaceholder: "शोधा: 'महाराष्ट्रातील शेतकरी', 'मला शिष्यवृत्ती हवी आहे', 'व्यवसाय कर्ज'...",
      findForMeBtn: "माझ्यासाठी योजना शोधा",
      allCategories: "सर्व श्रेणी",
      allLevels: "सर्व स्तर",
      central: "केंद्र शासन",
      state: "राज्य शासन",
      allBenefits: "सर्व लाभ प्रकार",
      allStates: "संपूर्ण भारत + महाराष्ट्र",
      noResults: "तुमच्या निवडीशी जुळणारी पडताळलेली योजना सापडली नाही.",
      verifiedLabel: "पडताळलेला अधिकृत स्रोत",
      lastVerified: "शेवटची पडताळणी",
      viewDetails: "तपशील पहा",
      checkEligibility: "माझी पात्रता तपासा",
      listenScheme: "ही योजना ऐका",
      viewDocs: "आवश्यक कागदपत्रे पहा",
      applyOfficial: "अधिकृत पोर्टलवर अर्ज करा",
      askSaathi: "साथीला विचारा",
      saveScheme: "योजना जतन करा",
      savedScheme: "जतन केले",
      eligibilityTitle: "पात्रता अटी",
      exclusionsTitle: "प्रमुख अपवाद (कोण पात्र नाही)",
      processTitle: "अर्ज करण्याची पद्धत",
      docsTitle: "आवश्यक कागदपत्रे",
      sourceTitle: "अधिकृत स्रोत व पडताळणी",
      disclaimer: "SaathiLens हा स्वतंत्र AI मदतनीस आहे. अंतिम पात्रता व मंजुरी संबंधित शासकीय प्राधिकरणाद्वारे निश्चित केली जाते.",
      loanWarning: "हे व्याजासह परतफेड करायचे कर्ज आहे, मोफत रोख अनुदान नाही.",
      insuranceWarning: "हे रुग्णालयातील उपचारांसाठी आरोग्य विमा संरक्षण आहे, थेट रोख रक्कम नाही.",
    },
    eligibility: {
      title: "पात्रता तपासणी",
      stepOf: "प्रश्न",
      yes: "होय",
      no: "नाही",
      dontKnow: "मला माहित नाही",
      skip: "वगळा",
      next: "पुढे",
      back: "मागे",
      seeResult: "निकाल पहा",
      restart: "पुन्हा तपासा",
      outcomes: {
        potentially_eligible: "संभाव्य पात्र",
        does_not_meet: "नमूद अटी पूर्ण होत नाहीत",
        more_info_required: "अधिक माहिती आवश्यक",
        official_verification_required: "अधिकृत पडताळणी आवश्यक",
      },
      passed: "अट पूर्ण झाली",
      failed: "अट पूर्ण झाली नाही",
      unknown: "खात्री करणे बाकी",
      openChecklist: "कागदपत्र चेकलिस्ट उघडा",
      matcherTitle: "माझ्यासाठी योजना शोधा",
      matcherDesc: "काही सोप्या प्रश्नांची उत्तरे द्या आणि अधिकृत नियमांनुसार योग्य योजना पहा.",
      strongMatches: "उत्तम जुळणाऱ्या योजना",
      needsInfoMatches: "अधिक माहिती लागणाऱ्या योजना",
      passedReasons: "जुळलेले निकष",
      needsConfirm: "तपासणे बाकी",
      recalculate: "बदला आणि पुन्हा तपासा",
    },
    files: {
      title: "माझ्या फाइल्स आणि चेकलिस्ट",
      subtitle: "या डिव्हाइसवर जतन केलेले विश्लेषण, योजना आणि कागदपत्र तयारीची यादी.",
      tabDocs: "जतन कागदपत्रे",
      tabSavedSchemes: "जतन योजना",
      tabChecklists: "कागदपत्र चेकलिस्ट",
      emptyDocs: "अजून कोणतेही कागदपत्र जतन केलेले नाही. तपासणीनंतर 'माझ्या फाइल्समध्ये जतन करा' दाबा.",
      emptySchemes: "अजून कोणतीही योजना जतन केलेली नाही.",
      openBtn: "उघडा",
      deleteBtn: "हटवा",
      clearSessionBtn: "चालू सत्र साफ करा",
      prepProgress: "तयारी प्रगती",
      docTierRequired: "बंधनकारक",
      docTierConditional: "अटीनुसार",
      docTierOptional: "ऐच्छिक",
      whyNeeded: "का आवश्यक आहे",
      whereToGet: "कोठे मिळेल",
      identifyWithScan: "स्कॅनने ओळखा",
      shareChecklist: "यादी कॉपी करा",
      copiedChecklist: "यादी कॉपी झाली",
      identificationNote: "टीप: स्कॅनिंगमुळे कागदपत्र ओळखण्यास मदत होते; अधिकृत सत्यता पडताळणी केवळ संबंधित शासकीय कार्यालयच करू शकते.",
    },
    profile: {
      title: "प्रोफाइल, सुलभता व गोपनीयता",
      guestBadge: "गेस्ट सत्र (नोंदणीची गरज नाही)",
      guestDesc: "खाते न उघडता सर्व सुविधा वापरा. तुमची माहिती फक्त तुमच्या ब्राउझरमध्ये राहते.",
      languageTitle: "अॅप आणि आवाजाची भाषा",
      accessibilityTitle: "सुलभता आणि कमी डेटा मोड",
      largeText: "मोठा मजकूर मोड",
      largeTextDesc: "वाचण्यास सोपे जाण्यासाठी सर्व अक्षरे मोठी करा.",
      highContrast: "उच्च कॉन्ट्रास्ट मोड",
      highContrastDesc: "उन्हात स्पष्ट दिसण्यासाठी गडद रंग व कडा.",
      reducedMotion: "कमी अ‍ॅनिमेशन मोड",
      reducedMotionDesc: "स्क्रीनवरील हालचाल व अ‍ॅनिमेशन कमी करते.",
      lowBandwidth: "कमी डेटा इमेज संपीडन",
      lowBandwidthDesc: "मोबाईल डेटा वाचवण्यासाठी फोटोचा आकार लहान ठेवते.",
      privacyTitle: "गोपनीयता आणि सुरक्षितता",
      privacyItems: [
        "कागदपत्रे सर्व्हरवर तपासली जातात व कधीही सर्व्हरवर जतन केली जात नाहीत.",
        "संदर्भ क्रमांक व संवेदनशील अंक स्क्रीनवर लपवलेले असतात.",
        "कोणतीही API की ब्राउझरमध्ये पाठवली जात नाही.",
        "तुम्ही जतन केलेली स्थानिक माहिती कधीही हटवू शकता.",
      ],
      clearAllData: "सर्व जतन केलेला स्थानिक डेटा हटवा",
      clearedConfirm: "सर्व स्थानिक डेटा साफ केला.",
      disclaimerTitle: "स्वतंत्र मदतनीस सूचना",
      disclaimerBody: "SaathiLens हा स्वतंत्र AI मदतनीस आहे. त्याचा कोणत्याही शासकीय विभागाशी संबंध नाही. अंतिम पात्रता व मंजुरी संबंधित शासकीय प्राधिकरणाद्वारे निश्चित केली जाते.",
    },
    saathi: {
      title: "साथी — आवाज व चॅट मदतनीस",
      subtitle: "मराठी, हिंदी किंवा इंग्रजीत सहज विचारा.",
      liveVoiceTab: "थेट आवाज व कॅमेरा",
      chatVoiceTab: "आवाज व मजकूर चॅट",
      startLive: "थेट आवाज सुरू करा",
      stopLive: "थेट आवाज बंद करा",
      liveListening: "ऐकत आहे… कृपया बोला",
      liveConnecting: "थेट आवाजाशी जोडत आहे…",
      pushToTalk: "बोलण्यासाठी दाबा",
      recordingStop: "रेकॉर्डिंग थांबवा",
      inputPlaceholder: "तुमचा प्रश्न लिहा किंवा बोला...",
      sendBtn: "पाठवा",
      editTranscriptHint: "पाठवण्यापूर्वी तुम्ही लिहिलेला मजकूर दुरुस्त करू शकता.",
      replayBtn: "ऐका",
      stopSpeakBtn: "थांबवा",
      whyThisAnswer: "हे उत्तर का?",
      askExamplesTitle: "असे विचारून पहा:",
      examples: [
        "या योजनेसाठी मला कोणती कागदपत्रे लागतील?",
        "क्या मैं PM-KISAN के लिए पात्र हूँ?",
        "Am I eligible for this scheme?",
      ],
      micDenied: "मायक्रोफोन परवानगी नाकारली आहे. तुम्ही खाली तुमचा प्रश्न टाइप करू शकता.",
      contextActiveDoc: "सध्याच्या कागदपत्राच्या संदर्भासह",
      contextActiveScheme: "सध्याच्या योजनेच्या संदर्भासह",
      handoffTitle: "उपलब्ध मार्गदर्शक तत्वांवरून खात्री होऊ शकली नाही",
      handoffDesc: "अचूक माहितीसाठी जवळच्या CSC केंद्रात किंवा शासकीय कार्यालयात मदत घ्या.",
      findCsc: "जवळचे CSC शोधा",
    },
    categories: {
      agriculture: "कृषी",
      education: "शिक्षण",
      healthcare: "आरोग्य",
      women_children: "महिला व बाल",
      senior_citizens: "ज्येष्ठ नागरिक",
      employment: "रोजगार",
      housing: "गृहनिर्माण",
      financial_assistance: "आर्थिक मदत",
      small_businesses: "लघु व्यवसाय",
      social_security: "सामाजिक सुरक्षा",
    },
    benefitTypes: {
      direct_assistance: "थेट आर्थिक मदत",
      loan: "कर्ज (परतफेड करण्यायोग्य)",
      insurance: "आरोग्य विमा संरक्षण",
      subsidy: "अनुदान (सब्सिडी)",
      scholarship: "शिष्यवृत्ती",
      pension: "पेन्शन लाभ",
    },
  },
};
