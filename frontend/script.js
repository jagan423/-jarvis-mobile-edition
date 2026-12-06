
/* =========================================
   J.A.R.V.I.S MOBILE EDITION
   EPISODE 05 + 06 + VOICE SETTINGS
   MEMORY + VISION + 15 TOOLS
========================================= */

// 1. GEMINI API
let API_KEY = localStorage.getItem("jarvis_key");

if (!API_KEY) {
  API_KEY = prompt("Enter your Gemini API Key:");
  if (API_KEY) localStorage.setItem("jarvis_key", API_KEY.trim());
}

const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

// 2. MEMORY
let MEMORY = [];

try {
  MEMORY = JSON.parse(localStorage.getItem("jarvis_memory") || "[]");
  if (!Array.isArray(MEMORY)) MEMORY = [];
} catch {
  MEMORY = [];
}

function saveMemory() {
  localStorage.setItem("jarvis_memory", JSON.stringify(MEMORY));
}

// 3. HTML ELEMENTS
const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const micBtn = document.getElementById("mic-btn");
const clearBtn = document.getElementById("clear-btn");
const camBtn = document.getElementById("cam-btn");
const imgInput = document.getElementById("img-input");
const sendBtn = document.getElementById("send");

// Voice settings
const languageSelect = document.getElementById("language-select");
const voiceSelect = document.getElementById("voice-select");
const voiceSpeed = document.getElementById("voice-speed");
const voiceToggle = document.getElementById("voice-toggle");
const voiceMessage = document.getElementById("voice-message");

let voiceEnabled = localStorage.getItem("jarvis_voice_enabled") !== "false";

