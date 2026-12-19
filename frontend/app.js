(() => {
  const LANGUAGES = [
    { code: "hi", label: "हिन्दी • HI", prompt: "नोटिस की तरफ कैमरा रखें और बोलें" },
    { code: "mr", label: "मराठी • MR", prompt: "कागदपत्राकडे कॅमेरा धरा आणि बोला" },
    { code: "en", label: "English • EN", prompt: "Point camera at a notice & speak" },
  ];

  let langIndex = 0;
  let ws = null;
  let isLive = false;
  let cameraEnabled = true;
  let videoStream = null;
  let micStream = null;
  let captureCtx = null;
  let playbackCtx = null;
  let workletNode = null;
  let fallbackProcessor = null;
  let frameTimer = null;
  let nextPlayTime = 0;
  let activeAudioSources = [];
  let modelTranscriptBuffer = "";

  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const langChip = document.getElementById("langChip");
  const errorBanner = document.getElementById("errorBanner");
  const errorText = document.getElementById("errorText");
  const dismissErrorBtn = document.getElementById("dismissErrorBtn");
  const cameraPreview = document.getElementById("cameraPreview");
  const scanPromptText = document.getElementById("scanPromptText");
  const liveCaptionBar = document.getElementById("liveCaptionBar");
  const micBtn = document.getElementById("micBtn");
  const micBtnLabel = document.getElementById("micBtnLabel");
  const camToggleBtn = document.getElementById("camToggleBtn");
  const explainAnswer = document.getElementById("explainAnswer");
  const citationsList = document.getElementById("citationsList");
  const checklistContainer = document.getElementById("checklistContainer");
  const handoffContainer = document.getElementById("handoffContainer");
  const frameCanvas = document.getElementById("frameCanvas");
  const navButtons = Array.from(document.querySelectorAll(".nav-btn"));
  const screens = {
    scan: document.getElementById("screen-scan"),
    explain: document.getElementById("screen-explain"),
    checklist: document.getElementById("screen-checklist"),
    handoff: document.getElementById("screen-handoff"),
  };

  function showError(msg) {
    errorText.textContent = msg;
    errorBanner.hidden = false;
  }

  function clearError() {
    errorBanner.hidden = true;
    errorText.textContent = "";
  }

  function setStatus(state, label) {
    statusDot.className = "brand-dot " + (state || "");
    statusText.textContent = label;
  }

  function switchScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
    navButtons.forEach((btn) => {
      const isTarget = btn.dataset.screen === name;
      btn.classList.toggle("active", isTarget);
      if (isTarget) {
        btn.classList.remove("has-update");
      }
    });
  }

  function markTabUpdated(name) {
    const btn = navButtons.find((b) => b.dataset.screen === name);
    if (btn && !btn.classList.contains("active")) {
      btn.classList.add("has-update");
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchScreen(btn.dataset.screen));
  });

  dismissErrorBtn.addEventListener("click", clearError);

  function updateLanguageUI() {
    const current = LANGUAGES[langIndex];
    langChip.textContent = current.label;
    scanPromptText.textContent = current.prompt;
  }

  langChip.addEventListener("click", () => {
    langIndex = (langIndex + 1) % LANGUAGES.length;
    updateLanguageUI();
    if (isLive) {
      stopSession().then(() => startSession());
    }
  });

  async function initCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showError("Camera/Mic requires HTTPS or localhost in this browser.");
      return false;
    }
    try {
      videoStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      cameraPreview.srcObject = videoStream;
      cameraEnabled = true;
      camToggleBtn.textContent = "Cam On";
      return true;
    } catch (err) {
      cameraEnabled = false;
      camToggleBtn.textContent = "Cam Off";
      showError("Camera permission denied or unavailable (" + err.name + "). Voice still works.");
      return false;
    }
  }

  camToggleBtn.addEventListener("click", async () => {
    if (cameraEnabled && videoStream) {
      videoStream.getTracks().forEach((t) => t.stop());
      videoStream = null;
      cameraPreview.srcObject = null;
      cameraEnabled = false;
      camToggleBtn.textContent = "Cam Off";
    } else {
      await initCamera();
    }
  });

  function stopAudioPlayback() {
    activeAudioSources.forEach((src) => {
      try {
        src.stop();
      } catch (_) {}
    });
    activeAudioSources = [];
    if (playbackCtx) {
      nextPlayTime = playbackCtx.currentTime;
    }
  }

  function playPcm24k(arrayBuffer) {
    if (!playbackCtx) return;
    if (playbackCtx.state === "suspended") {
      playbackCtx.resume().catch(() => {});
    }
    const pcm16 = new Int16Array(arrayBuffer);
    if (pcm16.length === 0) return;

    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768.0;
    }

    const audioBuffer = playbackCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = playbackCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(playbackCtx.destination);

    const now = playbackCtx.currentTime;
    if (nextPlayTime < now + 0.02) {
      nextPlayTime = now + 0.04;
    }
    source.start(nextPlayTime);
    nextPlayTime += audioBuffer.duration;
    activeAudioSources.push(source);
    source.onended = () => {
      activeAudioSources = activeAudioSources.filter((s) => s !== source);
    };
  }

  function startFramePump() {
    if (frameTimer) clearInterval(frameTimer);
    frameTimer = setInterval(() => {
      if (!ws || ws.readyState !== WebSocket.OPEN || !cameraEnabled) return;
      if (!cameraPreview.videoWidth || !cameraPreview.videoHeight) return;

      const targetW = Math.min(768, cameraPreview.videoWidth);
      const scale = targetW / cameraPreview.videoWidth;
      const targetH = Math.round(cameraPreview.videoHeight * scale);
      frameCanvas.width = targetW;
      frameCanvas.height = targetH;

      const ctx = frameCanvas.getContext("2d");
      ctx.drawImage(cameraPreview, 0, 0, targetW, targetH);
      const dataUrl = frameCanvas.toDataURL("image/jpeg", 0.72);
      const base64 = dataUrl.split(",")[1];
      if (base64) {
        ws.send(JSON.stringify({ type: "frame", data: base64 }));
      }
    }, 1000);
  }

  async function startMicCapture() {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    captureCtx = new AudioCtx();
    const source = captureCtx.createMediaStreamSource(micStream);

    if (captureCtx.audioWorklet) {
      await captureCtx.audioWorklet.addModule("/pcm-capture-worklet.js");
      workletNode = new AudioWorkletNode(captureCtx, "pcm-capture-processor");
      workletNode.port.onmessage = (event) => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(event.data);
        }
      };
      source.connect(workletNode);
      workletNode.connect(captureCtx.destination);
    } else {
      // Fallback for browsers without AudioWorklet
      fallbackProcessor = captureCtx.createScriptProcessor(4096, 1, 1);
      const ratio = captureCtx.sampleRate / 16000;
      fallbackProcessor.onaudioprocess = (evt) => {
        if (!ws || ws.readyState !== WebSocket.OPEN) return;
        const input = evt.inputBuffer.getChannelData(0);
        const outLen = Math.floor(input.length / ratio);
        const pcm16 = new Int16Array(outLen);
        for (let i = 0; i < outLen; i++) {
          const s = Math.max(-1, Math.min(1, input[Math.floor(i * ratio)]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        ws.send(pcm16.buffer);
      };
      source.connect(fallbackProcessor);
      fallbackProcessor.connect(captureCtx.destination);
    }
  }

  function renderCitations(citations) {
    if (!citations || citations.length === 0) return;
    citationsList.innerHTML = "";
    citations.forEach((c) => {
      const card = document.createElement("div");
      card.className = "citation-card";

      const meta = document.createElement("div");
      meta.className = "citation-meta";

      const pill = document.createElement("span");
      pill.className = "scheme-pill";
      pill.textContent = c.scheme;

      const pageBadge = document.createElement("span");
      pageBadge.className = "muted";
      pageBadge.textContent = `Page ${c.page} • Match ${Math.round((c.score || 0) * 100)}%`;

      meta.appendChild(pill);
      meta.appendChild(pageBadge);

      const snippet = document.createElement("div");
      snippet.textContent = c.snippet ? `"${c.snippet}..."` : "";

      const link = document.createElement("a");
      link.className = "citation-link";
      link.href = c.source_url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = `Official Guideline: ${c.source_url}`;

      card.appendChild(meta);
      card.appendChild(snippet);
      card.appendChild(link);
      citationsList.appendChild(card);
    });
    markTabUpdated("explain");
  }

  function makeCheckItem(label) {
    const row = document.createElement("label");
    row.className = "check-item";
    const box = document.createElement("input");
    box.type = "checkbox";
    const span = document.createElement("span");
    span.textContent = label;
    box.addEventListener("change", () => {
      row.classList.toggle("checked", box.checked);
    });
    row.appendChild(box);
    row.appendChild(span);
    return row;
  }

  function renderChecklist(data) {
    if (!data) return;
    checklistContainer.innerHTML = "";

    const summary = document.createElement("div");
    summary.className = "card";

    const badge = document.createElement("span");
    badge.className = "elig-badge " + (data.eligible ? "yes" : "no");
    badge.textContent = `${data.scheme} — ${data.eligible ? "Likely Eligible" : "Not Eligible / Check Criteria"}`;
    summary.appendChild(badge);

    if (Array.isArray(data.reasons) && data.reasons.length) {
      const ul = document.createElement("ul");
      ul.style.margin = "8px 0 0 18px";
      ul.style.padding = "0";
      data.reasons.forEach((r) => {
        const li = document.createElement("li");
        li.textContent = r;
        ul.appendChild(li);
      });
      summary.appendChild(ul);
    }
    checklistContainer.appendChild(summary);

    const docsCard = document.createElement("div");
    docsCard.className = "card";
    const docsTitle = document.createElement("h3");
    docsTitle.className = "section-title";
    docsTitle.style.fontSize = "1.05rem";
    docsTitle.textContent = "Documents Needed (Tap to check off)";
    docsCard.appendChild(docsTitle);
    (data.documents_needed || []).forEach((doc) => docsCard.appendChild(makeCheckItem(doc)));
    checklistContainer.appendChild(docsCard);

    const stepsCard = document.createElement("div");
    stepsCard.className = "card";
    const stepsTitle = document.createElement("h3");
    stepsTitle.className = "section-title";
    stepsTitle.style.fontSize = "1.05rem";
    stepsTitle.textContent = "Form-Filling Steps";
    stepsCard.appendChild(stepsTitle);
    (data.steps || []).forEach((step, idx) =>
      stepsCard.appendChild(makeCheckItem(`${idx + 1}. ${step}`))
    );
    checklistContainer.appendChild(stepsCard);

    markTabUpdated("checklist");
  }

  function renderHandoff(data) {
    handoffContainer.innerHTML = "";
    const box = document.createElement("div");
    box.className = "handoff-card";

    const title = document.createElement("h3");
    title.className = "handoff-title";
    title.textContent = "Not sure — ask a human helper";

    const reason = document.createElement("p");
    reason.textContent =
      data.reason || "This topic is outside our verified official scheme guidelines.";

    const note = document.createElement("p");
    note.className = "muted";
    note.textContent =
      data.helpline || "Please visit your nearest Common Service Centre (CSC), Gram Panchayat, or official office.";

    const actions = document.createElement("div");
    actions.className = "handoff-actions";

    const cscLink = document.createElement("a");
    cscLink.className = "btn-secondary";
    cscLink.href = "https://locator.csccloud.in/";
    cscLink.target = "_blank";
    cscLink.rel = "noopener";
    cscLink.textContent = "Find Nearest CSC / Seva Kendra";

    const backBtn = document.createElement("button");
    backBtn.className = "btn-secondary";
    backBtn.type = "button";
    backBtn.textContent = "Back to Camera & Ask Another Question";
    backBtn.addEventListener("click", () => switchScreen("scan"));

    actions.appendChild(cscLink);
    actions.appendChild(backBtn);
    box.appendChild(title);
    box.appendChild(reason);
    box.appendChild(note);
    box.appendChild(actions);
    handoffContainer.appendChild(box);
    markTabUpdated("handoff");
    switchScreen("handoff");
  }

  async function startSession() {
    clearError();
    micBtn.disabled = true;
    setStatus("connecting", "Connecting…");

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    playbackCtx = new AudioCtx({ sampleRate: 24000 });
    await playbackCtx.resume();
    nextPlayTime = playbackCtx.currentTime;

    if (!videoStream) {
      await initCamera();
    }

    try {
      await startMicCapture();
    } catch (err) {
      setStatus("error", "Mic blocked");
      micBtn.disabled = false;
      showError("Microphone permission denied or missing (" + err.name + ").");
      await stopSession();
      return;
    }

    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const langCode = LANGUAGES[langIndex].code;
    ws = new WebSocket(`${proto}//${location.host}/live?lang=${encodeURIComponent(langCode)}`);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      isLive = true;
      micBtn.disabled = false;
      micBtn.classList.add("active");
      micBtnLabel.textContent = "Stop Talking";
      setStatus("live", "Live");
      liveCaptionBar.textContent = "Listening… speak naturally in हिन्दी, मराठी, or English.";
      startFramePump();
    };

    ws.onmessage = (event) => {
      if (event.data instanceof ArrayBuffer) {
        playPcm24k(event.data);
        return;
      }

      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch (_) {
        return;
      }

      switch (msg.type) {
        case "status":
          if (msg.status === "error") {
            showError(msg.message || "Live session error.");
            setStatus("error", "Error");
          }
          break;
        case "user_transcript":
          liveCaptionBar.textContent = "You: " + msg.text;
          modelTranscriptBuffer = "";
          break;
        case "model_transcript":
          modelTranscriptBuffer += msg.text;
          liveCaptionBar.textContent = modelTranscriptBuffer;
          explainAnswer.textContent = modelTranscriptBuffer;
          break;
        case "interrupted":
          stopAudioPlayback();
          break;
        case "citation":
          renderCitations(msg.citations);
          break;
        case "checklist":
          renderChecklist(msg.checklist);
          break;
        case "handoff":
          renderHandoff(msg);
          break;
        default:
          break;
      }
    };

    ws.onerror = () => {
      showError("WebSocket connection error.");
      setStatus("error", "Error");
    };

    ws.onclose = () => {
      if (isLive) {
        stopSession();
      }
    };
  }

  async function stopSession() {
    isLive = false;
    micBtn.disabled = false;
    micBtn.classList.remove("active");
    micBtnLabel.textContent = "Start Talking";
    setStatus("", "Ready");

    if (frameTimer) {
      clearInterval(frameTimer);
      frameTimer = null;
    }
    if (workletNode) {
      workletNode.disconnect();
      workletNode = null;
    }
    if (fallbackProcessor) {
      fallbackProcessor.disconnect();
      fallbackProcessor = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (captureCtx) {
      await captureCtx.close().catch(() => {});
      captureCtx = null;
    }
    stopAudioPlayback();
    if (playbackCtx) {
      await playbackCtx.close().catch(() => {});
      playbackCtx = null;
    }
    if (ws) {
      const socket = ws;
      ws = null;
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close(1000);
      }
    }
  }

  micBtn.addEventListener("click", () => {
    if (isLive) {
      stopSession();
    } else {
      startSession();
    }
  });

  updateLanguageUI();
  initCamera();
})();
