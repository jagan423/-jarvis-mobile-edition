
// =====================================
// J.A.R.V.I.S MOBILE EDITION
// TELUGU AI VOICE ASSISTANT
// =====================================

// 1. API KEY
let API_KEY = localStorage.getItem("jarvis_key");

if (!API_KEY) {
    API_KEY = prompt("Enter Gemini API Key:");

    if (API_KEY) {
        localStorage.setItem("jarvis_key", API_KEY);
    }
}

// 2. ELEMENTS
const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const sendBtn = document.getElementById("send");
const micBtn = document.getElementById("mic-btn");
const voiceBtn = document.getElementById("voice-toggle");

let voiceEnabled = true;
let busy = false;

// 3. DISPLAY CHAT
function add(text, type = "ai") {
    const div = document.createElement("div");
    div.className = "msg " + type;
    div.textContent = text;

    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;

    return div;
}

// 4. GEMINI AI
async function callGemini(promptText) {

    if (!API_KEY) {
        throw new Error("API key missing. Refresh and enter your key.");
    }

    const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=" + encodeURIComponent(API_KEY),
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{
                        text: `You are J.A.R.V.I.S, a friendly Telugu assistant.

Always reply in natural Telugu using English alphabet only.
Use Roman Telugu.
Never use Devanagari, Hindi or Marathi.
Example: Namaskaram! Meeru ela unnaru?
Understand Telugu and English.
Be friendly, intelligent and helpful.`
                    }]
                },
                contents: [{
                    role: "user",
                    parts: [{
                        text: promptText
                    }]
                }]
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error?.message || "Gemini API error"
        );
    }

    const answer = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

    if (!answer) {
        throw new Error("AI returned an empty response.");
    }

    return answer;
}

// 5. ASK JARVIS
async function askGemini(promptText) {

    if (busy) return;

    busy = true;

    const message = add(
        "J.A.R.V.I.S: Thinking...",
        "ai"
    );

    if (sendBtn) sendBtn.disabled = true;

    try {
        const reply = await callGemini(promptText);

        message.textContent = "J.A.R.V.I.S: " + reply;

        if (voiceEnabled) {
            speak(reply);
        }

    } catch (error) {

        message.textContent =
            "J.A.R.V.I.S ERROR: " + error.message;

        console.error(error);

    } finally {
        busy = false;
        if (sendBtn) sendBtn.disabled = false;
    }
}

// 6. SEND TEXT
function sendMessage() {

    if (!input) return;

    const text = input.value.trim();

    if (!text || busy) return;

    add("YOU: " + text, "user");

    input.value = "";

    askGemini(text);
}

if (sendBtn) {
    sendBtn.addEventListener("click", sendMessage);
}

if (input) {
    input.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            sendMessage();
        }
    });
}

// 7. TELUGU SPEECH RECOGNITION
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let listening = false;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "te-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function() {
        listening = true;
        if (micBtn) micBtn.textContent = "🔴";
    };

    recognition.onresult = function(event) {

        const spokenText =
            event.results[0][0].transcript;

        if (input) input.value = spokenText;

        add("YOU: " + spokenText, "user");

        askGemini(spokenText);
    };

    recognition.onerror = function(event) {

        add("MIC ERROR: " + event.error, "ai");
    };

    recognition.onend = function() {

        listening = false;

        if (micBtn) micBtn.textContent = "🎙️";
    };
}

// 8. MICROPHONE BUTTON
if (micBtn) {

    micBtn.addEventListener("click", function() {

        if (!recognition) {
            add(
                "Speech recognition is not supported. Try Chrome.",
                "ai"
            );
            return;
        }

        if (listening) return;

        try {
            recognition.start();
        } catch (error) {
            add("MIC ERROR: " + error.message, "ai");
        }
    });
}

// 9. TELUGU TEXT TO SPEECH
let voices = [];

function loadVoices() {
    voices = speechSynthesis.getVoices();
}

if ("speechSynthesis" in window) {

    loadVoices();

    speechSynthesis.onvoiceschanged = loadVoices;
}

function speak(text) {

    if (!voiceEnabled || !("speechSynthesis" in window)) {
        return;
    }

    speechSynthesis.cancel();

    const utterance =
        new SpeechSynthesisUtterance(text);

    utterance.lang = "te-IN";
    utterance.rate = 0.88;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    const teluguVoice = voices.find(v =>
        v.lang.toLowerCase().startsWith("te")
    );

    if (teluguVoice) {
        utterance.voice = teluguVoice;
    }

    speechSynthesis.speak(utterance);
}

// 10. VOICE ON/OFF
if (voiceBtn) {

    voiceBtn.addEventListener("click", function() {

        voiceEnabled = !voiceEnabled;

        voiceBtn.textContent = voiceEnabled
            ? "◉ VOICE ON"
            : "◉ VOICE OFF";

        if (!voiceEnabled) {
            speechSynthesis.cancel();
        }
    });
}

console.log("J.A.R.V.I.S SYSTEM READY");
