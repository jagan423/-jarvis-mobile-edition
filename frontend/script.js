
/* =========================================
   J.A.R.V.I.S MOBILE EDITION
   EPISODE 05 + EPISODE 06
   MEMORY + VISION + 15 TOOLS
========================================= */

// 1. GEMINI API KEY
let API_KEY = localStorage.getItem("jarvis_key");

if (!API_KEY) {
  API_KEY = prompt("Enter your Gemini API Key:");
  if (API_KEY) localStorage.setItem("jarvis_key", API_KEY);
}

// Keep the model list configurable.
const MODELS = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];

// 2. MEMORY SYSTEM
let MEMORY = JSON.parse(localStorage.getItem("jarvis_memory") || "[]");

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

function add(message, who) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.innerText = message;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

// Restore previous conversations
MEMORY.forEach(m => {
  add(
    (m.role === "user" ? "YOU: " : "J.A.R.V.I.S: ") + m.text,
    m.role === "user" ? "user" : "ai"
  );
});

// 4. VOICE OUTPUT
let voices = [];

function loadVoices() {
  voices = speechSynthesis.getVoices();
}

loadVoices();
speechSynthesis.onvoiceschanged = loadVoices;

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = 0.9;

  const voice = voices.find(v => v.lang.startsWith("en"));
  if (voice) utterance.voice = voice;

  speechSynthesis.speak(utterance);
}

// 5. TOOL ROUTER - 15 TOOLS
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

  // TOOL 5: RANDOM JOKE
  if (t.includes("joke")) {
    try {
      const r = await fetch("https://official-joke-api.appspot.com/random_joke");
      const d = await r.json();
      return d.setup + " " + d.punchline;
    } catch {
      return "Why did the computer go to the doctor? Because it had a virus!";
    }
  }

  // TOOL 6: DAILY QUOTE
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

  // TOOL 8: TELUGU TRANSLATOR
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

  // TOOL 9: CURRENCY EXCHANGE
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

  // TOOL 12: WIKIPEDIA SEARCH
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

  // TOOL 14: PLAY YOUTUBE SONGS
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

  // TOOL 15: CRYPTO PRICE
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

// 6. GEMINI BRAIN WITH MEMORY
async function callGemini(promptText) {
  if (!API_KEY) throw new Error("Gemini API key is missing.");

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
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents })
        }
      );

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error?.message || "Gemini request failed");
      }

      return data.candidates[0].content.parts
        .map(part => part.text || "")
        .join("\n");
    } catch (e) {
      lastError = e;
    }
  }

  throw lastError || new Error("Gemini unavailable.");
}

// 7. SMART ASK SYSTEM
async function askGemini(promptText) {
  const responseBox = add("J.A.R.V.I.S: Thinking...", "ai");

  try {
    const toolResult = await handleTools(promptText);

    const reply = toolResult !== null
      ? toolResult
      : await callGemini(promptText);

    MEMORY.push({ role: "user", text: promptText });
    MEMORY.push({ role: "model", text: reply });
    saveMemory();

    responseBox.innerText = "J.A.R.V.I.S: " + reply;
    speak(reply);
  } catch (e) {
    responseBox.innerText = "J.A.R.V.I.S: ERROR - " + e.message;
  }
}

// 8. CAMERA & VISION ENGINE
if (camBtn && imgInput) {
  camBtn.onclick = () => imgInput.click();

  imgInput.onchange = () => {
    const file = imgInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      const question = input.value.trim() || "What do you see in this image?";

      add("YOU: [IMAGE] " + question, "user");
      input.value = "";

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
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{
                parts: [
                  { text: question },
                  { inline_data: { mime_type: mime, data: base64 } }
                ]
              }]
            })
          }
        );

        const d = await r.json();

        if (!r.ok || d.error) {
          throw new Error(d.error?.message || "Vision request failed");
        }

        reply = d.candidates[0].content.parts
          .map(part => part.text || "")
          .join("\n");
        break;
      } catch (e) {
        lastError = e;
      }
    }

    if (!reply) throw lastError || new Error("Vision unavailable.");

    MEMORY.push({ role: "user", text: "[IMAGE] " + question });
    MEMORY.push({ role: "model", text: reply });
    saveMemory();

    responseBox.innerText = "J.A.R.V.I.S: " + reply;
    speak(reply);
  } catch (e) {
    responseBox.innerText = "J.A.R.V.I.S: ERROR - " + e.message;
  }
}

// 9. VOICE RECOGNITION
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && micBtn) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = false;

  recognition.onresult = event => {
    const command = event.results[0][0].transcript;
    add("YOU: " + command, "user");
    askGemini(command);
  };

  recognition.onend = () => {
    micBtn.innerText = "🎙️";
  };

  recognition.onerror = () => {
    micBtn.innerText = "🎙️";
  };

  micBtn.onclick = () => {
    recognition.start();
    micBtn.innerText = "LISTENING...";
  };
}

// 10. TEXT COMMAND
if (sendBtn) {
  sendBtn.onclick = () => {
    const command = input.value.trim();
    if (!command) return;

    add("YOU: " + command, "user");
    input.value = "";
    askGemini(command);
  };
}

// Press Enter to send
if (input) {
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendBtn.click();
    }
  });
}

// 11. CLEAR MEMORY
if (clearBtn) {
  clearBtn.onclick = () => {
    if (!confirm("Are you sure you want to clear all J.A.R.V.I.S memory?")) return;

    MEMORY = [];
    saveMemory();
    chat.innerHTML = "";
    add("SYSTEM: Memory cleared.", "ai");
  };
}

console.log("J.A.R.V.I.S Episode 05 + 06 Loaded Successfully.");
