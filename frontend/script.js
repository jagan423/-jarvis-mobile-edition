
/* ==================================================
   J.A.R.V.I.S MOBILE EDITION
   EPISODE 05 + 06 + 07
   MEMORY + VISION + 15 TOOLS + AI AGENT
   THINK -> ACT -> OBSERVE -> SPEAK
================================================== */

// ================================================
// 1. GEMINI API CONFIGURATION
// ================================================

let API_KEY = localStorage.getItem("jarvis_key");

if (!API_KEY) {
  API_KEY = prompt("Enter your Gemini API Key:");
  if (API_KEY) {
    API_KEY = API_KEY.trim();
    localStorage.setItem("jarvis_key", API_KEY);
  }
}

// Model names from Episode 07 guide.
// If a model is unavailable for your API key,
// the next model will be tried.
const MODELS = [
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest"
];

// ================================================
// 2. MEMORY SYSTEM
// ================================================

let MEMORY = [];

try {
  const stored = JSON.parse(
    localStorage.getItem("jarvis_memory") || "[]"
  );

  if (Array.isArray(stored)) {
    MEMORY = stored.filter(m =>
      m &&
      (m.role === "user" || m.role === "model") &&
      typeof m.text === "string"
    );
  }
} catch {
  MEMORY = [];
}

function saveMemory() {
  localStorage.setItem(
    "jarvis_memory",
    JSON.stringify(MEMORY)
  );
}

function remember(userText, aiText) {
  MEMORY.push(
    { role: "user", text: userText },
    { role: "model", text: aiText }
  );

  MEMORY = MEMORY.slice(-40);
  saveMemory();
}

// ================================================
// 3. HTML ELEMENTS
// ================================================

const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const micBtn = document.getElementById("mic-btn");
const clearBtn = document.getElementById("clear-btn");
const camBtn = document.getElementById("cam-btn");
const imgInput = document.getElementById("img-input");
const sendBtn = document.getElementById("send");

// Voice settings
const languageSelect =
  document.getElementById("language-select");

const voiceSelect =
  document.getElementById("voice-select");

const voiceSpeed =
  document.getElementById("voice-speed");

const voiceToggle =
  document.getElementById("voice-toggle");

const voiceMessage =
  document.getElementById("voice-message");

function add(message, who = "ai") {
  if (!chat) return null;

  const div = document.createElement("div");
  div.className = "msg " + who;
  div.innerText = message;

  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;

  return div;
}

// Restore saved conversation
MEMORY.forEach(m => {
  add(
    (m.role === "user" ? "YOU: " : "J.A.R.V.I.S: ") + m.text,
    m.role === "user" ? "user" : "ai"
  );
});

// ================================================
// 4. VOICE SETTINGS
// ================================================

let voices = [];

let voiceEnabled =
  localStorage.getItem("jarvis_voice_enabled") !== "false";

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  voices = speechSynthesis.getVoices();
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function getLanguage() {
  const selected = languageSelect?.value || "auto";

  if (selected === "te-IN") return "te-IN";
  if (selected === "en-IN") return "en-IN";

  return "en-IN";
}

function detectLanguage(text) {
  const selected = languageSelect?.value || "auto";

  if (selected !== "auto") return selected;

  if (/[\u0C00-\u0C7F]/.test(text)) {
    return "te-IN";
  }

  return "en-IN";
}

function getSelectedVoice(lang) {
  const code = lang.split("-")[0].toLowerCase();

  const matching = voices.filter(v =>
    v.lang.toLowerCase().startsWith(code)
  );

  if (!matching.length) return null;

  const gender = voiceSelect?.value || "female";

  const keywords = gender === "male"
    ? ["male", "man", "david", "ravi", "heera"]
    : ["female", "woman", "zira", "samantha", "susan"];

  return matching.find(v =>
    keywords.some(word =>
      v.name.toLowerCase().includes(word)
    )
  ) || matching[0];
}

function speak(text) {
  if (!voiceEnabled) return;
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const lang = detectLanguage(text);
  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = lang;
  utterance.rate = Number(voiceSpeed?.value || 1);
  utterance.pitch =
    voiceSelect?.value === "male" ? 0.85 : 1.05;

  const selectedVoice = getSelectedVoice(lang);

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  speechSynthesis.speak(utterance);
}