function add(message, who) {
  if (!chat) return null;

  const div = document.createElement("div");
  div.className = "msg " + who;
  div.innerText = message;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

// Restore memory
MEMORY.forEach(m => {
  add(
    (m.role === "user" ? "YOU: " : "J.A.R.V.I.S: ") + m.text,
    m.role === "user" ? "user" : "ai"
  );
});

// 4. LANGUAGE AND VOICE
let voices = [];

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  voices = speechSynthesis.getVoices();
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function selectedLanguage() {
  const choice = languageSelect?.value || "auto";

  if (choice !== "auto") return choice;

  return "en-IN";
}

function detectLanguage(text) {
  if (languageSelect?.value === "te-IN") return "te-IN";
  if (languageSelect?.value === "en-IN") return "en-IN";

  // Auto detect Telugu script
  if (/[\u0C00-\u0C7F]/.test(text)) return "te-IN";

  return "en-IN";
}

function chooseVoice(lang) {
  const languageCode = lang.toLowerCase().split("-")[0];
  const preferred = voiceSelect?.value || "female";

  const matching = voices.filter(v =>
    v.lang.toLowerCase().startsWith(languageCode)
  );

  if (!matching.length) return null;

  const genderWords = preferred === "male"
    ? ["male", "man", "david", "ravi", "heera"]
    : ["female", "woman", "zira", "samantha", "susan", "google"];

  return matching.find(v =>
    genderWords.some(word => v.name.toLowerCase().includes(word))
  ) || matching[0];
}

function speak(text) {
  if (!voiceEnabled || !("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const lang = detectLanguage(text);
  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = lang;
  utterance.rate = Number(voiceSpeed?.value || 1);
  utterance.pitch = voiceSelect?.value === "male" ? 0.85 : 1.05;

  const voice = chooseVoice(lang);
  if (voice) utterance.voice = voice;

  speechSynthesis.speak(utterance);
}

function updateVoiceStatus() {
  if (voiceMessage) {
    voiceMessage.innerText = voiceEnabled
      ? "VOICE SYSTEM: ON"
      : "VOICE SYSTEM: OFF";
  }

  if (voiceToggle) {
    if (voiceToggle.type === "checkbox") {
      voiceToggle.checked = voiceEnabled;
    }
  }
}

if (voiceToggle) {
  voiceToggle.addEventListener("change", () => {
    voiceEnabled = voiceToggle.type === "checkbox"
      ? voiceToggle.checked
      : !voiceEnabled;

    localStorage.setItem("jarvis_voice_enabled", voiceEnabled);
    if (!voiceEnabled && "speechSynthesis" in window) {
      speechSynthesis.cancel();
    }
    updateVoiceStatus();
  });
}

[languageSelect, voiceSelect, voiceSpeed].forEach(element => {
  if (element) {
    element.addEventListener("change", () => {
      localStorage.setItem("jarvis_language", languageSelect?.value || "auto");
      localStorage.setItem("jarvis_voice", voiceSelect?.value || "female");
      localStorage.setItem("jarvis_speed", voiceSpeed?.value || "1");
    });
  }
});

// Restore settings
if (languageSelect) {
  languageSelect.value = localStorage.getItem("jarvis_language") || "auto";
}
if (voiceSelect) {
  voiceSelect.value = localStorage.getItem("jarvis_voice") || "female";
}
if (voiceSpeed) {
  voiceSpeed.value = localStorage.getItem("jarvis_speed") || "1";
}
updateVoiceStatus();

// 5. 15 TOOLS
async function handleTools(text) {
  const t = text.toLowerCase().trim();

  // TOOL 1: TIME
  if (/\b(time|clock)\b/.test(t) || t.includes("సమయం")) {
    return "The time is " + new Date().toLocaleTimeString() + ", Boss.";
  }

  // TOOL 2: WEATHER
  if (t.includes("weather") || t.includes("temperature")) {
    return new Promise(resolve => {
      if (!navigator.geolocation) {
        resolve("Location is not supported, Boss.");
        return;
      }

      navigator.geolocation.getCurrentPosition(async p => {
        try {
          const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&current_weather=true`;

          const r = await fetch(url);
          const d = await r.json();

          resolve(
            `Current temperature is ${d.current_weather.temperature} degrees Celsius, Boss.`
          );
        } catch {
          resolve("Weather service error, Boss.");
        }
      }, () => resolve("Please allow location permission, Boss."));
    });
  }

  // TOOL 3: TIMER
  const timerMatch = t.match(
    /(\d+)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)/
  );

  if ((t.includes("timer") || t.includes("టైమర్")) && timerMatch) {
    const amount = Number(timerMatch[1]);
    const unit = timerMatch[2];

    const factor = /^(hours?|hrs?)/.test(unit)
      ? 3600000
      : /^(seconds?|secs?)/.test(unit)
      ? 1000
      : 60000;

    setTimeout(() => {
      speak(`Timer completed! ${amount} ${unit} finished, Boss.`);
      alert("J.A.R.V.I.S: Timer completed!");
    }, amount * factor);

    return `Timer set for ${amount} ${unit}, Boss.`;
  }

  // TOOL 4: DICE / COIN
  if (t.includes("dice") || t.includes("roll")) {
    return "Your dice result is " + (Math.floor(Math.random() * 6) + 1);
  }

  if (t.includes("coin") || t.includes("flip")) {
    return "The coin result is " +
      (Math.random() < 0.5 ? "Heads" : "Tails");
  }

  // TOOL 5: JOKE
  if (t.includes("joke")) {
    try {
      const r = await fetch("https://official-joke-api.appspot.com/random_joke");
      const d = await r.json();
      return d.setup + " " + d.punchline;
    } catch {
      return "Why did the computer go to the doctor? Because it had a virus!";
    }
  }

  // TOOL 6: QUOTE
  if (t.includes("quote") || t.includes("motivation")) {
    try {
      const r = await fetch("https://zenquotes.io/api/random");
      const d = await r.json();
      return d[0].q + " — " + d[0].a;
    } catch {
      return "Success is the result of consistent effort, Boss.";
    }
  }

  // TOOL 7: TECH NEWS
  if (t.includes("tech news") || t.includes("latest technology")) {
    try {
      const r = await fetch("https://hacker-news.firebaseio.com/v0/topstories.json");
      const ids = (await r.json()).slice(0, 5);

      const stories = await Promise.all(
        ids.map(id =>
          fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
            .then(x => x.json())
        )
      );

      return "Top tech stories: " +
        stories.map((s, i) => `${i + 1}. ${s.title}`).join(". ");
    } catch {
      return "Tech news service is unavailable, Boss.";
    }
  }

  // TOOL 8: TRANSLATOR
  if (t.includes("translate")) {
    const q = text.replace(/translate( this)?/i, "").trim() || "hello";

    try {
      const url =
        "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(q) + "&langpair=en|te";

      const r = await fetch(url);
      const d = await r.json();
      return "Telugu translation: " + d.responseData.translatedText;
    } catch {
      return "Translation service error, Boss.";
    }
  }

  // TOOL 9: CURRENCY
  if (t.includes("currency") || t.includes("exchange rate")) {
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/USD");
      const d = await r.json();
      return `1 US Dollar = ${d.rates.INR} Indian Rupees.`;
    } catch {
      return "Currency service unavailable, Boss.";
    }
  }

  // TOOL 10: WORD MEANING
  if (t.includes("meaning of") || t.startsWith("define ")) {
    const word = text.replace(/meaning of|define/i, "").trim();

    if (!word) return "Please tell me the word, Boss.";

    try {
      const r = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
      );
      const d = await r.json();
      return `${word}: ${d[0].meanings[0].definitions[0].definition}`;
    } catch {
      return "Word meaning not found, Boss.";
    }
  }

  // TOOL 11: PASSWORD GENERATOR
  if (t.includes("generate password") || t.includes("create password")) {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";
    const values = new Uint32Array(16);
    crypto.getRandomValues(values);

    const password = Array.from(values, n => chars[n % chars.length]).join("");
    return "Your generated password is: " + password;
  }

  // TOOL 12: WIKIPEDIA
  if (t.includes("wikipedia") || t.includes("search wiki")) {
    const q = text.replace(/wikipedia|search wiki/i, "").trim();

    if (!q) return "Please tell me what to search, Boss.";

    try {
      const url =
        "https://en.wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(q);

      const r = await fetch(url);
      const d = await r.json();
      return d.extract || "No Wikipedia summary found, Boss.";
    } catch {
      return "Wikipedia search failed, Boss.";
    }
  }

  // TOOL 13: OPEN APPS
  if (t.includes("open youtube")) {
    window.open("https://www.youtube.com/", "_blank");
    return "Opening YouTube, Boss.";
  }

  if (t.includes("open google")) {
    window.open("https://www.google.com/", "_blank");
    return "Opening Google, Boss.";
  }

  // TOOL 14: YOUTUBE SEARCH
  if (t.includes("play ") || t.includes("youtube ")) {
    const q = text.replace(/play |youtube (search )?/i, "").trim();

    if (q) {
      window.open(
        "https://www.youtube.com/results?search_query=" +
        encodeURIComponent(q),
        "_blank"
      );
      return "Searching YouTube for " + q + ", Boss.";
    }
  }

  // TOOL 15: BITCOIN PRICE
  if (t.includes("bitcoin") || t.includes("crypto price")) {
    try {
      const r = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,inr"
      );
      const d = await r.json();

      return `Bitcoin price: ${d.bitcoin.usd} US Dollars or ${d.bitcoin.inr} Indian Rupees.`;
    } catch {
      return "Crypto price service unavailable, Boss.";
    }
  }

  return null;
}

// 6. GEMINI AI
async function callGemini(promptText) {
  if (!API_KEY) throw new Error("Gemini API key is missing.");

  const history = MEMORY.slice(-12).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  history.push({
    role: "user",
    parts: [{ text: promptText }]
  });

  let lastError;

  for (const model of MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{
                text: "You are J.A.R.V.I.S, a helpful personal AI assistant. Address the user as Boss. Reply in the language the user uses."
              }]
            },
            contents: history
          })
        }
      );

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error?.message || "Gemini request failed");
      }

      const reply = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n");

      if (!reply) throw new Error("Gemini returned an empty response.");

      return reply;
    } catch (e) {
      lastError = e;
    }
  }

  throw lastError || new Error("Gemini unavailable.");
}

// 7. SMART ASK
async function askGemini(promptText) {
  const responseBox = add("J.A.R.V.I.S: Thinking...", "ai");

  try {
    const toolResult = await handleTools(promptText);

    const reply = toolResult !== null
      ? toolResult
      : await callGemini(promptText);

    MEMORY.push({ role: "user", text: promptText });
    MEMORY.push({ role: "model", text: reply });

    // Keep recent memory limited
    MEMORY = MEMORY.slice(-40);
    saveMemory();

    if (responseBox) {
      responseBox.innerText = "J.A.R.V.I.S: " + reply;
    }

    speak(reply);
  } catch (e) {
    if (responseBox) {
      responseBox.innerText = "J.A.R.V.I.S: ERROR - " + e.message;
    }
  }
}

// 8. CAMERA AND VISION
if (camBtn && imgInput) {
  camBtn.onclick = () => imgInput.click();

  imgInput.onchange = () => {
    const file = imgInput.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      add("SYSTEM: Please select an image file.", "ai");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      const question = input?.value.trim() ||
        "What do you see in this image? Explain it.";

      add("YOU: [IMAGE] " + question, "user");

      if (input) input.value = "";

      askVision(base64, file.type, question);
      imgInput.value = "";
    };

    reader.readAsDataURL(file);
  };
}

async function askVision(base64, mime, question) {
  const responseBox = add("J.A.R.V.I.S: Analyzing image...", "ai");

  try {
    if (!API_KEY) throw new Error("Gemini API key is missing.");

    let reply;
    let lastError;

    for (const model of MODELS) {
      try {
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": API_KEY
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

        const d = await r.json();

        if (!r.ok || d.error) {
          throw new Error(d.error?.message || "Vision request failed");
        }

        reply = d.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("\n");

        if (reply) break;
      } catch (e) {
        lastError = e;
      }
    }

    if (!reply) throw lastError || new Error("Vision unavailable.");

    MEMORY.push({ role: "user", text: "[IMAGE] " + question });
    MEMORY.push({ role: "model", text: reply });
    MEMORY = MEMORY.slice(-40);
    saveMemory();

    if (responseBox) {
      responseBox.innerText = "J.A.R.V.I.S: " + reply;
    }

    speak(reply);
  } catch (e) {
    if (responseBox) {
      responseBox.innerText = "J.A.R.V.I.S: ERROR - " + e.message;
    }
  }
}

// 9. VOICE RECOGNITION
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && micBtn) {
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = event => {
    const command = event.results[0][0].transcript;

    add("YOU: " + command, "user");
    askGemini(command);
  };

  recognition.onend = () => {
    micBtn.innerText = "🎙️";
  };

  recognition.onerror = event => {
    micBtn.innerText = "🎙️";
    add("SYSTEM: Microphone error - " + event.error, "ai");
  };

  micBtn.onclick = () => {
    recognition.lang = selectedLanguage();
    micBtn.innerText = "LISTENING...";

    try {
      recognition.start();
    } catch {
      micBtn.innerText = "🎙️";
    }
  };
} else if (micBtn) {
  micBtn.onclick = () => {
    add("SYSTEM: Voice recognition is not supported in this browser.", "ai");
  };
}

// 10. TEXT COMMAND
if (sendBtn) {
  sendBtn.onclick = () => {
    const command = input?.value.trim();
    if (!command) return;

    add("YOU: " + command, "user");
    input.value = "";
    askGemini(command);
  };
}

if (input) {
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendBtn?.click();
    }
  });
}

// 11. CLEAR MEMORY
if (clearBtn) {
  clearBtn.onclick = () => {
    if (!confirm("Are you sure you want to clear all J.A.R.V.I.S memory?")) return;

    MEMORY = [];
    saveMemory();

    if (chat) chat.innerHTML = "";

    add("SYSTEM: Memory cleared.", "ai");
  };
}

console.log("J.A.R.V.I.S MOBILE EDITION: SYSTEM ONLINE");
