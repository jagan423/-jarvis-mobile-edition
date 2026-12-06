
// ==========================================
// J.A.R.V.I.S - EPISODE 05
// MEMORY + THE EYES
// ==========================================

// 1. API KEY & SMART MODELS

let API_KEY = localStorage.getItem("jarvis_key");

if (!API_KEY) {
  API_KEY = prompt("Enter your Gemini API Key:");

  if (API_KEY) {
    localStorage.setItem("jarvis_key", API_KEY);
  }
}

const MODELS = [
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest"
];

// 2. MEMORY SYSTEM

let MEMORY = [];

try {
  MEMORY = JSON.parse(
    localStorage.getItem("jarvis_memory") || "[]"
  );

  if (!Array.isArray(MEMORY)) MEMORY = [];
} catch (error) {
  MEMORY = [];
}

function saveMemory() {
  localStorage.setItem(
    "jarvis_memory",
    JSON.stringify(MEMORY)
  );
}

// 3. HTML ELEMENTS

const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const micBtn = document.getElementById("mic-btn");
const clearBtn = document.getElementById("clear-btn");
const camBtn = document.getElementById("cam-btn");
const imgInput = document.getElementById("img-input");

// Restore previous conversations

MEMORY.forEach(m => {
  add(
    (m.role === "user" ? "YOU: " : "J.A.R.V.I.S: ") + m.text,
    m.role === "user" ? "user" : "ai"
  );
});

// 4. GEMINI BRAIN WITH MEMORY

async function callGemini(promptText) {

  const contents = MEMORY.slice(-12).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  contents.push({
    role: "user",
    parts: [{ text: promptText }]
  });

  let lastError;

  for (const model of MODELS) {
    try {

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
        model + ":generateContent?key=" +
        encodeURIComponent(API_KEY),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: contents
          })
        }
      );

      const data = await response.json();

      if (data.error) {
        lastError = new Error(data.error.message);

        if (
          /high demand|temporar|quota|rate|unavailable|deprecated/i
          .test(data.error.message)
        ) {
          continue;
        }

        throw lastError;
      }

      const reply =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("")
          .trim();

      if (!reply) {
        throw new Error("No response from Gemini.");
      }

      return reply;

    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("All Gemini models failed.");
}

// 5. ASK GEMINI

async function askGemini(promptText) {

  const thinking = add(
    "J.A.R.V.I.S: Thinking...",
    "ai"
  );

  try {

    const reply = await callGemini(promptText);

    MEMORY.push(
      { role: "user", text: promptText },
      { role: "model", text: reply }
    );

    MEMORY = MEMORY.slice(-100);

    saveMemory();

    thinking.innerText = "J.A.R.V.I.S: " + reply;

    speak(reply);

  } catch (error) {

    thinking.innerText =
      "J.A.R.V.I.S: ERROR - " + error.message;

    thinking.classList.add("error");
  }
}

// 6. VISION ENGINE - THE EYES

if (camBtn && imgInput) {

  camBtn.onclick = () => {
    imgInput.click();
  };

  imgInput.onchange = () => {

    const file = imgInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      add("Please select a valid image.", "error");
      imgInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      add("Image must be smaller than 5 MB.", "error");
      imgInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      const base64 = reader.result.split(",")[1];

      const question =
        input.value.trim() || "What do you see? Describe briefly.";

      add("YOU: [IMAGE] " + question, "user");

      input.value = "";

      askVision(base64, file.type, question);
    };

    reader.onerror = () => {
      add("Unable to read this image.", "error");
    };

    reader.readAsDataURL(file);
  };
}

async function askVision(base64, mime, question) {

  const thinking = add(
    "J.A.R.V.I.S: Analyzing image...",
    "ai"
  );

  let lastError;

  for (const model of MODELS) {

    try {

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
        model + ":generateContent?key=" +
        encodeURIComponent(API_KEY),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: question },
                {
                  inline_data: {
                    mime_type: mime,
                    data: base64
                  }
                }
              ]
            }]
          })
        }
      );

      const data = await response.json();

      if (data.error) {

        lastError = new Error(data.error.message);

        if (
          /high demand|temporar|quota|rate|unavailable|deprecated/i
          .test(data.error.message)
        ) {
          continue;
        }

        throw lastError;
      }

      const reply =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("")
          .trim();

      if (!reply) {
        throw new Error("No image analysis response.");
      }

      thinking.innerText = "J.A.R.V.I.S: " + reply;

      speak(reply);

      return;

    } catch (error) {
      lastError = error;
    }
  }

  thinking.innerText =
    "J.A.R.V.I.S: ERROR - " +
    (lastError?.message || "Vision failed.");

  thinking.classList.add("error");
  imgInput.value = "";
}

// 7. VOICE INPUT

const SR =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SR && micBtn) {

  const rec = new SR();

  rec.lang = "en-US";

  rec.onresult = event => {

    const text =
      event.results[0][0].transcript;

    add("YOU: " + text, "user");

    askGemini(text);
  };

  rec.onerror = event => {
    add("Voice error: " + event.error, "error");
  };

  micBtn.onclick = () => {

    try {
      rec.start();
      micBtn.innerText = "LISTENING...";
    } catch (error) {
      add("Microphone is already active.", "error");
    }
  };

  rec.onend = () => {
    micBtn.innerText = "🎙️";
  };
}

// 8. VOICE OUTPUT

let voices = [];

function loadVoices() {
  voices = speechSynthesis.getVoices();
}

loadVoices();

if ("speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = loadVoices;
}

function speak(text) {

  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance =
    new SpeechSynthesisUtterance(text);

  utterance.rate = 1.05;
  utterance.pitch = 0.85;

  const voice = voices.find(v =>
    v.lang.startsWith("en")
  );

  if (voice) utterance.voice = voice;

  speechSynthesis.speak(utterance);
}

// 9. SEND MESSAGE

document.getElementById("send").onclick = () => {

  const text = input.value.trim();

  if (!text) return;

  add("YOU: " + text, "user");

  input.value = "";

  askGemini(text);
};

input.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    document.getElementById("send").click();
  }
});

// 10. CLEAR MEMORY

if (clearBtn) {

  clearBtn.onclick = () => {

    if (!confirm("Clear all J.A.R.V.I.S memories?")) {
      return;
    }

    MEMORY = [];

    saveMemory();

    chat.innerHTML = "";

    add("SYSTEM: Memory cleared.", "ai");

    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }
  };
}

// 11. CHAT MESSAGE FUNCTION

function add(text, type) {

  const div = document.createElement("div");

  div.className = "msg " + type;

  div.innerText = text;

  chat.appendChild(div);

  chat.scrollTop = chat.scrollHeight;

  return div;
}

// 12. SYSTEM STARTUP

console.log(
  "J.A.R.V.I.S Episode 05: Memory + Vision Loaded."
);

add(
  "J.A.R.V.I.S: Memory and Vision systems initialized.",
  "ai"
);
