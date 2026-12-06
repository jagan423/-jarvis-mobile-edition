
// J.A.R.V.I.S - Working Base Script
"use strict";

const $ = (id) => document.getElementById(id);

const chat = $("chat");
const msg = $("msg");
const sendBtn = $("send");
const micBtn = $("mic-btn");
const camBtn = $("cam-btn");
const imgInput = $("img-input");

let selectedImage = null;
let busy = false;

const MODEL = "gemini-3.8-flash";

function status(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

function addMessage(text, type = "ai") {
  if (!chat) return;

  const item = document.createElement("div");
  item.className = type === "user" ? "user-message" : "ai-message";
  item.textContent = text;
  chat.appendChild(item);
  chat.scrollTop = chat.scrollHeight;
}

function getLanguage() {
  const value = $("language-select")?.value || "auto";
  return value === "auto" ? "en-IN" : value;
}

function speak(text) {
  if (!$("voice-toggle")?.checked) return;
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getLanguage();
  utterance.rate = Number($("voice-speed")?.value || 1);

  const voices = window.speechSynthesis.getVoices();
  const gender = $("voice-select")?.value || "female";

  const matching = voices.filter(v =>
    /en|te|hi/i.test(v.lang)
  );

  if (matching.length) {
    const preferred = matching.find(v =>
      gender === "female"
        ? /female|woman/i.test(v.name)
        : /male|man/i.test(v.name)
    );

    utterance.voice = preferred || matching[0];
  }

  window.speechSynthesis.speak(utterance);
}

function getApiKey() {
  let key = sessionStorage.getItem("JARVIS_GEMINI_KEY");

  if (!key) {
    key = prompt("Enter your Gemini API key:");
    if (!key) return null;
    sessionStorage.setItem("JARVIS_GEMINI_KEY", key.trim());
  }

  return key.trim();
}

async function askGemini(question) {
  const key = getApiKey();
  if (!key) throw new Error("Gemini API key is required.");

  const parts = [{ text: question }];

  if (selectedImage) {
    parts.push({
      inline_data: {
        mime_type: selectedImage.type,
        data: selectedImage.base64
      }
    });
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{
            text: "You are J.A.R.V.I.S, a helpful personal AI assistant. Be clear, friendly and concise. Reply in the user's language."
          }]
        },
        contents: [{ role: "user", parts }]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    if (response.status === 400 || response.status === 403) {
      sessionStorage.removeItem("JARVIS_GEMINI_KEY");
    }
    throw new Error(data.error?.message || "Gemini request failed.");
  }

  const answer = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim();

  if (!answer) throw new Error("AI returned an empty response.");

  return answer;
}

async function sendMessage() {
  if (busy) return;

  const question = msg?.value?.trim();
  if (!question && !selectedImage) return;

  const promptText = question || "Please describe this image.";

  addMessage(promptText, "user");

  if (selectedImage) {
    addMessage("Image attached.", "user");
  }

  msg.value = "";
  busy = true;
  if (sendBtn) sendBtn.disabled = true;

  status("ai-status", "THINKING...");
  status("system-status", "PROCESSING");

  try {
    const answer = await askGemini(promptText);
    addMessage(answer, "ai");
    speak(answer);

    // Save recent chat on this device
    const history = JSON.parse(
      localStorage.getItem("jarvis-history") || "[]"
    );

    history.push({
      question: promptText,
      answer,
      time: new Date().toISOString()
    });

    localStorage.setItem(
      "jarvis-history",
      JSON.stringify(history.slice(-30))
    );

    selectedImage = null;
    status("ai-status", "ONLINE");
  } catch (error) {
    addMessage("J.A.R.V.I.S ERROR: " + error.message, "ai");
    status("ai-status", "ERROR");
  } finally {
    busy = false;
    if (sendBtn) sendBtn.disabled = false;
    status("system-status", "SYSTEM READY");
  }
}

// SEND BUTTON
sendBtn?.addEventListener("click", sendMessage);

// ENTER KEY
msg?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

// MICROPHONE
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    status("voice-status", "LISTENING...");
  };

  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    if (msg) {
      msg.value = (msg.value + " " + spoken).trim();
    }
    status("voice-status", "VOICE RECEIVED");
  };

  recognition.onerror = () => {
    status("voice-status", "MIC ERROR");
  };

  recognition.onend = () => {
    status("voice-status", "VOICE READY");
  };
}

micBtn?.addEventListener("click", () => {
  if (!recognition) {
    addMessage("Speech recognition is not supported in this browser.", "ai");
    return;
  }

  try {
    recognition.lang = getLanguage();
    recognition.start();
  } catch (error) {
    status("voice-status", "MIC BUSY");
  }
});

// CAMERA / IMAGE UPLOAD
camBtn?.addEventListener("click", () => {
  imgInput?.click();
});

imgInput?.addEventListener("change", () => {
  const file = imgInput.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    addMessage("Please select an image file.", "ai");
    return;
  }

  if (file.size > 4 * 1024 * 1024) {
    addMessage("Image must be smaller than 4 MB.", "ai");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const base64 = String(reader.result).split(",")[1];

    selectedImage = {
      base64,
      type: file.type
    };

    addMessage("Image ready. Type a question and press Send.", "ai");
  };

  reader.readAsDataURL(file);
});

// CLEAR CHAT
$("clear-btn")?.addEventListener("click", () => {
  if (chat) chat.innerHTML = "";
  selectedImage = null;
  window.speechSynthesis?.cancel();
  status("ai-status", "ONLINE");
});

// VOICE ON / OFF
$("voice-toggle")?.addEventListener("change", (event) => {
  if (!event.target.checked) {
    window.speechSynthesis?.cancel();
  }
});

// INITIAL STATUS
status("system-status", "SYSTEM READY");
status("ai-status", "ONLINE");
status("voice-status", "VOICE READY");

addMessage("J.A.R.V.I.S ONLINE. How can I help you?", "ai");
