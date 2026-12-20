(() => {
  "use strict";

  const ICONS = window.SaathiIcons;
  const I18N = window.SaathiI18n;

  // Enable async Google Fonts without blocking initial render
  const gf = document.getElementById("gfontsLink");
  if (gf) gf.media = "all";

  const CATEGORIES = [
    "all",
    "agriculture",
    "education",
    "healthcare",
    "women_and_children",
    "senior_citizens",
    "employment",
    "housing",
    "financial_assistance",
    "small_businesses",
    "social_security",
  ];

  const BENEFIT_TYPES = [
    "all",
    "direct_financial_assistance",
    "loan",
    "insurance_coverage",
    "subsidy",
    "scholarship",
    "pension",
  ];

  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJsonStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  const prefs = loadJsonStorage("saathilens_prefs", {});

  const state = {
    lang: prefs.lang || "en",
    largeText: Boolean(prefs.largeText),
    lowBandwidth: prefs.lowBandwidth !== undefined ? Boolean(prefs.lowBandwidth) : true,
    userState: prefs.userState || "",
    userOccupation: prefs.userOccupation || "",
    currentView: "home",
    viewHistory: [],
    schemes: loadJsonStorage("saathilens_cached_schemes", []),
    samples: [],
    savedSchemeIds: loadJsonStorage("saathilens_saved_schemes", []),
    scannedDocs: [], // Session-only; never persisted without consent
    activeDocId: null,
    activeSchemeId: null,
    // Schemes filters
    schemeQuery: "",
    schemeCategory: "all",
    schemeLevel: "all",
    schemeBenefit: "all",
    showFilters: false,
    showMatcher: false,
    matcherProfile: {
      state: prefs.userState || "Maharashtra",
      age: "",
      gender: "",
      occupation: prefs.userOccupation || "",
      income_inr: "",
      owns_land: "",
      has_ration_card: "",
      tax_payer: "",
    },
    matcherResults: null,
    // Wizard progress preserved per scheme
    wizards: {}, // { [schemeId]: { step, answers, result } }
    // Checklist completion state (in-memory)
    docChecklistDone: {},
    schemeDocsDone: {},
    // Scanner state
    cameraStream: null,
    facingMode: "environment",
    cameraError: "",
    queuedPages: [],
    consentGiven: false,
    analyzing: false,
    analyzeStage: 0,
    analyzeAbort: null,
    analyzeError: "",
    lastSampleAttempt: null,
    // Saathi Voice-First Assistant state
    saathiOpen: false,
    saathiTab: "qa",
    chatMessages: [],
    saathiSuggestions: [],
    saathiBusy: false,
    isRecognizing: false,
    isSpeaking: false,
    recognition: null,
    lastSpokenText: "",
    micAudioCtx: null,
    micAnalyser: null,
    micStream: null,
    micAnimFrame: 0,
    // Gemini 4 Live WebSocket state
    liveActive: false,
    liveWs: null,
    liveMicStream: null,
    liveCaptureCtx: null,
    liveWorklet: null,
    livePlaybackCtx: null,
    liveNextPlay: 0,
    liveSources: [],
    liveTranscript: "",
    // Network status & dedup cache
    isOnline: navigator.onLine !== false,
    fetchControllers: {},
  };

  function t(key) {
    const dict = I18N[state.lang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function schemeName(s) {
    if (!s) return "";
    if (state.lang === "hi" && s.name_hi) return s.name_hi;
    if (state.lang === "mr" && s.name_mr) return s.name_mr;
    return s.name;
  }

  function schemeDesc(s) {
    if (!s) return "";
    if (state.lang === "hi" && s.description_hi) return s.description_hi;
    if (state.lang === "mr" && s.description_mr) return s.description_mr;
    return s.description;
  }

  function schemeBenefitSummary(s) {
    if (!s) return "";
    if (state.lang === "hi" && s.benefit_summary_hi) return s.benefit_summary_hi;
    if (state.lang === "mr" && s.benefit_summary_mr) return s.benefit_summary_mr;
    return s.benefit_summary;
  }

  function benefitBadgeClass(bt) {
    if (bt === "loan" || bt === "insurance_coverage") return "badge-saffron";
    if (bt === "direct_financial_assistance" || bt === "scholarship") return "badge-mint";
    return "badge-neutral";
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(t("copied"))).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(t("copied"));
      } catch (_) {}
      ta.remove();
    }
  }

  // Network-aware fetch with timeout + exponential backoff retry for transient 502/503/504
  async function apiFetchJson(url, options = {}, { timeoutMs = 20000, retries = 1, key = "" } = {}) {
    if (key && state.fetchControllers[key]) {
      state.fetchControllers[key].abort();
    }
    const controller = new AbortController();
    if (key) state.fetchControllers[key] = controller;
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const res = await fetch(url, { ...options, signal: controller.signal });
          if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
            await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
            continue;
          }
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.detail || `Request failed (${res.status}).`);
          }
          return data;
        } catch (err) {
          if (err.name === "AbortError" || attempt >= retries) throw err;
          await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
        }
      }
    } finally {
      clearTimeout(timer);
      if (key && state.fetchControllers[key] === controller) {
        delete state.fetchControllers[key];
      }
    }
  }

  // Collect known session facts across Eligibility Wizards, Matcher, and Profile (so Saathi never re-asks)
  function collectSessionFacts() {
    const facts = {};
    if (state.userState) facts.state = state.userState;
    if (state.userOccupation) facts.occupation = state.userOccupation;
    Object.entries(state.matcherProfile || {}).forEach(([k, v]) => {
      if (v !== "" && v !== null && v !== undefined) facts[k] = v;
    });
    const wiz = state.activeSchemeId ? state.wizards[state.activeSchemeId] : null;
    if (wiz && wiz.answers) {
      Object.entries(wiz.answers).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined && v !== "unknown" && v !== "skip") {
          facts[k] = v;
        }
      });
    }
    return facts;
  }

  function collectCheckedDocs() {
    const ready = [];
    const doc = getActiveDoc();
    if (doc && state.docChecklistDone[doc.id]) {
      (doc.action_checklist || []).forEach((txt, idx) => {
        if (state.docChecklistDone[doc.id][idx]) ready.push(txt);
      });
    }
    Object.entries(state.schemeDocsDone).forEach(([sid, map]) => {
      const s = state.schemes.find((x) => x.id === sid);
      if (!s) return;
      s.required_documents.forEach((d) => {
        if (map[d.id]) ready.push(d.name);
      });
    });
    return ready;
  }

  // Speech Synthesis (TTS) with interruption & Voice Bar sync
  function updateVoiceStateBar() {
    const bar = document.getElementById("voiceStateBar");
    const txt = document.getElementById("voiceStateText");
    const cancelBtn = document.getElementById("cancelVoiceBtn");
    const stopBtn = document.getElementById("stopSpeechBtn");
    const replayBtn = document.getElementById("replaySpeechBtn");
    const pttBtn = document.getElementById("pttBtn");
    if (!bar) return;

    pttBtn?.classList.toggle("listening", state.isRecognizing);

    if (state.isRecognizing) {
      bar.hidden = false;
      txt.textContent = t("saathi_listening");
      cancelBtn.hidden = false;
      stopBtn.hidden = true;
      replayBtn.hidden = true;
    } else if (state.saathiBusy) {
      bar.hidden = false;
      txt.textContent = t("saathi_processing");
      cancelBtn.hidden = true;
      stopBtn.hidden = true;
      replayBtn.hidden = true;
    } else if (state.isSpeaking) {
      bar.hidden = false;
      txt.textContent = t("speaking_now");
      cancelBtn.hidden = true;
      stopBtn.hidden = false;
      replayBtn.hidden = true;
    } else if (state.lastSpokenText) {
      bar.hidden = false;
      txt.textContent = "";
      cancelBtn.hidden = true;
      stopBtn.hidden = true;
      replayBtn.hidden = false;
    } else {
      bar.hidden = true;
    }
  }

  function speakText(text) {
    if (!text) return;
    stopSpeaking();
    state.lastSpokenText = text;
    if (!("speechSynthesis" in window)) {
      showToast("Voice playback is not supported in this browser.");
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    const langCode = state.lang === "hi" ? "hi-IN" : state.lang === "mr" ? "mr-IN" : "en-IN";
    utter.lang = langCode;
    utter.rate = 0.96;

    const voices = window.speechSynthesis.getVoices() || [];
    const match =
      voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(state.lang));
    if (match) utter.voice = match;

    utter.onstart = () => {
      state.isSpeaking = true;
      updateVoiceStateBar();
    };
    utter.onend = utter.onerror = () => {
      state.isSpeaking = false;
      updateVoiceStateBar();
    };
    window.speechSynthesis.speak(utter);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    state.isSpeaking = false;
    updateVoiceStateBar();
  }

  // Real Microphone Audio Visualizer via Web Audio AnalyserNode
  async function startMicVisualizer() {
    stopMicVisualizer();
    const bars = Array.from(document.querySelectorAll("#micVisualizer span"));
    if (!bars.length || !navigator.mediaDevices?.getUserMedia) return;
    try {
      state.micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.micAudioCtx = new AudioCtx();
      const src = state.micAudioCtx.createMediaStreamSource(state.micStream);
      state.micAnalyser = state.micAudioCtx.createAnalyser();
      state.micAnalyser.fftSize = 32;
      src.connect(state.micAnalyser);
      const data = new Uint8Array(state.micAnalyser.frequencyBinCount);
      const tick = () => {
        if (!state.micAnalyser) return;
        state.micAnalyser.getByteFrequencyData(data);
        bars.forEach((b, i) => {
          const val = data[i * 2] || 0;
          b.style.height = Math.max(5, Math.min(22, Math.round(5 + (val / 255) * 18))) + "px";
        });
        state.micAnimFrame = requestAnimationFrame(tick);
      };
      tick();
    } catch (_) {
      // Quietly fallback if mic visualizer unavailable
    }
  }

  function stopMicVisualizer() {
    if (state.micAnimFrame) cancelAnimationFrame(state.micAnimFrame);
    state.micAnimFrame = 0;
    if (state.micStream) {
      state.micStream.getTracks().forEach((tr) => tr.stop());
      state.micStream = null;
    }
    if (state.micAudioCtx) {
      state.micAudioCtx.close().catch(() => {});
      state.micAudioCtx = null;
    }
    state.micAnalyser = null;
    document.querySelectorAll("#micVisualizer span").forEach((b) => (b.style.height = "6px"));
  }

  // Static Chrome Hydration
  function hydrateStaticChrome() {
    document.querySelectorAll(".logo-slot").forEach((el) => (el.innerHTML = ICONS.logo));
    document.querySelectorAll("[data-icon]").forEach((el) => {
      const k = el.getAttribute("data-icon");
      if (ICONS[k]) el.innerHTML = ICONS[k];
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      el.textContent = t(k);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
    const saathiInput = document.getElementById("saathiInput");
    if (saathiInput) saathiInput.placeholder = t("saathi_placeholder");
    document.documentElement.lang = state.lang;
    document.documentElement.classList.toggle("large-text", state.largeText);
    const offlineBar = document.getElementById("netOfflineBanner");
    if (offlineBar) offlineBar.hidden = state.isOnline;
  }

  // Navigation preserving history & progress
  function navigate(view, opts = {}) {
    if (state.currentView === "scan" && view !== "scan") {
      stopCamera();
    }
    if (!opts.isBack && view !== state.currentView) {
      state.viewHistory.push(state.currentView);
      if (state.viewHistory.length > 15) state.viewHistory.shift();
    }
    state.currentView = view;

    document.querySelectorAll(".view").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "view-" + view);
    });

    const highlightNav =
      view === "scheme-detail" ? "schemes" : view === "doc-intel" ? "files" : view;
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("brand-link") || btn.classList.contains("guest-pill")) return;
      btn.classList.toggle("active", btn.dataset.nav === highlightNav);
    });

    if (opts.openMatcher) state.showMatcher = true;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function goBack(fallback = "home") {
    const prev = state.viewHistory.pop();
    navigate(prev || fallback, { isBack: true });
  }

  function renderCurrentView() {
    switch (state.currentView) {
      case "home":
        renderHome();
        break;
      case "schemes":
        renderSchemes();
        break;
      case "scheme-detail":
        renderSchemeDetail();
        break;
      case "scan":
        renderScan();
        break;
      case "doc-intel":
        renderDocIntel();
        break;
      case "files":
        renderFiles();
        break;
      case "profile":
        renderProfile();
        break;
    }
  }

  // ========================
  // 1. SIMPLIFIED INTENT-FIRST HOME SCREEN
  // ========================
  function renderHome() {
    const el = document.getElementById("view-home");

    // Only render recent section when real session activity exists
    const recentHtml = state.scannedDocs.length
      ? `
        <div class="section-head">
          <h2 class="section-title">${esc(t("sec_recent_docs"))}</h2>
        </div>
        <div class="sample-list">
          ${state.scannedDocs
            .slice(0, 3)
            .map(
              (d) => `
            <button class="sample-card" data-open-doc="${esc(d.id)}" type="button">
              <div class="sample-meta">
                <span class="badge ${d.is_offline_fallback ? "badge-saffron" : "badge-mint"}">
                  ${esc(d.is_offline_fallback ? t("offline_badge") : t("live_badge"))}
                </span>
                <div class="sample-title">${esc(d.overview?.document_type || "Document")}</div>
                <p class="sample-desc">${esc(d.what_is_it || "")}</p>
              </div>
              <span style="color:var(--primary);">${ICONS.external}</span>
            </button>`
            )
            .join("")}
        </div>`
      : "";

    // Only render personalized recommendations when user actually provided preferences
    let recommendedHtml = "";
    if ((state.userState || state.userOccupation) && state.schemes.length) {
      const occMap = {
        farmer: ["agriculture"],
        student: ["education"],
        business: ["small_businesses", "employment"],
        senior: ["senior_citizens", "healthcare"],
        homemaker: ["women_and_children", "healthcare"],
      };
      const cats = occMap[state.userOccupation];
      const rec = state.schemes
        .filter((s) => {
          const stOk = !state.userState || s.state === "All India" || s.state === state.userState;
          const ocOk = !cats || s.categories.some((c) => cats.includes(c));
          return stOk && ocOk;
        })
        .slice(0, 2);
      if (rec.length) {
        recommendedHtml = `
          <div class="section-head">
            <h2 class="section-title">${esc(t("sec_recommended"))}</h2>
          </div>
          <div class="scheme-list">${rec.map((s) => renderSchemeCardCompact(s)).join("")}</div>`;
      }
    }

    const samplesHtml = state.samples.length
      ? state.samples
          .slice(0, 5)
          .map((s) => {
            const lbl = (s.label && (s.label[state.lang] || s.label.en)) || s.id;
            const badgeTxt = typeof s.badge === "object" ? s.badge[state.lang] || s.badge.en : s.badge;
            return `
              <button class="sample-card" data-run-sample="${esc(s.id)}" type="button">
                <div class="sample-meta">
                  <span class="badge badge-neutral">${esc(badgeTxt)}</span>
                  <div class="sample-title">${esc(lbl)}</div>
                </div>
                <span style="color:var(--primary);font-weight:700;font-size:0.88rem;white-space:nowrap;">${esc(t("btn_view_details"))}</span>
              </button>`;
          })
          .join("")
      : `<div class="skeleton" style="height:64px;"></div><div class="skeleton" style="height:64px;"></div>`;

    el.innerHTML = `
      <h1 class="page-greeting">${esc(t("greeting"))}</h1>
      <p class="page-sub">${esc(t("greeting_sub"))}</p>

      <!-- Single Obvious Primary Action -->
      <div class="home-scan-card">
        <div class="home-scan-top">
          <div class="home-scan-illus">${ICONS.scanIllustration}</div>
          <div class="home-scan-copy">
            <h2>${esc(t("scan_card_title"))}</h2>
            <p>${esc(t("scan_card_desc"))}</p>
          </div>
        </div>
        <button class="btn btn-primary btn-block" id="homeScanBtn" type="button">
          ${ICONS.camera}<span>${esc(t("btn_scan_doc"))}</span>
        </button>
        <div class="home-scan-secondary">
          <button class="btn btn-secondary" id="homeUploadBtn" type="button">
            ${ICONS.upload}<span>${esc(t("btn_upload_file"))}</span>
          </button>
          <button class="btn btn-mint" id="homeVoiceBtn" type="button">
            ${ICONS.mic}<span>${esc(t("btn_ask_voice"))}</span>
          </button>
        </div>
      </div>

      <!-- Focused Secondary Journeys -->
      <div class="intent-grid">
        <button class="intent-card" id="homeFindSchemes" type="button">
          <span class="qa-icon">${ICONS.search}</span>
          <span>${esc(t("qa_find_schemes"))}</span>
        </button>
        <button class="intent-card" id="homeCheckElig" type="button">
          <span class="qa-icon">${ICONS.checklist}</span>
          <span>${esc(t("qa_check_elig"))}</span>
        </button>
      </div>

      ${recentHtml}
      ${recommendedHtml}

      <div class="section-head">
        <div>
          <h2 class="section-title">${esc(t("sec_samples"))}</h2>
          <div style="font-size:0.86rem;color:var(--text-secondary);">${esc(t("sec_samples_sub"))}</div>
        </div>
      </div>
      <div class="sample-list">${samplesHtml}</div>

      <div class="disclaimer-bar">${esc(t("disclaimer_short"))}</div>
    `;

    document.getElementById("homeScanBtn").addEventListener("click", () => {
      navigate("scan");
      setTimeout(startCamera, 80);
    });
    document.getElementById("homeUploadBtn").addEventListener("click", () => {
      document.getElementById("docUploadInput").click();
    });
    document.getElementById("homeVoiceBtn").addEventListener("click", () => openSaathi("qa", { autoListen: true }));
    document.getElementById("homeFindSchemes").addEventListener("click", () =>
      navigate("schemes", { openMatcher: true })
    );
    document.getElementById("homeCheckElig").addEventListener("click", () => {
      navigate("schemes", { openMatcher: true });
    });
    el.querySelectorAll("[data-open-doc]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeDocId = b.dataset.openDoc;
        navigate("doc-intel");
      })
    );
    el.querySelectorAll("[data-run-sample]").forEach((b) =>
      b.addEventListener("click", () => runSampleAnalysis(b.dataset.runSample, true))
    );
    bindSchemeCardClicks(el);
  }

  // ========================
  // 2. SMART DOCUMENT SCANNER
  // ========================
  function stopCamera() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((tr) => tr.stop());
      state.cameraStream = null;
    }
  }

  async function startCamera() {
    stopCamera();
    state.cameraError = "";
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      state.cameraError = t("cam_denied");
      if (state.currentView === "scan") renderScan();
      return;
    }
    try {
      state.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: state.facingMode },
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
        audio: false,
      });
      const video = document.getElementById("scanVideo");
      if (video) video.srcObject = state.cameraStream;
      const statusChip = document.getElementById("camStatusChip");
      if (statusChip) statusChip.textContent = "Camera ready";
    } catch (_) {
      state.cameraError = t("cam_denied");
      if (state.currentView === "scan") renderScan();
    }
  }

  function assessImageQuality(canvas) {
    const warnings = [];
    try {
      const w = Math.min(canvas.width, 320);
      const h = Math.min(canvas.height, 320);
      const tmp = document.createElement("canvas");
      tmp.width = w;
      tmp.height = h;
      const tctx = tmp.getContext("2d", { willReadFrequently: true });
      tctx.drawImage(canvas, 0, 0, w, h);
      const data = tctx.getImageData(0, 0, w, h).data;

      let lumSum = 0;
      const gray = new Float32Array(w * h);
      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        gray[p] = g;
        lumSum += g;
      }
      if (lumSum / (w * h) < 52) warnings.push(t("quality_dark"));

      let lapSum = 0;
      let lapSq = 0;
      let count = 0;
      for (let y = 1; y < h - 1; y += 2) {
        for (let x = 1; x < w - 1; x += 2) {
          const idx = y * w + x;
          const lap = gray[idx - w] + gray[idx + w] + gray[idx - 1] + gray[idx + 1] - 4 * gray[idx];
          lapSum += lap;
          lapSq += lap * lap;
          count++;
        }
      }
      const meanLap = lapSum / Math.max(1, count);
      if (lapSq / Math.max(1, count) - meanLap * meanLap < 45) warnings.push(t("quality_blurry"));
    } catch (_) {}
    return warnings;
  }

  function captureFromCamera() {
    const video = document.getElementById("scanVideo");
    if (!video || !video.videoWidth) {
      showToast(t("cam_denied"));
      return;
    }
    if (state.queuedPages.length >= 4) {
      showToast("Maximum 4 pages per scan.");
      return;
    }
    const maxDim = state.lowBandwidth ? 1280 : 1800;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.getElementById("workCanvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

    const warnings = assessImageQuality(canvas);
    const quality = state.lowBandwidth ? 0.78 : 0.88;
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        state.queuedPages.push({
          id: "pg-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          name: `scan-page-${state.queuedPages.length + 1}.jpg`,
          mimeType: "image/jpeg",
          dataUrl,
          blob,
          warnings,
        });
        renderScan();
      },
      "image/jpeg",
      quality
    );
  }

  function rotateLastPage() {
    if (!state.queuedPages.length) return;
    const last = state.queuedPages[state.queuedPages.length - 1];
    if (last.mimeType === "application/pdf") return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.getElementById("workCanvas");
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext("2d");
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      const q = state.lowBandwidth ? 0.78 : 0.88;
      last.dataUrl = canvas.toDataURL("image/jpeg", q);
      canvas.toBlob(
        (blob) => {
          if (blob) last.blob = blob;
          renderScan();
        },
        "image/jpeg",
        q
      );
    };
    img.src = last.dataUrl;
  }

  async function handleUploadedFiles(fileList) {
    const allowed = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"]);
    state.analyzeError = "";
    for (const file of Array.from(fileList || [])) {
      if (state.queuedPages.length >= 4) {
        showToast("Maximum 4 pages allowed.");
        break;
      }
      const mime = (file.type || "").toLowerCase();
      if (!allowed.has(mime)) {
        state.analyzeError = `Unsupported file "${file.name}". Please choose a JPG, PNG, WEBP photo, or PDF.`;
        navigate("scan");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        state.analyzeError = `"${file.name}" exceeds the 10 MB limit. Try a smaller or compressed photo.`;
        navigate("scan");
        return;
      }
      if (mime === "application/pdf") {
        state.queuedPages.push({
          id: "pdf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          name: file.name,
          mimeType: "application/pdf",
          dataUrl: "",
          blob: file,
          warnings: [],
        });
      } else {
        const dataUrl = await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.readAsDataURL(file);
        });
        const img = await new Promise((resolve) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.src = dataUrl;
        });
        const maxDim = state.lowBandwidth ? 1400 : 2000;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.getElementById("workCanvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const warnings = assessImageQuality(canvas);
        const q = state.lowBandwidth ? 0.8 : 0.9;
        const outUrl = canvas.toDataURL("image/jpeg", q);
        const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", q));
        state.queuedPages.push({
          id: "img-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          name: file.name,
          mimeType: "image/jpeg",
          dataUrl: outUrl,
          blob: blob || file,
          warnings,
        });
      }
    }
    navigate("scan");
  }

  function startProcessingTicker() {
    state.analyzing = true;
    state.analyzeStage = 0;
    renderScan();
    clearInterval(startProcessingTicker._iv);
    startProcessingTicker._iv = setInterval(() => {
      if (!state.analyzing) {
        clearInterval(startProcessingTicker._iv);
        return;
      }
      if (state.analyzeStage < 4) {
        state.analyzeStage += 1;
        renderScan();
      }
    }, 1050);
  }

  function stopProcessingTicker() {
    state.analyzing = false;
    clearInterval(startProcessingTicker._iv);
  }

  async function analyzeQueuedPages() {
    if (!state.queuedPages.length || state.analyzing) return;
    if (!state.consentGiven) {
      state.analyzeError = t("consent_label");
      renderScan();
      return;
    }

    state.analyzeError = "";
    state.lastSampleAttempt = null;
    startProcessingTicker();

    try {
      const fd = new FormData();
      state.queuedPages.forEach((p) => fd.append("files", p.blob, p.name));
      fd.append("lang", state.lang);
      fd.append("consent", "true");

      const data = await apiFetchJson(
        "/api/documents/analyze",
        { method: "POST", body: fd },
        { timeoutMs: 45000, retries: 1, key: "analyze_doc" }
      );

      const docRecord = {
        ...data,
        id: "doc-" + Date.now(),
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        previewDataUrl: state.queuedPages.find((p) => p.dataUrl)?.dataUrl || "",
      };
      state.scannedDocs.unshift(docRecord);
      state.activeDocId = docRecord.id;
      state.queuedPages = [];
      stopProcessingTicker();
      navigate("doc-intel");
    } catch (err) {
      stopProcessingTicker();
      // Zero dead-end: keep queuedPages intact so Retry works without re-uploading
      state.analyzeError =
        err.name === "AbortError"
          ? "Analysis timed out or was cancelled. Your document is still ready below — tap Retry."
          : err.message || "Network error while analyzing document. Your pages are preserved.";
      renderScan();
    }
  }

  async function runSampleAnalysis(sampleId, preferLive = true) {
    if (state.analyzing) return;
    state.analyzeError = "";
    state.lastSampleAttempt = { sampleId, preferLive };
    if (state.currentView !== "scan") {
      state.viewHistory.push(state.currentView);
      state.currentView = "scan";
      document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-scan"));
    }
    startProcessingTicker();

    try {
      const data = await apiFetchJson(
        "/api/documents/analyze-sample",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sample_id: sampleId, lang: state.lang, prefer_live: preferLive }),
        },
        { timeoutMs: 32000, retries: 1, key: "analyze_sample" }
      );

      const docRecord = {
        ...data,
        id: "sample-" + sampleId + "-" + Date.now(),
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        previewDataUrl: "",
      };
      state.scannedDocs.unshift(docRecord);
      state.activeDocId = docRecord.id;
      stopProcessingTicker();
      navigate("doc-intel");
    } catch (err) {
      stopProcessingTicker();
      state.analyzeError =
        err.name === "AbortError"
          ? "Analysis took longer than expected. Tap Retry or open the Offline Sample Demo."
          : err.message || "Could not analyze sample document.";
      renderScan();
    }
  }

  function renderScan() {
    const el = document.getElementById("view-scan");
    const lastPage = state.queuedPages[state.queuedPages.length - 1];
    const allWarnings = state.queuedPages.flatMap((p) => p.warnings || []);

    const stages = [t("stage_1"), t("stage_2"), t("stage_3"), t("stage_4"), t("stage_5")];
    const processingHtml = state.analyzing
      ? `<div class="card card-mint" style="margin-bottom:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <strong>${esc(stages[state.analyzeStage] || stages[0])}</strong>
            <button id="cancelAnalyzeBtn" class="btn btn-secondary btn-sm" type="button">${esc(t("btn_cancel"))}</button>
          </div>
          <ul class="stage-list">
            ${stages
              .map((st, idx) => {
                const cls = idx < state.analyzeStage ? "done" : idx === state.analyzeStage ? "active" : "";
                const icon =
                  idx < state.analyzeStage
                    ? ICONS.check
                    : idx === state.analyzeStage
                    ? `<span class="spinner"></span>`
                    : `<span style="width:18px;display:inline-block;"></span>`;
                return `<li class="stage-item ${cls}">${icon}<span>${esc(st)}</span></li>`;
              })
              .join("")}
          </ul>
        </div>`
      : "";

    const errorHtml = state.analyzeError
      ? `<div class="card card-error" style="margin-bottom:14px;">
          <div style="margin-bottom:8px;">${esc(state.analyzeError)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="retryAnalyzeBtn" class="btn btn-primary btn-sm" type="button">${esc(t("btn_retry"))}</button>
            <button id="fallbackSampleBtn" class="btn btn-secondary btn-sm" type="button">${esc(t("btn_offline_demo"))}</button>
          </div>
        </div>`
      : "";

    const thumbsHtml = state.queuedPages.length
      ? `<div>
          <div style="font-size:0.9rem;font-weight:700;margin-bottom:6px;">
            ${esc(t("pages_selected"))} (${state.queuedPages.length}/4)
          </div>
          <div class="page-thumbs">
            ${state.queuedPages
              .map(
                (p, i) => `
              <div class="page-thumb">
                ${p.dataUrl ? `<img src="${p.dataUrl}" alt="Page ${i + 1}" />` : `<span>PDF #${i + 1}</span>`}
                <button class="thumb-remove" data-rm-page="${esc(p.id)}" type="button" aria-label="Remove page">${ICONS.close}</button>
              </div>`
              )
              .join("")}
          </div>
        </div>`
      : "";

    el.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <button class="btn btn-secondary btn-sm" id="scanBackBtn" type="button">${ICONS.arrowLeft}<span>${esc(t("back"))}</span></button>
      </div>
      <h1 class="page-greeting">${esc(t("scan_title"))}</h1>
      <p class="page-sub">${esc(t("scan_sub"))}</p>

      ${processingHtml}
      ${errorHtml}

      <div class="scanner-layout">
        <div>
          <div class="camera-box">
            ${
              lastPage && lastPage.dataUrl
                ? `<img class="preview-img" src="${lastPage.dataUrl}" alt="Captured document preview" />`
                : `<video id="scanVideo" autoplay playsinline muted></video><div class="camera-overlay" aria-hidden="true"></div>`
            }
            <div class="camera-status-pill">
              <span class="cam-chip" id="camStatusChip">${
                lastPage && lastPage.dataUrl
                  ? esc(lastPage.name)
                  : state.cameraStream
                  ? "Camera ready"
                  : esc(t("btn_start_cam"))
              }</span>
              ${
                !lastPage || !lastPage.dataUrl
                  ? `<button class="cam-chip" id="flipCamBtn" type="button" style="cursor:pointer;">${ICONS.flip}<span>${esc(t("btn_flip_cam"))}</span></button>`
                  : ""
              }
            </div>
          </div>

          ${state.cameraError ? `<div class="card card-warning" style="margin-top:10px;font-size:0.92rem;">${esc(state.cameraError)}</div>` : ""}
          ${
            allWarnings.length
              ? `<div class="card card-warning" style="margin-top:10px;font-size:0.92rem;">
                  ${allWarnings.map((w) => `<div>${ICONS.alert} ${esc(w)}</div>`).join("")}
                </div>`
              : ""
          }

          <div class="cam-controls">
            ${
              !state.cameraStream && !(lastPage && lastPage.dataUrl)
                ? `<button class="btn btn-primary" id="startCamBtn" type="button">${ICONS.camera}<span>${esc(t("btn_start_cam"))}</span></button>`
                : ""
            }
            ${
              state.cameraStream && !(lastPage && lastPage.dataUrl)
                ? `<button class="btn btn-primary" id="capturePageBtn" type="button">${ICONS.scan}<span>${esc(t("btn_capture"))}</span></button>`
                : ""
            }
            ${
              lastPage && lastPage.dataUrl
                ? `<button class="btn btn-secondary" id="rotatePageBtn" type="button">${ICONS.rotate}<span>${esc(t("btn_rotate"))}</span></button>`
                : ""
            }
            <button class="btn btn-secondary" id="pickUploadBtn" type="button">${ICONS.upload}<span>${esc(t("btn_upload_file"))}</span></button>
            ${
              state.queuedPages.length
                ? `<button class="btn btn-danger-outline" id="clearPagesBtn" type="button">${ICONS.trash}<span>${esc(t("btn_retake"))}</span></button>`
                : ""
            }
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          ${thumbsHtml}
          <div class="card">
            <label class="consent-row">
              <input id="consentCheck" type="checkbox" ${state.consentGiven ? "checked" : ""} />
              <span>${esc(t("consent_label"))}</span>
            </label>
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
              <button class="btn btn-primary btn-block" id="runAnalyzeBtn" type="button" ${
                !state.queuedPages.length || state.analyzing ? "disabled" : ""
              }>
                ${ICONS.check}<span>${esc(t("btn_analyze_live"))}</span>
              </button>
              <button class="btn btn-mint btn-block" id="offlineDemoBtn" type="button" ${state.analyzing ? "disabled" : ""}>
                ${ICONS.files}<span>${esc(t("btn_offline_demo"))}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const video = document.getElementById("scanVideo");
    if (video && state.cameraStream) video.srcObject = state.cameraStream;

    document.getElementById("scanBackBtn").addEventListener("click", () => goBack("home"));
    document.getElementById("startCamBtn")?.addEventListener("click", startCamera);
    document.getElementById("capturePageBtn")?.addEventListener("click", captureFromCamera);
    document.getElementById("flipCamBtn")?.addEventListener("click", () => {
      state.facingMode = state.facingMode === "environment" ? "user" : "environment";
      startCamera();
    });
    document.getElementById("rotatePageBtn")?.addEventListener("click", rotateLastPage);
    document.getElementById("pickUploadBtn")?.addEventListener("click", () =>
      document.getElementById("docUploadInput").click()
    );
    document.getElementById("clearPagesBtn")?.addEventListener("click", () => {
      state.queuedPages = [];
      renderScan();
    });
    document.getElementById("consentCheck")?.addEventListener("change", (e) => {
      state.consentGiven = e.target.checked;
    });
    document.getElementById("runAnalyzeBtn")?.addEventListener("click", analyzeQueuedPages);
    document.getElementById("offlineDemoBtn")?.addEventListener("click", () =>
      runSampleAnalysis("marathi-notice", false)
    );
    document.getElementById("fallbackSampleBtn")?.addEventListener("click", () =>
      runSampleAnalysis(state.lastSampleAttempt?.sampleId || "marathi-notice", false)
    );
    document.getElementById("retryAnalyzeBtn")?.addEventListener("click", () => {
      if (state.queuedPages.length) analyzeQueuedPages();
      else if (state.lastSampleAttempt) runSampleAnalysis(state.lastSampleAttempt.sampleId, state.lastSampleAttempt.preferLive);
    });
    document.getElementById("cancelAnalyzeBtn")?.addEventListener("click", () => {
      if (state.fetchControllers.analyze_doc) state.fetchControllers.analyze_doc.abort();
      if (state.fetchControllers.analyze_sample) state.fetchControllers.analyze_sample.abort();
      stopProcessingTicker();
      renderScan();
    });
    el.querySelectorAll("[data-rm-page]").forEach((b) =>
      b.addEventListener("click", () => {
        state.queuedPages = state.queuedPages.filter((p) => p.id !== b.dataset.rmPage);
        renderScan();
      })
    );
  }

  // ========================
  // 3. ACTIONABLE DOCUMENT RESULTS (Progressive Disclosure + Dynamic Primary CTA)
  // ========================
  function getActiveDoc() {
    return state.scannedDocs.find((d) => d.id === state.activeDocId) || state.scannedDocs[0] || null;
  }

  function renderDocIntel() {
    const el = document.getElementById("view-doc-intel");
    const doc = getActiveDoc();
    if (!doc) {
      el.innerHTML = `<div class="card"><p>${esc(t("empty_recent"))}</p><button class="btn btn-primary" id="goScanEmpty" type="button">${esc(t("btn_scan_doc"))}</button></div>`;
      document.getElementById("goScanEmpty")?.addEventListener("click", () => navigate("scan"));
      return;
    }

    const doneMap = state.docChecklistDone[doc.id] || {};
    const checklist = doc.action_checklist || [];
    const doneCount = checklist.filter((_, idx) => doneMap[idx]).length;
    const pct = checklist.length ? Math.round((doneCount / checklist.length) * 100) : 0;

    const imp = doc.important_details || {};
    const ov = doc.overview || {};
    const allDates = [...(imp.due_dates || []), ...(imp.deadlines || [])].filter(Boolean);
    const primaryDeadline = allDates[0] || (doc.when_to_do && !/no specific|not mentioned/i.test(doc.when_to_do) ? doc.when_to_do : "");

    // Dynamic Primary Action based on document type
    const cat = doc.document_category || (ov.is_application_form ? "form" : "notice");
    const dynamicCtaLabel = t("cta_" + (["bill", "scholarship", "form", "notice"].includes(cat) ? cat : "unknown"));

    const renderListBlock = (title, items) =>
      items && items.length
        ? `<div style="margin-bottom:10px;">
            <div style="font-size:0.84rem;font-weight:700;color:var(--text-secondary);margin-bottom:4px;">${esc(title)}</div>
            <ul style="margin:0;padding-left:18px;">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>`
        : "";

    el.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" id="docBackBtn" type="button">${ICONS.arrowLeft}<span>${esc(t("back"))}</span></button>
        <span class="badge ${doc.is_offline_fallback ? "badge-saffron" : "badge-mint"}">
          ${esc(doc.is_offline_fallback ? t("offline_badge") : t("live_badge"))}
        </span>
      </div>

      ${
        (doc.quality_warnings || []).length
          ? `<div class="card card-warning" style="margin-bottom:12px;">
              ${doc.quality_warnings.map((w) => `<div>${ICONS.alert} ${esc(w)}</div>`).join("")}
              <button class="btn btn-secondary btn-sm" style="margin-top:8px;" id="retakeQualityBtn" type="button">${esc(t("btn_scan_doc"))}</button>
            </div>`
          : ""
      }

      <!-- Actionable Summary Hero (Essential First!) -->
      <div class="doc-hero">
        <div style="font-size:0.82rem;font-weight:700;color:var(--text-secondary);">
          ${esc(ov.issuing_authority || ov.document_type || "")}
        </div>
        <h1 class="doc-hero-title">${esc(ov.document_type || "Scanned Document")}</h1>
        <p class="doc-hero-summary">${esc(doc.what_is_it)}</p>

        ${
          primaryDeadline
            ? `<div class="doc-deadline-pill">${ICONS.alert}<span>${esc(t("deadline_label"))}: ${esc(primaryDeadline)}</span></div>`
            : ""
        }

        <div class="doc-action-callout">
          <div style="font-size:0.8rem;font-weight:700;color:var(--primary-dark);text-transform:uppercase;letter-spacing:0.03em;margin-bottom:2px;">
            ${esc(t("key_action_label"))}
          </div>
          <div style="font-size:0.98rem;font-weight:600;">${esc(doc.what_to_do)}</div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="dynamicCtaBtn" type="button">${esc(dynamicCtaLabel)}</button>
          <button class="btn btn-mint" id="listenDocBtn" type="button">${ICONS.volume}<span>${esc(t("btn_listen"))}</span></button>
          <button class="btn btn-secondary" id="askSaathiDocBtn" type="button">${ICONS.mic}<span>${esc(t("ask_saathi"))}</span></button>
        </div>
      </div>

      <!-- Progressive Disclosure: 6 Expandable Sections -->
      <details class="accordion" id="accMeaning">
        <summary><span>${esc(t("acc_meaning"))}</span><span>+</span></summary>
        <div class="accordion-body">
          <p style="margin:0 0 10px;"><strong>${esc(t("q2"))}:</strong> ${esc(doc.why_received)}</p>
          <p style="margin:0 0 10px;">${esc(doc.plain_explanation)}</p>
          <p style="margin:0;"><strong>${esc(t("q5"))}:</strong> ${esc(doc.if_ignored)}</p>
        </div>
      </details>

      <details class="accordion" id="accActions" open>
        <summary><span>${esc(t("acc_actions"))} (${doneCount}/${checklist.length})</span><span>+</span></summary>
        <div class="accordion-body">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
          ${checklist
            .map(
              (step, idx) => `
            <label class="checklist-item ${doneMap[idx] ? "checked" : ""}">
              <input type="checkbox" data-doc-check="${idx}" ${doneMap[idx] ? "checked" : ""} />
              <span class="check-text"><strong>${idx + 1}.</strong> ${esc(step)}</span>
            </label>`
            )
            .join("")}
          ${
            ov.is_application_form && (doc.form_fields || []).length
              ? `<div style="margin-top:14px;">
                  <h3 style="margin:0 0 8px;font-size:1rem;">${esc(t("form_assistant"))}</h3>
                  <p style="font-size:0.86rem;color:var(--text-secondary);margin:0 0 10px;">${esc(t("form_assistant_note"))}</p>
                  ${doc.form_fields
                    .map(
                      (f) => `
                    <div class="field-guide-card">
                      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <strong>${esc(f.field_name)}</strong>
                        <span class="badge ${f.mandatory ? "badge-saffron" : "badge-neutral"}">${
                        f.mandatory ? esc(t("doc_req_required")) : esc(t("doc_req_optional"))
                      }</span>
                      </div>
                      <p style="margin:6px 0 4px;font-size:0.94rem;">${esc(f.meaning)}</p>
                      <div style="font-size:0.84rem;color:var(--text-secondary);">Format: <strong>${esc(f.expected_format)}</strong> • ${esc(f.missing_info_hint)}</div>
                      <button class="btn btn-mint btn-sm" style="margin-top:8px;" data-ask-field="${esc(f.field_name)}" type="button">${ICONS.mic}<span>${esc(t("ask_about_field"))}</span></button>
                    </div>`
                    )
                    .join("")}
                </div>`
              : ""
          }
          <button class="btn btn-secondary btn-sm" style="margin-top:8px;" id="copyDocChecklistBtn" type="button">${ICONS.copy}<span>${esc(t("copy_checklist"))}</span></button>
        </div>
      </details>

      <details class="accordion" id="accDocs">
        <summary><span>${esc(t("acc_docs"))}</span><span>+</span></summary>
        <div class="accordion-body">
          ${renderListBlock(t("req_docs"), imp.required_documents) || `<p style="margin:0;color:var(--text-secondary);">No specific required documents listed on this page.</p>`}
        </div>
      </details>

      <details class="accordion" id="accDates">
        <summary><span>${esc(t("acc_dates"))}</span><span>+</span></summary>
        <div class="accordion-body">
          ${renderListBlock(t("due_dates"), allDates)}
          ${renderListBlock(t("amounts"), imp.amounts)}
          ${renderListBlock(t("contacts"), imp.contact_details)}
          ${renderListBlock(t("penalties"), imp.penalties_mentioned)}
        </div>
      </details>

      <details class="accordion" id="accSource">
        <summary><span>${esc(t("acc_source"))}</span><span>+</span></summary>
        <div class="accordion-body">
          ${(doc.source_evidence || [])
            .map(
              (ev) => `
            <div class="evidence-item" style="border-top:none;padding-top:0;">
              <span class="badge badge-neutral">Page ${esc(ev.page || 1)}</span>
              <div class="evidence-quote">${esc(ev.original_excerpt)}</div>
              <div>${esc(ev.explanation)}</div>
            </div>`
            )
            .join("")}
          ${
            (doc.related_schemes || []).length
              ? `<div style="margin-top:12px;">
                  <strong>${esc(t("related_schemes"))}</strong>
                  ${doc.related_schemes
                    .map(
                      (rs) => `
                    <div style="border:1px solid var(--border);border-radius:10px;padding:10px;margin-top:8px;">
                      <div style="font-weight:700;">${esc(schemeName(rs))}</div>
                      <div style="font-size:0.88rem;color:var(--text-secondary);margin:3px 0 8px;">${esc(rs.benefit_amount)}</div>
                      <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button class="btn btn-primary btn-sm" data-open-scheme="${esc(rs.id)}" type="button">${esc(t("btn_view_details"))}</button>
                        <button class="btn btn-mint btn-sm" data-elig-scheme="${esc(rs.id)}" type="button">${esc(t("btn_check_elig"))}</button>
                      </div>
                    </div>`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
      </details>

      <details class="accordion" id="accOriginal">
        <summary><span>${esc(t("acc_original"))}</span><span>+</span></summary>
        <div class="accordion-body">
          ${
            doc.previewDataUrl
              ? `<img src="${doc.previewDataUrl}" alt="Original uploaded document" style="width:100%;border-radius:10px;border:1px solid var(--border);max-height:360px;object-fit:contain;background:#fff;" />`
              : doc.sample_raw_text
              ? `<pre style="white-space:pre-wrap;font-family:inherit;font-size:0.88rem;background:var(--surface-subtle);padding:12px;border-radius:10px;border:1px solid var(--border);margin:0;">${esc(doc.sample_raw_text)}</pre>`
              : `<p style="margin:0;color:var(--text-secondary);">Preview unavailable for PDF/session record.</p>`
          }
        </div>
      </details>

      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-danger-outline" id="deleteDocBtn" type="button">${ICONS.trash}<span>${esc(t("btn_delete_doc"))}</span></button>
      </div>
      <div class="disclaimer-bar">${esc(t("disclaimer_short"))}</div>
    `;

    document.getElementById("docBackBtn").addEventListener("click", () => goBack("home"));
    document.getElementById("retakeQualityBtn")?.addEventListener("click", () => navigate("scan"));
    document.getElementById("listenDocBtn").addEventListener("click", () =>
      speakText(`${doc.what_is_it} ${doc.what_to_do} ${primaryDeadline ? t("deadline_label") + ": " + primaryDeadline : ""}`)
    );
    document.getElementById("askSaathiDocBtn").addEventListener("click", () => openSaathi("qa"));
    document.getElementById("dynamicCtaBtn").addEventListener("click", () => {
      if (cat === "bill") {
        document.getElementById("accDates").open = true;
        document.getElementById("accDates").scrollIntoView({ behavior: "smooth" });
      } else if (cat === "scholarship" && (doc.related_schemes || [])[0]) {
        const sid = doc.related_schemes[0].id;
        state.activeSchemeId = sid;
        ensureWizard(sid);
        navigate("scheme-detail");
      } else if (cat === "form" || cat === "notice") {
        document.getElementById("accActions").open = true;
        document.getElementById("accActions").scrollIntoView({ behavior: "smooth" });
      } else {
        openSaathi("qa");
      }
    });
    document.getElementById("copyDocChecklistBtn").addEventListener("click", () => {
      const txt =
        `${ov.document_type || "Document"} — Checklist:\n` +
        checklist.map((s, i) => `${i + 1}. [${doneMap[i] ? "x" : " "}] ${s}`).join("\n");
      copyText(txt);
    });
    document.getElementById("deleteDocBtn").addEventListener("click", () => {
      state.scannedDocs = state.scannedDocs.filter((d) => d.id !== doc.id);
      state.activeDocId = state.scannedDocs[0]?.id || null;
      showToast("Document removed from session.");
      navigate("files", { isBack: true });
    });
    el.querySelectorAll("[data-doc-check]").forEach((cb) =>
      cb.addEventListener("change", () => {
        const idx = Number(cb.dataset.docCheck);
        if (!state.docChecklistDone[doc.id]) state.docChecklistDone[doc.id] = {};
        state.docChecklistDone[doc.id][idx] = cb.checked;
        renderDocIntel();
      })
    );
    el.querySelectorAll("[data-ask-field]").forEach((btn) =>
      btn.addEventListener("click", () => {
        openSaathi("qa");
        const inp = document.getElementById("saathiInput");
        if (inp) {
          inp.value = `How should I fill "${btn.dataset.askField}" on this form?`;
          inp.focus();
        }
      })
    );
    el.querySelectorAll("[data-open-scheme]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.activeSchemeId = btn.dataset.openScheme;
        navigate("scheme-detail");
      })
    );
    el.querySelectorAll("[data-elig-scheme]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.activeSchemeId = btn.dataset.eligScheme;
        ensureWizard(btn.dataset.eligScheme);
        navigate("scheme-detail");
      })
    );
  }

  // ========================
  // 4. SCHEMES DISCOVERY (Natural Language First + Collapsible Filters)
  // ========================
  function renderSchemeCardCompact(s) {
    const isSaved = state.savedSchemeIds.includes(s.id);
    return `
      <article class="scheme-card">
        <div class="scheme-card-head">
          <span class="badge ${s.level === "central" ? "badge-neutral" : "badge-mint"}">${esc(
            s.level === "central" ? t("filter_central") : t("filter_state")
          )}</span>
          <span class="badge ${benefitBadgeClass(s.benefit_type)}">${esc(t("bt_" + s.benefit_type))}</span>
        </div>
        <h3>${esc(schemeName(s))}</h3>
        <div class="scheme-benefit-box">${esc(schemeBenefitSummary(s))}</div>
        <div style="font-size:0.86rem;color:var(--text-secondary);"><strong>${esc(t("who_for_label"))}:</strong> ${esc(schemeDesc(s))}</div>
        <div class="scheme-card-actions">
          <button class="btn btn-primary btn-sm" data-open-scheme="${esc(s.id)}" type="button">${esc(t("btn_view_details"))}</button>
          <button class="btn btn-mint btn-sm" data-elig-scheme="${esc(s.id)}" type="button">${esc(t("btn_check_elig"))}</button>
          <button class="btn btn-secondary btn-sm" data-save-scheme="${esc(s.id)}" type="button">
            ${ICONS.bookmark}<span>${esc(isSaved ? t("btn_saved") : t("btn_save_scheme"))}</span>
          </button>
        </div>
      </article>
    `;
  }

  function bindSchemeCardClicks(root) {
    root.querySelectorAll("[data-open-scheme]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeSchemeId = b.dataset.openScheme;
        navigate("scheme-detail");
      })
    );
    root.querySelectorAll("[data-elig-scheme]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeSchemeId = b.dataset.eligScheme;
        ensureWizard(b.dataset.eligScheme);
        navigate("scheme-detail");
      })
    );
    root.querySelectorAll("[data-save-scheme]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.saveScheme;
        state.savedSchemeIds = state.savedSchemeIds.includes(id)
          ? state.savedSchemeIds.filter((x) => x !== id)
          : [...state.savedSchemeIds, id];
        saveJsonStorage("saathilens_saved_schemes", state.savedSchemeIds);
        renderCurrentView();
      })
    );
  }

  async function fetchFilteredSchemes() {
    const params = new URLSearchParams();
    if (state.schemeQuery.trim()) params.set("q", state.schemeQuery.trim());
    if (state.schemeCategory !== "all") params.set("category", state.schemeCategory);
    if (state.schemeLevel !== "all") params.set("level", state.schemeLevel);
    if (state.schemeBenefit !== "all") params.set("benefit_type", state.schemeBenefit);

    try {
      const data = await apiFetchJson("/api/schemes?" + params.toString(), {}, { timeoutMs: 12000, retries: 1, key: "schemes" });
      state.schemes = data.schemes || [];
      if (!params.toString()) saveJsonStorage("saathilens_cached_schemes", state.schemes);
    } catch (_) {
      state.schemes = loadJsonStorage("saathilens_cached_schemes", []);
    }
    if (state.currentView === "schemes") renderSchemes();
  }

  async function runMatcher() {
    const p = state.matcherProfile;
    const payload = {
      state: p.state || "Maharashtra",
      age: p.age ? Number(p.age) : null,
      gender: p.gender || null,
      occupation: p.occupation || null,
      income_inr: p.income_inr ? Number(p.income_inr) : null,
      owns_land: p.owns_land === "" ? null : p.owns_land === "true",
      has_ration_card: p.has_ration_card === "" ? null : p.has_ration_card === "true",
      tax_payer: p.tax_payer === "" ? null : p.tax_payer === "true",
    };
    try {
      state.matcherResults = await apiFetchJson(
        "/api/schemes/match",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) },
        { timeoutMs: 10000, retries: 1, key: "matcher" }
      );
      renderSchemes();
    } catch (_) {
      showToast("Could not compute matches right now. Please try again.");
    }
  }

  function renderSchemes() {
    const el = document.getElementById("view-schemes");
    const mp = state.matcherProfile;

    const matcherResultsHtml = state.matcherResults
      ? `<div style="margin-top:14px;">
          <h3 style="margin:0 0 8px;font-size:1rem;">${esc(t("strong_matches"))} (${state.matcherResults.strong_matches.length})</h3>
          ${
            state.matcherResults.strong_matches.length
              ? state.matcherResults.strong_matches
                  .map(
                    (m) => `
                <div class="card" style="margin-bottom:8px;">
                  <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
                    <strong>${esc(schemeName(m.scheme))}</strong>
                    <span class="badge ${benefitBadgeClass(m.scheme.benefit_type)}">${esc(t("bt_" + m.scheme.benefit_type))}</span>
                  </div>
                  <ul class="rule-list">
                    ${m.reasons.map((r) => `<li class="rule-item pass">${ICONS.check}<span>${esc(r)}</span></li>`).join("")}
                    ${m.missing_checks.slice(0, 2).map((u) => `<li class="rule-item unk">${ICONS.alert}<span>${esc(u)}</span></li>`).join("")}
                  </ul>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="btn btn-primary btn-sm" data-open-scheme="${esc(m.scheme.id)}" type="button">${esc(t("btn_view_details"))}</button>
                    <button class="btn btn-mint btn-sm" data-elig-scheme="${esc(m.scheme.id)}" type="button">${esc(t("btn_check_elig"))}</button>
                  </div>
                </div>`
                  )
                  .join("")
              : `<div class="card" style="color:var(--text-secondary);">${esc(t("no_matches"))}</div>`
          }
        </div>`
      : "";

    const matcherHtml = state.showMatcher
      ? `<div class="card card-mint" style="margin-bottom:14px;">
          <h2 class="section-title">${esc(t("matcher_title"))}</h2>
          <p style="margin:4px 0 12px;font-size:0.9rem;color:var(--text-secondary);">${esc(t("matcher_sub"))}</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
            <label style="font-size:0.86rem;">State
              <select class="select-field" id="mpState">
                <option value="Maharashtra" ${mp.state === "Maharashtra" ? "selected" : ""}>Maharashtra</option>
                <option value="Other State" ${mp.state === "Other State" ? "selected" : ""}>Other Indian State</option>
              </select>
            </label>
            <label style="font-size:0.86rem;">Occupation
              <select class="select-field" id="mpOcc">
                <option value="">Any</option>
                <option value="farmer" ${mp.occupation === "farmer" ? "selected" : ""}>Farmer</option>
                <option value="student" ${mp.occupation === "student" ? "selected" : ""}>Student</option>
                <option value="business" ${mp.occupation === "business" ? "selected" : ""}>Small Business</option>
                <option value="artisan" ${mp.occupation === "artisan" ? "selected" : ""}>Traditional Artisan</option>
                <option value="homemaker" ${mp.occupation === "homemaker" ? "selected" : ""}>Homemaker / Women</option>
                <option value="senior" ${mp.occupation === "senior" ? "selected" : ""}>Senior Citizen</option>
              </select>
            </label>
            <label style="font-size:0.86rem;">Gender
              <select class="select-field" id="mpGender">
                <option value="">Any</option>
                <option value="female" ${mp.gender === "female" ? "selected" : ""}>Female</option>
                <option value="male" ${mp.gender === "male" ? "selected" : ""}>Male</option>
              </select>
            </label>
            <label style="font-size:0.86rem;">Age
              <input class="input-field" id="mpAge" type="number" min="0" max="120" value="${esc(mp.age)}" placeholder="e.g. 38" />
            </label>
            <label style="font-size:0.86rem;">Annual Income (₹)
              <input class="input-field" id="mpIncome" type="number" min="0" value="${esc(mp.income_inr)}" placeholder="e.g. 180000" />
            </label>
            <label style="font-size:0.86rem;">Agri Land?
              <select class="select-field" id="mpLand">
                <option value="">Not sure</option>
                <option value="true" ${mp.owns_land === "true" ? "selected" : ""}>Yes</option>
                <option value="false" ${mp.owns_land === "false" ? "selected" : ""}>No</option>
              </select>
            </label>
          </div>
          <button class="btn btn-primary" style="margin-top:12px;" id="runMatcherBtn" type="button">
            ${ICONS.check}<span>${esc(t("btn_calc_matches"))}</span>
          </button>
          ${matcherResultsHtml}
        </div>`
      : "";

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
        <div>
          <h1 class="page-greeting">${esc(t("schemes_title"))}</h1>
          <p class="page-sub" style="margin-bottom:12px;">${esc(t("schemes_sub"))}</p>
        </div>
        <button class="btn ${state.showMatcher ? "btn-secondary" : "btn-primary"} btn-sm" id="toggleMatcherBtn" type="button">
          ${ICONS.checklist}<span>${esc(state.showMatcher ? t("btn_close_matcher") : t("btn_matcher"))}</span>
        </button>
      </div>

      ${matcherHtml}

      <div class="search-bar">
        <input id="schemeSearchInput" class="input-field" type="search" value="${esc(state.schemeQuery)}" placeholder="${esc(t("search_placeholder"))}" />
        <button id="schemeSearchBtn" class="btn btn-primary" type="button">${ICONS.search}<span>${esc(t("btn_search"))}</span></button>
      </div>

      <details class="accordion" ${state.showFilters ? "open" : ""} id="schemeFiltersAcc" style="margin-bottom:14px;">
        <summary><span>${esc(t("toggle_filters"))}</span><span>+</span></summary>
        <div class="accordion-body">
          <div class="chip-scroll">
            ${CATEGORIES.map(
              (c) => `<button class="filter-chip ${state.schemeCategory === c ? "active" : ""}" data-cat="${c}" type="button">
                ${esc(c === "all" ? t("all_categories") : t("cat_" + c))}
              </button>`
            ).join("")}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
            <select id="filterLevel" class="select-field" aria-label="Government level">
              <option value="all" ${state.schemeLevel === "all" ? "selected" : ""}>${esc(t("filter_all_levels"))}</option>
              <option value="central" ${state.schemeLevel === "central" ? "selected" : ""}>${esc(t("filter_central"))}</option>
              <option value="state" ${state.schemeLevel === "state" ? "selected" : ""}>${esc(t("filter_state"))}</option>
            </select>
            <select id="filterBenefit" class="select-field" aria-label="Benefit type">
              ${BENEFIT_TYPES.map(
                (bt) => `<option value="${bt}" ${state.schemeBenefit === bt ? "selected" : ""}>${esc(
                  bt === "all" ? t("filter_all_benefits") : t("bt_" + bt)
                )}</option>`
              ).join("")}
            </select>
            <button id="clearFiltersBtn" class="btn btn-secondary" type="button">Reset</button>
          </div>
        </div>
      </details>

      <div class="scheme-list">
        ${
          state.schemes.length
            ? state.schemes.map((s) => renderSchemeCardCompact(s)).join("")
            : `<div class="card" style="grid-column:1 / -1;">
                <p style="margin:0 0 10px;color:var(--text-secondary);">${esc(t("no_matches"))}</p>
                <button class="btn btn-secondary btn-sm" id="resetEmptyFilters" type="button">Show all schemes</button>
              </div>`
        }
      </div>

      <div class="disclaimer-bar">${esc(t("disclaimer_short"))}</div>
    `;

    document.getElementById("schemeFiltersAcc")?.addEventListener("toggle", (e) => {
      state.showFilters = e.target.open;
    });
    document.getElementById("toggleMatcherBtn").addEventListener("click", () => {
      state.showMatcher = !state.showMatcher;
      renderSchemes();
    });
    const searchInput = document.getElementById("schemeSearchInput");
    document.getElementById("schemeSearchBtn").addEventListener("click", () => {
      state.schemeQuery = searchInput.value;
      fetchFilteredSchemes();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        state.schemeQuery = searchInput.value;
        fetchFilteredSchemes();
      }
    });
    el.querySelectorAll("[data-cat]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.schemeCategory = btn.dataset.cat;
        fetchFilteredSchemes();
      })
    );
    document.getElementById("filterLevel")?.addEventListener("change", (e) => {
      state.schemeLevel = e.target.value;
      fetchFilteredSchemes();
    });
    document.getElementById("filterBenefit")?.addEventListener("change", (e) => {
      state.schemeBenefit = e.target.value;
      fetchFilteredSchemes();
    });
    const resetAll = () => {
      state.schemeQuery = "";
      state.schemeCategory = "all";
      state.schemeLevel = "all";
      state.schemeBenefit = "all";
      fetchFilteredSchemes();
    };
    document.getElementById("clearFiltersBtn")?.addEventListener("click", resetAll);
    document.getElementById("resetEmptyFilters")?.addEventListener("click", resetAll);

    if (state.showMatcher) {
      const bindMp = (id, key) => {
        const inp = document.getElementById(id);
        if (inp) inp.addEventListener("change", () => (state.matcherProfile[key] = inp.value));
      };
      bindMp("mpState", "state");
      bindMp("mpOcc", "occupation");
      bindMp("mpGender", "gender");
      bindMp("mpAge", "age");
      bindMp("mpIncome", "income_inr");
      bindMp("mpLand", "owns_land");
      document.getElementById("runMatcherBtn")?.addEventListener("click", () => {
        state.matcherProfile.age = document.getElementById("mpAge").value;
        state.matcherProfile.income_inr = document.getElementById("mpIncome").value;
        runMatcher();
      });
    }

    bindSchemeCardClicks(el);
  }

  // ========================
  // 5. SCHEME DETAIL + PERSISTENT WIZARD + ALTERNATIVES
  // ========================
  function ensureWizard(schemeId, reset = false) {
    if (reset || !state.wizards[schemeId]) {
      state.wizards[schemeId] = { step: 0, answers: {}, result: null };
    }
  }

  async function finishWizard(schemeId) {
    const wiz = state.wizards[schemeId];
    if (!wiz) return;
    try {
      wiz.result = await apiFetchJson(
        `/api/schemes/${encodeURIComponent(schemeId)}/eligibility`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: wiz.answers }),
        },
        { timeoutMs: 10000, retries: 1 }
      );
      renderSchemeDetail();
    } catch (_) {
      showToast("Could not run eligibility check right now.");
    }
  }

  function renderSchemeDetail() {
    const el = document.getElementById("view-scheme-detail");
    const scheme = state.schemes.find((s) => s.id === state.activeSchemeId);
    if (!scheme) {
      apiFetchJson(`/api/schemes/${encodeURIComponent(state.activeSchemeId || "pm-kisan")}`)
        .then((s) => {
          if (s && s.id) {
            state.schemes.push(s);
            renderSchemeDetail();
          }
        })
        .catch(() => navigate("schemes"));
      return;
    }

    const isSaved = state.savedSchemeIds.includes(scheme.id);
    const docsDone = state.schemeDocsDone[scheme.id] || {};
    const totalDocs = scheme.required_documents.length;
    const readyDocs = scheme.required_documents.filter((d) => docsDone[d.id]).length;
    const docPct = totalDocs ? Math.round((readyDocs / totalDocs) * 100) : 0;
    const wiz = state.wizards[scheme.id];

    let wizardHtml = "";
    if (wiz) {
      const qs = scheme.eligibility_questions || [];
      if (wiz.result) {
        const r = wiz.result;
        const badgeCls =
          r.status === "potentially_eligible"
            ? "badge-success"
            : r.status === "does_not_meet_criteria"
            ? "badge-error"
            : "badge-saffron";
        const altsHtml =
          (r.alternatives || []).length > 0
            ? `<div style="margin-top:12px;">
                <strong style="font-size:0.95rem;">${esc(t("alt_schemes_title"))}</strong>
                <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
                  ${r.alternatives
                    .map(
                      (a) => `<button class="sample-card" data-open-scheme="${esc(a.id)}" type="button">
                        <div class="sample-meta">
                          <div class="sample-title">${esc(schemeName(a))}</div>
                          <div class="sample-desc">${esc(a.benefit_amount)}</div>
                        </div>
                        <span class="badge badge-mint">${esc(t("btn_view_details"))}</span>
                      </button>`
                    )
                    .join("")}
                </div>
              </div>`
            : "";

        wizardHtml = `
          <div class="wizard-card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <h2 class="section-title">${esc(t("wiz_title"))}</h2>
              <span class="badge ${badgeCls}">${esc(t("status_" + r.status))}</span>
            </div>
            <p style="margin:10px 0;font-size:0.96rem;">${esc(r.next_action)}</p>
            <ul class="rule-list">
              ${(r.passed || []).map((x) => `<li class="rule-item pass">${ICONS.check}<span>${esc(x)}</span></li>`).join("")}
              ${(r.failed || []).map((x) => `<li class="rule-item fail">${ICONS.alert}<span>${esc(x)}</span></li>`).join("")}
              ${(r.unknown || []).map((x) => `<li class="rule-item unk">${ICONS.alert}<span>${esc(x)}</span></li>`).join("")}
            </ul>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <button class="btn btn-secondary btn-sm" id="wizRestartBtn" type="button">${esc(t("wiz_restart"))}</button>
              <button class="btn btn-primary btn-sm" id="wizJumpDocsBtn" type="button">${esc(t("acc_docs"))}</button>
            </div>
            ${altsHtml}
          </div>
        `;
      } else if (wiz.step < qs.length) {
        const q = qs[wiz.step];
        const qText = q[state.lang] || q.en;
        const pct = Math.round(((wiz.step + 1) / qs.length) * 100);
        let controls = "";
        if (q.type === "boolean") {
          controls = `<div class="wizard-options">
            <button class="btn btn-primary" data-wiz-val="true" type="button">${esc(t("wiz_yes"))}</button>
            <button class="btn btn-secondary" data-wiz-val="false" type="button">${esc(t("wiz_no"))}</button>
            <button class="btn btn-secondary" data-wiz-val="unknown" type="button">${esc(t("wiz_idk"))}</button>
            <button class="btn btn-secondary" data-wiz-val="skip" type="button">${esc(t("wiz_skip"))}</button>
          </div>`;
        } else if (q.type === "select") {
          controls = `<div class="wizard-options">
            ${(q.options || []).map((opt) => `<button class="btn btn-primary" data-wiz-val="${esc(opt)}" type="button">${esc(opt)}</button>`).join("")}
            <button class="btn btn-secondary" data-wiz-val="unknown" type="button">${esc(t("wiz_idk"))}</button>
            <button class="btn btn-secondary" data-wiz-val="skip" type="button">${esc(t("wiz_skip"))}</button>
          </div>`;
        } else {
          controls = `<div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="wizNumInput" class="input-field" style="flex:1;min-width:140px;" type="number" min="0" placeholder="Enter number" />
            <button class="btn btn-primary" id="wizNumNext" type="button">${esc(t("wiz_next"))}</button>
            <button class="btn btn-secondary" data-wiz-val="unknown" type="button">${esc(t("wiz_idk"))}</button>
          </div>`;
        }
        wizardHtml = `
          <div class="wizard-card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:0.86rem;color:var(--text-secondary);">
              <strong>${esc(t("wiz_title"))}</strong>
              <span>${wiz.step + 1} / ${qs.length}</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div class="wizard-q">${esc(qText)}</div>
            ${controls}
          </div>`;
      }
    }

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <button class="btn btn-secondary btn-sm" id="schemeBackBtn" type="button">${ICONS.arrowLeft}<span>${esc(t("back"))}</span></button>
        <span class="badge badge-neutral">${esc(t("last_verified"))}: ${esc(scheme.last_verified_date)}</span>
      </div>

      <div class="doc-hero">
        <div class="scheme-card-head" style="margin-bottom:8px;">
          <span class="badge ${scheme.level === "central" ? "badge-neutral" : "badge-mint"}">${esc(
            scheme.level === "central" ? t("filter_central") : t("filter_state")
          )}</span>
          <span class="badge ${benefitBadgeClass(scheme.benefit_type)}">${esc(t("bt_" + scheme.benefit_type))}</span>
        </div>
        <h1 class="doc-hero-title">${esc(schemeName(scheme))}</h1>
        <div style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:8px;">${esc(scheme.department)}</div>
        <p style="margin:0 0 12px;">${esc(schemeBenefitSummary(scheme))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button class="btn btn-primary" id="startEligBtn" type="button">${ICONS.checklist}<span>${esc(t("btn_check_elig"))}</span></button>
          <button class="btn btn-mint" id="listenSchemeBtn" type="button">${ICONS.volume}<span>${esc(t("btn_listen_scheme"))}</span></button>
          <a class="btn btn-secondary" href="${esc(scheme.official_url)}" target="_blank" rel="noopener">${ICONS.external}<span>${esc(t("btn_apply_portal"))}</span></a>
          <button class="btn btn-secondary" id="saveSchemeDetailBtn" type="button">${ICONS.bookmark}<span>${esc(isSaved ? t("btn_saved") : t("btn_save_scheme"))}</span></button>
        </div>
      </div>

      ${wizardHtml}

      <details class="accordion" id="schemeDocsAcc" open>
        <summary><span>${esc(t("doc_checklist_title"))} (${readyDocs}/${totalDocs})</span><span>+</span></summary>
        <div class="accordion-body">
          <div class="progress-track"><div class="progress-fill" style="width:${docPct}%;"></div></div>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin:0 0 10px;">${esc(t("doc_checklist_note"))}</p>
          ${scheme.required_documents
            .map(
              (d) => `
            <label class="checklist-item ${docsDone[d.id] ? "checked" : ""}">
              <input type="checkbox" data-sdoc="${esc(d.id)}" ${docsDone[d.id] ? "checked" : ""} />
              <div style="flex:1;">
                <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                  <strong class="check-text">${esc(d.name)}</strong>
                  <span class="badge ${d.requirement === "required" ? "badge-saffron" : "badge-neutral"}">${esc(
                t("doc_req_" + (d.requirement || "required"))
              )}</span>
                </div>
                <div style="font-size:0.86rem;color:var(--text-secondary);margin-top:3px;">${esc(d.why)}</div>
                <div style="font-size:0.84rem;color:var(--primary-dark);margin-top:2px;"><strong>${esc(t("where_to_get"))}:</strong> ${esc(d.where_to_get)}</div>
              </div>
            </label>`
            )
            .join("")}
          <button class="btn btn-secondary btn-sm" style="margin-top:8px;" id="copySchemeDocsBtn" type="button">${ICONS.copy}<span>${esc(t("copy_checklist"))}</span></button>
        </div>
      </details>

      <details class="accordion">
        <summary><span>${esc(t("elig_rules"))} &amp; ${esc(t("exclusions"))}</span><span>+</span></summary>
        <div class="accordion-body">
          <ul style="margin:0 0 12px;padding-left:18px;">${scheme.eligibility_rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
          <strong style="color:var(--warning);">${esc(t("exclusions"))}</strong>
          <ul style="margin:6px 0 0;padding-left:18px;color:var(--text-secondary);">${scheme.exclusions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </details>

      <details class="accordion">
        <summary><span>${esc(t("app_steps"))}</span><span>+</span></summary>
        <div class="accordion-body">
          <ol style="margin:0;padding-left:20px;">${scheme.application_steps.map((st) => `<li style="margin-bottom:6px;">${esc(st)}</li>`).join("")}</ol>
        </div>
      </details>

      <details class="accordion">
        <summary><span>${esc(t("why_this_source"))}</span><span>${ICONS.shield}</span></summary>
        <div class="accordion-body evidence-item" style="border-top:none;">
          <strong>${esc(scheme.source_title)}</strong>
          <div style="font-size:0.85rem;color:var(--text-secondary);margin:3px 0;">${esc(scheme.page_ref)} • ${esc(t("last_verified"))}: ${esc(scheme.last_verified_date)}</div>
          <div class="evidence-quote">${esc(scheme.source_excerpt)}</div>
          <a href="${esc(scheme.source_url)}" target="_blank" rel="noopener">${esc(scheme.source_url)}</a>
        </div>
      </details>

      <div class="disclaimer-bar">${esc(t("disclaimer_short"))}</div>
    `;

    document.getElementById("schemeBackBtn").addEventListener("click", () => goBack("schemes"));
    document.getElementById("startEligBtn").addEventListener("click", () => {
      ensureWizard(scheme.id, true);
      renderSchemeDetail();
    });
    document.getElementById("listenSchemeBtn").addEventListener("click", () =>
      speakText(`${schemeName(scheme)}. ${schemeBenefitSummary(scheme)}`)
    );
    document.getElementById("saveSchemeDetailBtn").addEventListener("click", () => {
      state.savedSchemeIds = state.savedSchemeIds.includes(scheme.id)
        ? state.savedSchemeIds.filter((x) => x !== scheme.id)
        : [...state.savedSchemeIds, scheme.id];
      saveJsonStorage("saathilens_saved_schemes", state.savedSchemeIds);
      renderSchemeDetail();
    });
    document.getElementById("copySchemeDocsBtn").addEventListener("click", () => {
      const txt =
        `${schemeName(scheme)} — Checklist:\n` +
        scheme.required_documents.map((d, i) => `${i + 1}. [${docsDone[d.id] ? "x" : " "}] ${d.name}`).join("\n");
      copyText(txt);
    });
    el.querySelectorAll("[data-sdoc]").forEach((cb) =>
      cb.addEventListener("change", () => {
        if (!state.schemeDocsDone[scheme.id]) state.schemeDocsDone[scheme.id] = {};
        state.schemeDocsDone[scheme.id][cb.dataset.sdoc] = cb.checked;
        renderSchemeDetail();
      })
    );
    el.querySelectorAll("[data-open-scheme]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeSchemeId = b.dataset.openScheme;
        renderSchemeDetail();
      })
    );
    document.getElementById("wizJumpDocsBtn")?.addEventListener("click", () => {
      const acc = document.getElementById("schemeDocsAcc");
      if (acc) {
        acc.open = true;
        acc.scrollIntoView({ behavior: "smooth" });
      }
    });

    if (wiz) {
      const qs = scheme.eligibility_questions || [];
      const advance = (val) => {
        const q = qs[wiz.step];
        if (q) wiz.answers[q.key] = val === "true" ? true : val === "false" ? false : val;
        wiz.step += 1;
        if (wiz.step >= qs.length) finishWizard(scheme.id);
        else renderSchemeDetail();
      };
      el.querySelectorAll("[data-wiz-val]").forEach((b) => b.addEventListener("click", () => advance(b.dataset.wizVal)));
      document.getElementById("wizNumNext")?.addEventListener("click", () => {
        const v = document.getElementById("wizNumInput").value.trim();
        advance(v === "" ? "unknown" : Number(v));
      });
      document.getElementById("wizRestartBtn")?.addEventListener("click", () => {
        ensureWizard(scheme.id, true);
        renderSchemeDetail();
      });
    }
  }

  // ========================
  // 6. MY FILES & PROFILE
  // ========================
  function renderFiles() {
    const el = document.getElementById("view-files");
    const savedSchemes = state.schemes.filter((s) => state.savedSchemeIds.includes(s.id));

    el.innerHTML = `
      <h1 class="page-greeting">${esc(t("files_title"))}</h1>
      <p class="page-sub">${esc(t("files_sub"))}</p>

      <div class="section-head" style="margin-top:8px;">
        <h2 class="section-title">${esc(t("sec_recent_docs"))} (${state.scannedDocs.length})</h2>
        <button class="btn btn-primary btn-sm" id="filesScanBtn" type="button">${ICONS.scan}<span>${esc(t("btn_scan_doc"))}</span></button>
      </div>
      ${
        state.scannedDocs.length
          ? `<div class="sample-list">${state.scannedDocs
              .map(
                (d) => `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                  <span class="badge ${d.is_offline_fallback ? "badge-saffron" : "badge-mint"}">${esc(
                    d.is_offline_fallback ? t("offline_badge") : t("live_badge")
                  )}</span>
                  <span style="font-size:0.8rem;color:var(--text-secondary);">${esc(d.createdAt || "")}</span>
                </div>
                <strong>${esc(d.overview?.document_type || "Document")}</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="btn btn-primary btn-sm" data-open-doc="${esc(d.id)}" type="button">${esc(t("btn_view_details"))}</button>
                  <button class="btn btn-danger-outline btn-sm" data-del-doc="${esc(d.id)}" type="button">${ICONS.trash}<span>${esc(t("btn_delete_doc"))}</span></button>
                </div>
              </div>`
              )
              .join("")}</div>`
          : `<div class="card" style="color:var(--text-secondary);">${esc(t("empty_recent"))}</div>`
      }

      <div class="section-head">
        <h2 class="section-title">${esc(t("saved_schemes_title"))} (${savedSchemes.length})</h2>
      </div>
      ${
        savedSchemes.length
          ? `<div class="scheme-list">${savedSchemes.map((s) => renderSchemeCardCompact(s)).join("")}</div>`
          : `<div class="card" style="color:var(--text-secondary);">${esc(t("empty_saved"))}</div>`
      }
    `;

    document.getElementById("filesScanBtn").addEventListener("click", () => navigate("scan"));
    el.querySelectorAll("[data-open-doc]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeDocId = b.dataset.openDoc;
        navigate("doc-intel");
      })
    );
    el.querySelectorAll("[data-del-doc]").forEach((b) =>
      b.addEventListener("click", () => {
        state.scannedDocs = state.scannedDocs.filter((d) => d.id !== b.dataset.delDoc);
        if (state.activeDocId === b.dataset.delDoc) state.activeDocId = null;
        renderFiles();
      })
    );
    bindSchemeCardClicks(el);
  }

  function renderProfile() {
    const el = document.getElementById("view-profile");
    el.innerHTML = `
      <h1 class="page-greeting">${esc(t("profile_title"))}</h1>
      <p class="page-sub">${esc(t("profile_sub"))}</p>

      <div class="card" style="margin-bottom:14px;">
        <h2 class="section-title" style="margin-bottom:10px;">${esc(t("pref_language"))}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn ${state.lang === "en" ? "btn-primary" : "btn-secondary"} btn-sm" data-set-lang="en" type="button">English</button>
          <button class="btn ${state.lang === "hi" ? "btn-primary" : "btn-secondary"} btn-sm" data-set-lang="hi" type="button">हिन्दी (Hindi)</button>
          <button class="btn ${state.lang === "mr" ? "btn-primary" : "btn-secondary"} btn-sm" data-set-lang="mr" type="button">मराठी (Marathi)</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px;">
          <label class="consent-row">
            <input id="prefLargeText" type="checkbox" ${state.largeText ? "checked" : ""} />
            <span>${esc(t("pref_large_text"))}</span>
          </label>
          <label class="consent-row">
            <input id="prefLowBw" type="checkbox" ${state.lowBandwidth ? "checked" : ""} />
            <span>${esc(t("pref_low_bw"))}</span>
          </label>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <h2 class="section-title" style="margin-bottom:10px;">${esc(t("pref_personalize"))}</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <label style="font-size:0.88rem;">${esc(t("pref_state"))}
            <select id="prefState" class="select-field">
              <option value="">Not set</option>
              <option value="Maharashtra" ${state.userState === "Maharashtra" ? "selected" : ""}>Maharashtra</option>
              <option value="All India" ${state.userState === "All India" ? "selected" : ""}>Other Indian State</option>
            </select>
          </label>
          <label style="font-size:0.88rem;">${esc(t("pref_occupation"))}
            <select id="prefOccupation" class="select-field">
              <option value="">Not set</option>
              <option value="farmer" ${state.userOccupation === "farmer" ? "selected" : ""}>Farmer</option>
              <option value="student" ${state.userOccupation === "student" ? "selected" : ""}>Student</option>
              <option value="business" ${state.userOccupation === "business" ? "selected" : ""}>Small Business / Artisan</option>
              <option value="homemaker" ${state.userOccupation === "homemaker" ? "selected" : ""}>Homemaker / Women</option>
              <option value="senior" ${state.userOccupation === "senior" ? "selected" : ""}>Senior Citizen</option>
            </select>
          </label>
        </div>
        <button id="savePrefsBtn" class="btn btn-primary" style="margin-top:12px;" type="button">${esc(t("btn_save_prefs"))}</button>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <h2 class="section-title" style="margin-bottom:6px;">${esc(t("privacy_title"))}</h2>
        <p style="margin:0 0 12px;font-size:0.93rem;color:var(--text-secondary);">${esc(t("privacy_body"))}</p>
        <button id="clearSessionBtn" class="btn btn-danger-outline" type="button">${ICONS.trash}<span>${esc(t("btn_clear_session"))}</span></button>
      </div>
    `;

    el.querySelectorAll("[data-set-lang]").forEach((b) =>
      b.addEventListener("click", () => setLanguage(b.dataset.setLang))
    );
    document.getElementById("prefLargeText").addEventListener("change", (e) => {
      state.largeText = e.target.checked;
      document.documentElement.classList.toggle("large-text", state.largeText);
      saveJsonStorage("saathilens_prefs", { ...loadJsonStorage("saathilens_prefs", {}), largeText: state.largeText });
    });
    document.getElementById("prefLowBw").addEventListener("change", (e) => {
      state.lowBandwidth = e.target.checked;
      saveJsonStorage("saathilens_prefs", { ...loadJsonStorage("saathilens_prefs", {}), lowBandwidth: state.lowBandwidth });
    });
    document.getElementById("savePrefsBtn").addEventListener("click", () => {
      state.userState = document.getElementById("prefState").value;
      state.userOccupation = document.getElementById("prefOccupation").value;
      saveJsonStorage("saathilens_prefs", {
        ...loadJsonStorage("saathilens_prefs", {}),
        userState: state.userState,
        userOccupation: state.userOccupation,
      });
      showToast("Preferences saved.");
    });
    document.getElementById("clearSessionBtn").addEventListener("click", () => {
      state.scannedDocs = [];
      state.activeDocId = null;
      state.queuedPages = [];
      state.chatMessages = [];
      state.savedSchemeIds = [];
      state.wizards = {};
      state.userState = "";
      state.userOccupation = "";
      try {
        localStorage.removeItem("saathilens_prefs");
        localStorage.removeItem("saathilens_saved_schemes");
      } catch (_) {}
      showToast("Session and local data cleared.");
      renderProfile();
    });
  }

  // ========================
  // 7. VOICE-FIRST CONTEXTUAL SAATHI ASSISTANT + GEMINI 4 LIVE
  // ========================
  function getContextualChips() {
    if (state.saathiSuggestions.length) return state.saathiSuggestions;
    if (getActiveDoc()) {
      return state.lang === "mr"
        ? ["हे आणखी सोप्या शब्दांत सांगा", "मला या योजनेचा लाभ मिळू शकतो का?", "कोणती कागदपत्रे लागतील?", "मी पुढे काय करावे?"]
        : state.lang === "hi"
        ? ["इसे और सरल शब्दों में समझाएं", "क्या मैं पात्र हूँ?", "कौन-कौन से दस्तावेज़ चाहिए?", "मुझे आगे क्या करना चाहिए?"]
        : ["Explain this more simply", "Am I eligible?", "What documents are missing?", "What should I do next?"];
    }
    if (state.currentView === "scheme-detail") {
      return state.lang === "mr"
        ? ["मला या योजनेचा लाभ मिळू शकतो का?", "कोणती कागदपत्रे लागतील?", "अर्ज कुठे करायचा?"]
        : state.lang === "hi"
        ? ["क्या मैं पात्र हूँ?", "कौन से दस्तावेज़ चाहिए?", "आवेदन कहाँ करें?"]
        : ["Am I eligible?", "What documents do I need?", "Where can I apply?"];
    }
    return state.lang === "mr"
      ? ["मी महाराष्ट्रातील शेतकरी आहे", "मला शिष्यवृत्ती हवी आहे", "ज्येष्ठ नागरिक पेन्शन"]
      : state.lang === "hi"
      ? ["मैं महाराष्ट्र का किसान हूँ", "मुझे छात्रवृत्ति चाहिए", "बुजुर्गों के लिए पेंशन"]
      : ["I am a farmer in Maharashtra", "I am a student from Maharashtra", "My mother is 65 years old"];
  }

  function renderSuggestions() {
    const strip = document.getElementById("saathiSuggestions");
    if (!strip) return;
    const chips = getContextualChips();
    strip.innerHTML = chips
      .map((c) => `<button class="suggestion-pill" data-sug="${esc(c)}" type="button">${esc(c)}</button>`)
      .join("");
    strip.querySelectorAll("[data-sug]").forEach((b) =>
      b.addEventListener("click", () => sendSaathiQuestion(b.dataset.sug))
    );
  }

  function openSaathi(tab = "qa", opts = {}) {
    state.saathiOpen = true;
    state.saathiTab = tab;
    document.getElementById("saathiBackdrop").classList.add("open");
    updateSaathiTabs();
    renderChatMessages();
    renderSuggestions();
    updateVoiceStateBar();
    if (opts.autoListen) {
      setTimeout(togglePushToTalk, 180);
    }
  }

  function closeSaathi() {
    state.saathiOpen = false;
    cancelPushToTalk();
    stopSpeaking();
    stopLiveVoice();
    document.getElementById("saathiBackdrop").classList.remove("open");
  }

  function updateSaathiTabs() {
    document.getElementById("tabSaathiQa").classList.toggle("active", state.saathiTab === "qa");
    document.getElementById("tabSaathiLive").classList.toggle("active", state.saathiTab === "live");
    document.getElementById("saathiQaPanel").style.display = state.saathiTab === "qa" ? "flex" : "none";
    document.getElementById("saathiLivePanel").style.display = state.saathiTab === "live" ? "flex" : "none";
    const doc = getActiveDoc();
    const scheme = state.currentView === "scheme-detail" ? state.schemes.find((x) => x.id === state.activeSchemeId) : null;
    const ctxEl = document.getElementById("saathiDocContext");
    if (ctxEl) {
      ctxEl.textContent = doc
        ? `Context: ${doc.overview?.document_type || "Scanned Document"}`
        : scheme
        ? `Context: ${schemeName(scheme)}`
        : t("tagline");
    }
  }

  function renderChatMessages() {
    const box = document.getElementById("saathiMessages");
    if (!state.chatMessages.length) {
      box.innerHTML = `<div class="chat-bubble ai">${esc(t("saathi_welcome"))}</div>`;
    } else {
      box.innerHTML = state.chatMessages
        .map((m, i) => {
          if (m.role === "user") return `<div class="chat-bubble user">${esc(m.text)}</div>`;
          const cites = (m.citations || []).length
            ? `<details class="accordion" style="margin-top:8px;">
                <summary style="min-height:42px;font-size:0.86rem;padding:8px 12px;"><span>${esc(t("source_evidence"))} (${m.citations.length})</span><span>+</span></summary>
                <div class="accordion-body" style="padding:10px 12px;">
                  ${m.citations
                    .map(
                      (c) => `<div class="evidence-item" style="padding-top:6px;margin-top:6px;">
                        <span class="badge ${c.evidence_type === "uploaded_document" ? "badge-saffron" : "badge-mint"}">${esc(
                          c.evidence_type === "uploaded_document" ? "Uploaded Document" : "Official Guideline"
                        )}</span>
                        <div style="font-weight:700;margin-top:4px;">${esc(c.source_title)} (${esc(c.page_or_section)})</div>
                        <div class="evidence-quote">${esc(c.supporting_text)}</div>
                        ${c.source_url ? `<a href="${esc(c.source_url)}" target="_blank" rel="noopener">${esc(c.source_url)}</a>` : ""}
                      </div>`
                    )
                    .join("")}
                </div>
              </details>`
            : "";
          return `
            <div class="chat-bubble ai">
              ${m.is_offline_fallback ? `<span class="badge badge-saffron" style="margin-bottom:6px;">${esc(t("offline_badge"))}</span>` : ""}
              <div>${esc(m.text)}</div>
              <div style="display:flex;gap:6px;margin-top:8px;">
                <button class="btn btn-secondary btn-sm" style="min-height:40px;padding:4px 10px;" data-replay-msg="${i}" type="button">${ICONS.volume}<span>${esc(t("btn_replay"))}</span></button>
              </div>
              ${cites}
            </div>`;
        })
        .join("");
    }
    if (state.saathiBusy) {
      box.innerHTML += `<div class="chat-bubble ai" style="display:flex;align-items:center;gap:8px;"><span class="spinner"></span><span>${esc(t("saathi_processing"))}</span></div>`;
    }
    box.scrollTop = box.scrollHeight;
    box.querySelectorAll("[data-replay-msg]").forEach((b) =>
      b.addEventListener("click", () => {
        const msg = state.chatMessages[Number(b.dataset.replayMsg)];
        if (msg) speakText(msg.text);
      })
    );
  }

  async function sendSaathiQuestion(rawText) {
    const text = (rawText || "").trim();
    if (!text || state.saathiBusy) return;
    stopSpeaking();
    state.chatMessages.push({ role: "user", text });
    state.saathiBusy = true;
    renderChatMessages();
    updateVoiceStateBar();

    const inp = document.getElementById("saathiInput");
    if (inp) inp.value = "";

    try {
      const data = await apiFetchJson(
        "/api/assistant/ask",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            lang: state.lang,
            active_document: getActiveDoc(),
            history: state.chatMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            scheme_hint: state.currentView === "scheme-detail" ? state.activeSchemeId : null,
            session_facts: collectSessionFacts(),
            checked_documents: collectCheckedDocs(),
          }),
        },
        { timeoutMs: 25000, retries: 1, key: "saathi_ask" }
      );
      state.chatMessages.push({
        role: "ai",
        text: data.reply,
        citations: data.citations || [],
        is_offline_fallback: Boolean(data.is_offline_fallback),
      });
      if (Array.isArray(data.follow_up_suggestions) && data.follow_up_suggestions.length) {
        state.saathiSuggestions = data.follow_up_suggestions;
      }
      speakText(data.reply);
    } catch (err) {
      state.chatMessages.push({
        role: "ai",
        text: err.message || "Could not reach Saathi right now. Please try again.",
        citations: [],
      });
    } finally {
      state.saathiBusy = false;
      renderChatMessages();
      renderSuggestions();
      updateVoiceStateBar();
    }
  }

  function cancelPushToTalk() {
    if (state.recognition) {
      try { state.recognition.abort(); } catch (_) {}
      state.recognition = null;
    }
    state.isRecognizing = false;
    stopMicVisualizer();
    updateVoiceStateBar();
  }

  function togglePushToTalk() {
    stopSpeaking();
    if (state.isRecognizing) {
      if (state.recognition) state.recognition.stop();
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast(t("mic_denied_fallback"));
      document.getElementById("saathiInput")?.focus();
      return;
    }
    const rec = new SR();
    rec.lang = state.lang === "hi" ? "hi-IN" : state.lang === "mr" ? "mr-IN" : "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    state.recognition = rec;

    rec.onstart = () => {
      state.isRecognizing = true;
      startMicVisualizer();
      updateVoiceStateBar();
    };
    rec.onresult = (evt) => {
      let transcript = "";
      for (let i = 0; i < evt.results.length; i++) transcript += evt.results[i][0].transcript;
      const inp = document.getElementById("saathiInput");
      if (inp) inp.value = transcript;
    };
    rec.onerror = (evt) => {
      showToast(evt.error === "not-allowed" ? t("mic_denied_fallback") : "Could not hear clearly. Please type or try again.");
      if (evt.error === "not-allowed") document.getElementById("saathiInput")?.focus();
    };
    rec.onend = () => {
      state.isRecognizing = false;
      stopMicVisualizer();
      updateVoiceStateBar();
    };
    rec.start();
  }

  // Gemini 4 Live Real-Time Bidirectional Voice WebSocket
  function stopLiveAudio() {
    state.liveSources.forEach((s) => {
      try { s.stop(); } catch (_) {}
    });
    state.liveSources = [];
    if (state.livePlaybackCtx) state.liveNextPlay = state.livePlaybackCtx.currentTime;
  }

  function playLivePcm24k(buf) {
    if (!state.livePlaybackCtx) return;
    const pcm16 = new Int16Array(buf);
    if (!pcm16.length) return;
    const f32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) f32[i] = pcm16[i] / 32768.0;
    const ab = state.livePlaybackCtx.createBuffer(1, f32.length, 24000);
    ab.copyToChannel(f32, 0);
    const src = state.livePlaybackCtx.createBufferSource();
    src.buffer = ab;
    src.connect(state.livePlaybackCtx.destination);
    const now = state.livePlaybackCtx.currentTime;
    if (state.liveNextPlay < now + 0.02) state.liveNextPlay = now + 0.04;
    src.start(state.liveNextPlay);
    state.liveNextPlay += ab.duration;
    state.liveSources.push(src);
    src.onended = () => (state.liveSources = state.liveSources.filter((x) => x !== src));
  }

  async function startLiveVoice() {
    const box = document.getElementById("liveTranscriptBox");
    const evBox = document.getElementById("liveEventBox");
    const lbl = document.getElementById("liveToggleLabel");
    box.textContent = "Connecting to Gemini 4 Live...";
    evBox.innerHTML = "";

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    state.livePlaybackCtx = new AudioCtx({ sampleRate: 24000 });
    await state.livePlaybackCtx.resume();
    state.liveNextPlay = state.livePlaybackCtx.currentTime;

    try {
      state.liveMicStream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      state.liveCaptureCtx = new AudioCtx();
      const source = state.liveCaptureCtx.createMediaStreamSource(state.liveMicStream);
      await state.liveCaptureCtx.audioWorklet.addModule("/pcm-capture-worklet.js");
      state.liveWorklet = new AudioWorkletNode(state.liveCaptureCtx, "pcm-capture-processor");
      state.liveWorklet.port.onmessage = (e) => {
        if (state.liveWs && state.liveWs.readyState === WebSocket.OPEN) state.liveWs.send(e.data);
      };
      source.connect(state.liveWorklet);
      state.liveWorklet.connect(state.liveCaptureCtx.destination);
    } catch (_) {
      box.textContent = t("mic_denied_fallback");
      stopLiveVoice();
      return;
    }

    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    state.liveWs = new WebSocket(`${proto}//${location.host}/live?lang=${encodeURIComponent(state.lang)}`);
    state.liveWs.binaryType = "arraybuffer";
    state.liveWs.onopen = () => {
      state.liveActive = true;
      lbl.textContent = t("live_stop");
      box.textContent = t("saathi_listening");
    };
    state.liveWs.onmessage = (evt) => {
      if (evt.data instanceof ArrayBuffer) {
        playLivePcm24k(evt.data);
        return;
      }
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "user_transcript") {
          state.liveTranscript = "";
          box.textContent = "You: " + msg.text;
        } else if (msg.type === "model_transcript") {
          state.liveTranscript += msg.text;
          box.textContent = state.liveTranscript;
        } else if (msg.type === "interrupted") {
          stopLiveAudio();
        } else if (msg.type === "citation" && msg.citations) {
          evBox.innerHTML = msg.citations
            .map(
              (c) => `<div class="card" style="margin-top:8px;">
                <span class="badge badge-mint">${esc(c.scheme)} • ${esc(c.page)}</span>
                <div style="font-size:0.88rem;margin:6px 0;">${esc(c.snippet)}</div>
                <a href="${esc(c.source_url)}" target="_blank" rel="noopener">${esc(c.source_url)}</a>
              </div>`
            )
            .join("");
        } else if (msg.type === "handoff") {
          evBox.innerHTML = `<div class="card card-warning" style="margin-top:8px;">
            <strong>${esc(msg.reason)}</strong>
            <div style="font-size:0.88rem;margin-top:4px;">${esc(msg.helpline || "")}</div>
          </div>`;
        } else if (msg.type === "status" && msg.status === "error") {
          box.textContent = msg.message || "Live error.";
        }
      } catch (_) {}
    };
    state.liveWs.onclose = () => stopLiveVoice();
  }

  function stopLiveVoice() {
    state.liveActive = false;
    const lbl = document.getElementById("liveToggleLabel");
    if (lbl) lbl.textContent = t("live_start");
    if (state.liveWorklet) { state.liveWorklet.disconnect(); state.liveWorklet = null; }
    if (state.liveMicStream) { state.liveMicStream.getTracks().forEach((x) => x.stop()); state.liveMicStream = null; }
    if (state.liveCaptureCtx) { state.liveCaptureCtx.close().catch(() => {}); state.liveCaptureCtx = null; }
    stopLiveAudio();
    if (state.livePlaybackCtx) { state.livePlaybackCtx.close().catch(() => {}); state.livePlaybackCtx = null; }
    if (state.liveWs) {
      const ws = state.liveWs;
      state.liveWs = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close(1000);
    }
  }

  function setLanguage(lang) {
    state.lang = lang;
    state.saathiSuggestions = [];
    saveJsonStorage("saathilens_prefs", { ...loadJsonStorage("saathilens_prefs", {}), lang });
    hydrateStaticChrome();
    renderCurrentView();
    if (state.saathiOpen) {
      updateSaathiTabs();
      renderChatMessages();
      renderSuggestions();
    }
  }

  async function init() {
    hydrateStaticChrome();

    window.addEventListener("online", () => {
      state.isOnline = true;
      hydrateStaticChrome();
      fetchFilteredSchemes();
    });
    window.addEventListener("offline", () => {
      state.isOnline = false;
      hydrateStaticChrome();
    });

    document.querySelectorAll("[data-nav]").forEach((btn) =>
      btn.addEventListener("click", () => navigate(btn.dataset.nav))
    );
    document.querySelectorAll(".lang-btn").forEach((btn) =>
      btn.addEventListener("click", () => setLanguage(btn.dataset.lang))
    );
    document.getElementById("docUploadInput").addEventListener("change", (e) => {
      handleUploadedFiles(e.target.files);
      e.target.value = "";
    });

    document.getElementById("saathiFab").addEventListener("click", () => openSaathi("qa"));
    document.getElementById("closeSaathiBtn").addEventListener("click", closeSaathi);
    document.getElementById("saathiBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "saathiBackdrop") closeSaathi();
    });
    document.getElementById("tabSaathiQa").addEventListener("click", () => {
      state.saathiTab = "qa";
      updateSaathiTabs();
    });
    document.getElementById("tabSaathiLive").addEventListener("click", () => {
      state.saathiTab = "live";
      updateSaathiTabs();
    });
    document.getElementById("saathiSendBtn").addEventListener("click", () =>
      sendSaathiQuestion(document.getElementById("saathiInput").value)
    );
    document.getElementById("saathiInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") sendSaathiQuestion(e.target.value);
    });
    document.getElementById("pttBtn").addEventListener("click", togglePushToTalk);
    document.getElementById("cancelVoiceBtn").addEventListener("click", cancelPushToTalk);
    document.getElementById("stopSpeechBtn").addEventListener("click", stopSpeaking);
    document.getElementById("replaySpeechBtn").addEventListener("click", () => speakText(state.lastSpokenText));
    document.getElementById("liveToggleBtn").addEventListener("click", () => {
      if (state.liveActive) stopLiveVoice();
      else startLiveVoice();
    });

    renderHome();

    try {
      const [sJson, dJson] = await Promise.all([
        apiFetchJson("/api/schemes", {}, { timeoutMs: 10000 }),
        apiFetchJson("/api/samples", {}, { timeoutMs: 10000 }),
      ]);
      state.schemes = sJson.schemes || [];
      state.samples = dJson.samples || [];
      saveJsonStorage("saathilens_cached_schemes", state.schemes);
      if (state.currentView === "home") renderHome();
    } catch (_) {
      // Cached schemes stay usable offline
    }
  }

  init();
})();