function updateVoiceStatus() {
  if (voiceMessage) {
    voiceMessage.innerText = voiceEnabled
      ? "VOICE SYSTEM: ON"
      : "VOICE SYSTEM: OFF";
  }

  if (voiceToggle && voiceToggle.type === "checkbox") {
    voiceToggle.checked = voiceEnabled;
  }
}

if (voiceToggle) {
  voiceToggle.addEventListener("change", () => {
    if (voiceToggle.type === "checkbox") {
      voiceEnabled = voiceToggle.checked;
    } else {
      voiceEnabled = !voiceEnabled;
    }

    localStorage.setItem(
      "jarvis_voice_enabled",
      String(voiceEnabled)
    );

    if (!voiceEnabled && "speechSynthesis" in window) {
      speechSynthesis.cancel();
    }

    updateVoiceStatus();
  });
}

// Save voice preferences
[languageSelect, voiceSelect, voiceSpeed].forEach(el => {
  if (!el) return;

  el.addEventListener("change", () => {
    localStorage.setItem(
      "jarvis_language",
      languageSelect?.value || "auto"
    );

    localStorage.setItem(
      "jarvis_voice",
      voiceSelect?.value || "female"
    );

    localStorage.setItem(
      "jarvis_speed",
      voiceSpeed?.value || "1"
    );
  });
});

// Restore preferences
if (languageSelect) {
  languageSelect.value =
    localStorage.getItem("jarvis_language") || "auto";
}

if (voiceSelect) {
  voiceSelect.value =
    localStorage.getItem("jarvis_voice") || "female";
}

if (voiceSpeed) {
  voiceSpeed.value =
    localStorage.getItem("jarvis_speed") || "1";
}

updateVoiceStatus();

// ================================================
// 5. SAFE FETCH HELPER
// ================================================

