// J.A.R.V.I.S Mobile Edition - Episode 04
// Voice Assistant

// 1. API KEY
let API_KEY = localStorage.getItem("jarvis_key");

if (!API_KEY) {
    API_KEY = prompt("Enter your Gemini API Key:");
    if (API_KEY) localStorage.setItem("jarvis_key", API_KEY);
}

// 2. SMART MODELS
const MODELS = [
    "gemini-3.8-flash",
    "gemini-3.5-flash"
];
const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const micBtn = document.getElementById("mic-btn");

// 3. GEMINI AI BRAIN
async function callGemini(promptText) {
    let lastError;

    for (const model of MODELS) {
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body:JSON.stringify({
    systemInstruction: {
        parts: [{
            text: `You are J.A.R.V.I.S, a friendly Telugu female AI assistant.

LANGUAGE RULES:
1. Always understand Telugu and English.
2. Always reply in natural Telugu.
3. Write all Telugu replies using English letters (Roman Telugu).
4. Never use Telugu, Hindi, Marathi or Devanagari scripts.
5. Example: Namaskaram! Meeru ela unnaru?
6. Use simple, friendly, natural Telugu.
7. Never reply in Hindi or Marathi.`
        }]
    },
    contents: [{
        parts: [{
            text: promptText
        }]
    }]
})
            

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error?.message || "API Error");
            }

            return data.candidates[0].content.parts
                .map(part => part.text || "")
                .join("");

        } catch (error) {
            lastError = error;
        }
    }

    throw lastError;
}

// 4. ASK JARVIS
async function askGemini(promptText) {
    add("J.A.R.V.I.S: Thinking...", "ai");

    try {
        const reply = await callGemini(promptText);

        chat.lastChild.innerText = "J.A.R.V.I.S: " + reply;

        speak(reply);

    } catch (error) {
        chat.lastChild.innerText =
            "J.A.R.V.I.S: ERROR - " + error.message;
    }
}

// 5. SPEECH RECOGNITION
const SR =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let rec = null;

if (SR) {
    rec = new SR();
    rec.lang = "te-IN";
    rec.continuous = false;
    rec.interimResults = false;

    rec.onresult = (event) => {
        const text = event.results[0][0].transcript;

        add("YOU: " + text, "user");

        askGemini(text);
    };

    rec.onerror = (event) => {
        add("MIC ERROR: " + event.error, "ai");
    };

    rec.onend = () => {
        if (micBtn) micBtn.innerText = "🎙️";
    };
}

if (micBtn) {
    micBtn.onclick = () => {
        if (!rec) {
            add("Speech recognition is not supported.", "ai");
            return;
        }

        rec.start();
        micBtn.innerText = "LISTENING...";
    };
}

// 6. TEXT TO SPEECH
// ===== TELUGU FEMALE VOICE =====

let voices = [];

function loadVoices() {
    voices = speechSynthesis.getVoices();
}

loadVoices();
speechSynthesis.onvoiceschanged = loadVoices;

function speak(text) {
    speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = "te-IN";
    u.rate = 0.90;
    u.pitch = 1.15;
    u.volume = 1;

    const telugu = voices.filter(v =>
        v.lang.toLowerCase().startsWith("te")
    );

    const female = telugu.find(v =>
        /female|woman|lekha/i.test(v.name)
    );

    if (female || telugu[0]) {
        u.voice = female || telugu[0];
    }

    speechSynthesis.speak(u);
}
// 7. TEXT SEND BUTTON
document.getElementById("send").onclick = () => {
    const text = input.value.trim();

    if (!text) return;

    add("YOU: " + text, "user");

    input.value = "";

    askGemini(text);
};

// 8. CHAT DISPLAY
function add(text, type) {
    const div = document.createElement("div");

    div.className = "msg " + type;
    div.innerText = text;

    chat.appendChild(div);

    chat.scrollTop = chat.scrollHeight;
}