async function fetchToolJson(url, options = {}, timeoutMs = 10000) {
  const controller =
    typeof AbortController === "function"
      ? new AbortController()
      : null;

  const timer = controller
    ? setTimeout(() => controller.abort(), timeoutMs)
    : null;

  try {
    const response = await fetch(url, {
      ...options,
      ...(controller ? { signal: controller.signal } : {})
    });

    if (!response.ok) {
      throw new Error("Service returned " + response.status);
    }

    return await response.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ================================================
// 6. FIFTEEN TOOLS
// ================================================

async function handleTools(text) {
  const t = text.toLowerCase().trim();

  // TOOL 1: TIME
  if (/\b(time|clock)\b/.test(t) || t.includes("సమయం")) {
    return "The time is " +
      new Date().toLocaleTimeString() + ", Boss.";
  }

  // TOOL 2: WEATHER
  if (t.includes("weather") || t.includes("temperature")) {
    return new Promise(resolve => {
      if (!navigator.geolocation) {
        resolve("Location is not supported, Boss.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async position => {
          try {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            const url =
              `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

            const data = await fetchToolJson(url);

            resolve(
              `Current temperature is ${data.current_weather.temperature} degrees Celsius, Boss.`
            );
          } catch {
            resolve("Weather service error, Boss.");
          }
        },
        () => resolve("Please allow location permission, Boss.")
      );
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
      speak("Timer completed, Boss!");
      alert("J.A.R.V.I.S: Timer completed!");
    }, amount * factor);

    return `Timer set for ${amount} ${unit}, Boss.`;
  }

  // TOOL 4: DICE
  if (t.includes("dice") || t.includes("roll")) {
    return "Your dice result is " +
      (Math.floor(Math.random() * 6) + 1);
  }

  // TOOL 4B: COIN
  if (t.includes("coin") || t.includes("flip")) {
    return "The coin result is " +
      (Math.random() < 0.5 ? "Heads" : "Tails");
  }

  // TOOL 5: JOKE
  if (t.includes("joke")) {
    try {
      const d = await fetchToolJson(
        "https://official-joke-api.appspot.com/random_joke"
      );

      return d.setup + " " + d.punchline;
    } catch {
      return "Why did the computer go to the doctor? Because it had a virus!";
    }
  }

  // TOOL 6: DAILY QUOTE
  if (t.includes("quote") || t.includes("motivation")) {
    try {
      const d = await fetchToolJson(
        "https://zenquotes.io/api/random"
      );

      return d[0].q + " — " + d[0].a;
    } catch {
      return "Success is the result of consistent effort, Boss.";
    }
  }

  // TOOL 7: TECH NEWS
  if (
    t.includes("tech news") ||
    t.includes("latest technology") ||
    t === "news"
  ) {
    try {
      const ids = await fetchToolJson(
        "https://hacker-news.firebaseio.com/v0/topstories.json"
      );

      const stories = await Promise.all(
        ids.slice(0, 5).map(id =>
          fetchToolJson(
            `https://hacker-news.firebaseio.com/v0/item/${id}.json`
          )
        )
      );

      return "Top tech stories: " +
        stories.map((s, i) => `${i + 1}. ${s.title}`).join(". ");
    } catch {
      return "Tech news service is unavailable, Boss.";
    }
  }

  // TOOL 8: TELUGU TRANSLATOR
  if (t.includes("translate")) {
    const q = text.replace(/translate( this)?/i, "").trim() || "hello";

    try {
      const url =
        "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(q) + "&langpair=en|te";

      const d = await fetchToolJson(url);

      return "Telugu translation: " +
        d.responseData.translatedText;
    } catch {
      return "Translation service error, Boss.";
    }
  }

  // TOOL 9: CURRENCY
  if (t.includes("currency") || t.includes("exchange rate")) {
    try {
      const d = await fetchToolJson(
        "https://open.er-api.com/v6/latest/USD"
      );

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
      const d = await fetchToolJson(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
      );

      return `${word}: ${d[0].meanings[0].definitions[0].definition}`;
    } catch {
      return "Word meaning not found, Boss.";
    }
  }

  // TOOL 11: PASSWORD GENERATOR
  if (
    t.includes("generate password") ||
    t.includes("create password")
  ) {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";

    const values = new Uint32Array(20);
    crypto.getRandomValues(values);

    const password = Array.from(
      values,
      n => chars[n % chars.length]
    ).join("");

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

      const d = await fetchToolJson(url);

      return d.extract || "No Wikipedia summary found, Boss.";
    } catch {
      return "Wikipedia search failed, Boss.";
    }
  }

  // TOOL 13: OPEN APPS AND LINKS
  if (/^\s*open youtube\s*$/i.test(text)) {
    window.open(
      "https://www.youtube.com/",
      "_blank",
      "noopener,noreferrer"
    );

    return "Opening YouTube, Boss.";
  }

  if (/^\s*open google\s*$/i.test(text)) {
    window.open(
      "https://www.google.com/",
      "_blank",
      "noopener,noreferrer"
    );

    return "Opening Google, Boss.";
  }

  const urlCommand = text.match(
    /^\s*(?:open|visit|go to)\s+(https?:\/\/\S+)\s*$/i
  );

  if (urlCommand) {
    try {
      const destination = new URL(urlCommand[1]);

      if (
        destination.protocol !== "https:" &&
        destination.protocol !== "http:"
      ) {
        return "Only HTTP and HTTPS links can be opened.";
      }

      window.open(
        destination.href,
        "_blank",
        "noopener,noreferrer"
      );

      return "Opening " + destination.hostname + ", Boss.";
    } catch {
      return "That link does not look valid.";
    }
  }

  // TOOL 14: YOUTUBE SEARCH
  const playMatch = text.match(
    /^\s*play\s+(.+?)\s*$/i
  );

  const youtubeMatch = text.match(
    /^\s*youtube(?:\s+search)?(?:\s+for)?\s+(.+?)\s*$/i
  );

  const searchYoutubeMatch = text.match(
    /^\s*search\s+(?:on\s+)?youtube(?:\s+for)?\s+(.+?)\s*$/i
  );

  const videoQuery =
    (playMatch || youtubeMatch || searchYoutubeMatch)?.[1]?.trim();

  if (videoQuery) {
    window.open(
      "https://www.youtube.com/results?search_query=" +
      encodeURIComponent(videoQuery),
      "_blank",
      "noopener,noreferrer"
    );

    return "Searching YouTube for " + videoQuery + ", Boss.";
  }

  // GOOGLE SEARCH
  const googleSearch = text.match(
    /^\s*(?:google search|search (?:on )?google)(?: for)?\s+(.+?)\s*$/i
  );

  if (googleSearch) {
    const query = googleSearch[1];

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(query),
      "_blank",
      "noopener,noreferrer"
    );

    return "Searching Google for " + query + ", Boss.";
  }

  // TOOL 15: BITCOIN PRICE
  if (t.includes("bitcoin") || t.includes("crypto price")) {
    try {
      const d = await fetchToolJson(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,inr"
      );

      return `Bitcoin price: ${d.bitcoin.usd} US Dollars or ${d.bitcoin.inr} Indian Rupees.`;
    } catch {
      return "Crypto price service unavailable, Boss.";
    }
  }

  // GENERAL SEARCH
  const searchMatch = text.match(
    /^\s*(?:search|look up)\s+(.+?)\s*$/i
  );

  if (searchMatch) {
    const query = searchMatch[1];

    try {
      const url =
        "https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&srsearch=" +
        encodeURIComponent(query) +
        "&format=json&origin=*";

      const d = await fetchToolJson(url);
      const result = d?.query?.search?.[0];

      if (!result) return "I could not find that, Boss.";

      const snippet = String(result.snippet || "")
        .replace(/<[^>]*>/g, "");

      return "Wikipedia search: " +
        result.title + ". " + snippet;
    } catch {
      return "Search error, Boss.";
    }
  }

  return null;
}

// ================================================
// 7. GEMINI AI BRAIN
// ================================================

async function geminiRequest(contents, systemText = "") {
  if (!API_KEY) {
    throw new Error("Gemini API key is missing.");
  }

  let lastError;

  for (const model of MODELS) {
    try {
      const body = { contents };

      if (systemText) {
        body.system_instruction = {
          parts: [{ text: systemText }]
        };
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY
          },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(
          data.error?.message || "Gemini request failed."
        );
      }

      const reply = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n");

      if (!reply) {
        throw new Error("Gemini returned an empty response.");
      }

      return reply;

    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Gemini unavailable.");
}

async function callGemini(promptText) {
  const contents = MEMORY.slice(-12).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  contents.push({
    role: "user",
    parts: [{ text: promptText }]
  });

  return await geminiRequest(
    contents,
    "You are J.A.R.V.I.S, a helpful personal AI assistant. Address the user as Boss. Reply in the language the user uses. Be accurate and friendly."
  );
}

// ================================================
// 8. EPISODE 07 - AUTONOMOUS AGENT
// ================================================

const AGENT_TOOLS = Object.freeze({
  time: async () => handleTools("current time"),
  weather: async () => handleTools("weather"),
  news: async () => handleTools("tech news"),
  crypto: async () => handleTools("bitcoin")
});

const AGENT_TOOL_NAMES = {
  time: "Time",
  weather: "Weather",
  news: "Technology News",
  crypto: "Bitcoin Price"
};

function isAgentModeRequest(text = "") {
  const value = String(text || "");

  if (/\b(agent|agent mode|run agent|use agent)\b/i.test(value)) {
    return true;
  }

  if (/\b(briefing|research|analyze|analyse|analysis)\b/i.test(value)) {
    return true;
  }

  return /\bplan\b/i.test(value);
}

function parseAgentToolPlan(responseText) {
  const clean = String(responseText)
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = clean.indexOf("[");
  const end = clean.lastIndexOf("]");

  if (start < 0 || end < start) {
    throw new Error("Agent plan format incorrect.");
  }

  const parsed = JSON.parse(
    clean.slice(start, end + 1)
  );

  const allowed = new Set(
    Object.keys(AGENT_TOOLS)
  );

  return [...new Set(
    parsed
      .filter(item => typeof item === "string")
      .map(item => item.trim().toLowerCase())
      .filter(item => allowed.has(item))
  )];
}

function fallbackAgentToolPlan(goal) {
  const t = String(goal).toLowerCase();
  const selected = [];

  if (/time|clock|morning|briefing/.test(t)) {
    selected.push("time");
  }

  if (/weather|trip|travel|goa|temperature/.test(t)) {
    selected.push("weather");
  }

  if (/news|research|technology|latest|briefing/.test(t)) {
    selected.push("news");
  }

  if (/bitcoin|crypto|btc|briefing/.test(t)) {
    selected.push("crypto");
  }

  if (!selected.length) {
    selected.push("time", "weather", "news");
  }

  return [...new Set(selected)];
}

async function callGeminiRaw(promptText) {
  return await geminiRequest(
    [{
      role: "user",
      parts: [{ text: promptText }]
    }]
  );
}

async function runAgent(goal) {
  add("J.A.R.V.I.S: AGENT MODE ACTIVATED.", "ai");
  add("J.A.R.V.I.S: Analyzing your goal...", "ai");

  let toolsToRun;

  // THINK: Select tools
  try {
    const planningPrompt = `
You are J.A.R.V.I.S autonomous agent.

User goal: ${JSON.stringify(goal)}

Choose only necessary tools from:
["time","weather","news","crypto"]

Return ONLY a JSON array.
Example: ["time","weather","news"]
`
