// ===== 1. API KEY =====
let API_KEY = localStorage.getItem('jarvis_key');
if (!API_KEY) {
  API_KEY = prompt('Enter your Gemini API Key:');
  if (API_KEY) localStorage.setItem('jarvis_key', API_KEY);
}
const MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];

// ===== 2. MEMORY =====
let MEMORY = [];
try {
  const storedMemory = JSON.parse(localStorage.getItem('jarvis_memory') || '[]');
  if (Array.isArray(storedMemory)) {
    MEMORY = storedMemory.filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'model') &&
        typeof m.text === 'string' &&
        !(m.role === 'model' && /^(?:Your strong password:)/i.test(m.text))
    );
    if (MEMORY.length !== storedMemory.length) {
      localStorage.setItem('jarvis_memory', JSON.stringify(MEMORY));
    }
  } else {
    localStorage.removeItem('jarvis_memory');
  }
} catch (e) {
  localStorage.removeItem('jarvis_memory');
}

function saveMemory() {
  localStorage.setItem('jarvis_memory', JSON.stringify(MEMORY));
}

const chat = document.getElementById('chat');
const input = document.getElementById('msg');
const micBtn = document.getElementById('mic-btn');
const clearBtn = document.getElementById('clear-btn');
const camBtn = document.getElementById('cam-btn');
const imgInput = document.getElementById('img-input');

function add(text, sender = 'ai') {
  if (!chat) return;
  const div = document.createElement('div');
  div.className = sender;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

MEMORY.forEach((m) =>
  add((m.role === 'user' ? 'YOU: ' : 'J.A.R.V.I.S: ') + m.text, m.role === 'user' ? 'user' : 'ai')
);
// ===== 3. TOOLS (THE HANDS) =====
async function fetchToolJson(url, options = {}, timeoutMs = 10000) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(url, {
      ...options,
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

async function handleTools(text) {
  const t = text.toLowerCase();

  // 1. Open YouTube
  if (/^\s*(?:please\s+)?(?:open\s+youtube|youtube\s+open|youtube)(?:\s+please)?[.!?]*\s*$/i.test(text)) {
    window.open('https://youtube.com', '_blank', 'noopener, noreferrer');
    return 'Opening YouTube, Boss.';
  }

  // 2. Open Google
  if (/^\s*(?:please\s+)?(?:open\s+google|google\s+open|google)(?:\s+please)?[.!?]*\s*$/i.test(text)) {
    window.open('https://google.com', '_blank', 'noopener, noreferrer');
    return 'Opening Google, Boss.';
  }

  // 3. Open Custom URL
  const urlCommand = text.match(/^\s*(?:open|visit|go\s+to)\s+(https?:\/\/\S+)\s*$/i);
  if (urlCommand) {
    try {
      const destination = new URL(urlCommand[1]);
      if (destination.protocol !== 'https:' && destination.protocol !== 'http:') {
        return 'Only http and https links can be opened.';
      }
      window.open(destination.href, '_blank', 'noopener, noreferrer');
      return 'Opening ' + destination.hostname + ', Boss.';
    } catch (e) {
      return 'That link does not look valid.';
    }
  }

  // 4. Google Search
  if (/^\s*(?:google\s+search|search\s+(?:on\s+)?google)(?:\s+for)?\s*$/i.test(text)) {
    return 'Tell me what to search for on Google.';
  }
  const googleSearch = text.match(/^\s*(?:google\s+search|search\s+(?:on\s+)?google)(?:\s+for)?\s+(.+?)\s*$/i);
  if (googleSearch) {
    const query = googleSearch[1].trim();
    if (!query) return 'Tell me what to search for on Google.';
    window.open(
      'https://www.google.com/search?q=' + encodeURIComponent(query),
      '_blank',
      'noopener, noreferrer'
    );
    return 'Searching Google for ' + query + ', Boss.';
  }

  // 5. YouTube Search / Play
  const playMatch = text.match(/^\s*play\s+(.+?)\s*$/i);
  const youtubeMatch = text.match(/^\s*youtube(?:\s+search)?(?:\s+for)?\s+(.+?)\s*$/i);
  const searchYoutubeMatch = text.match(/^\s*search\s+(?:on\s+)?youtube(?:\s+for)?\s+(.+?)\s*$/i);
  const videoQuery = (playMatch || youtubeMatch || searchYoutubeMatch)?.[1]?.trim();
  if (videoQuery) {
    window.open(
      'https://www.youtube.com/results?search_query=' + encodeURIComponent(videoQuery),
      '_blank',
      'noopener, noreferrer'
    );
    return 'Searching YouTube for ' + videoQuery + ', Boss.';
  }

  // 6. Wikipedia Search
  const searchMatch = text.match(/^\s*(?:search|look\s+up)\s+(?:for\s+)?(.+?)\s*$/i);
  if (searchMatch) {
    const query = searchMatch[1].trim();
    if (!query) return 'Tell me what to search for.';
    try {
      const url =
        'https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&srsearch=' +
        encodeURIComponent(query) +
        '&format=json&origin=*';
      const data = await fetchToolJson(url);
      const result = data?.query?.search?.[0];
      if (!result) return 'I could not find that, Boss.';
      const snippet = String(result.snippet || '')
        .replace(/<[^>]*>/g, '')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
      return 'Wikipedia summary: ' + result.title + (snippet ? '. ' + snippet : '');
    } catch (e) {
      return 'Search error, Boss.';
    }
  }

  // 7. Time Tool (Used by Agent Mode)
  if (/\b(?:current\s+time|time)\b/.test(t)) {
    return 'Current time: ' + new Date().toLocaleString();
  }

  // 8. Weather Tool (Live Open-Meteo API - Default: Hyderabad/Goa or general)
  if (/\bweather\b/.test(t)) {
    try {
      const isGoa = /\bgoa\b/.test(t);
      const lat = isGoa ? 15.2993 : 17.3850;
      const lon = isGoa ? 74.1240 : 78.4867;
      const city = isGoa ? 'Goa' : 'Hyderabad';
      const data = await fetchToolJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
      );
      const cw = data?.current_weather;
      return cw
        ? `${city} Weather: ${cw.temperature}°C, Wind ${cw.windspeed} km/h.`
        : 'Weather data unavailable.';
    } catch (e) {
      return 'Weather fetch error, Boss.';
    }
  }

  // 9. News Tool (Live HackerNews Top Headlines)
  if (/\bnews\b/.test(t)) {
    try {
      const ids = await fetchToolJson('https://hacker-news.firebaseio.com/v0/topstories.json');
      const top3 = await Promise.all(
        (ids || []).slice(0, 3).map((id) =>
          fetchToolJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
        )
      );
      const headlines = top3.map((item, idx) => `${idx + 1}. ${item.title}`).join(' | ');
      return 'Top News: ' + headlines;
    } catch (e) {
      return 'News fetch error, Boss.';
    }
  }

  // 10. Crypto Tool (Bitcoin Live Price)
  if (/\b(?:crypto|bitcoin|btc)\b/.test(t)) {
    try {
      const data = await fetchToolJson(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,inr'
      );
      return `Bitcoin Price: $${data?.bitcoin?.usd ?? 'N/A'} (₹${data?.bitcoin?.inr ?? 'N/A'})`;
    } catch (e) {
      return 'Crypto fetch error, Boss.';
    }
  }

  return null;
}
// ===== 3.5. AGENT MODE ENGINE =====
const AGENT_TOOLS = Object.freeze({
  time: async () => handleTools('current time'),
  weather: async () => handleTools('weather'),
  news: async () => handleTools('news'),
  crypto: async () => handleTools('bitcoin'),
});

const AGENT_TOOL_NAMES = Object.freeze({
  time: 'time',
  weather: 'weather',
  news: 'news',
  crypto: 'crypto',
});

function isAgentModeRequest(text = '') {
  const value = String(text || '');
  if (/\b(?:agent(?:\s+mode)?|run\s+(?:the\s+)?agent|use\s+(?:the\s+)?agent)\b/i.test(value)) {
    return true;
  }
  if (/\b(?:briefing|research|analy[sz]e|analysis)\b/i.test(value)) {
    return true;
  }
  return /\bplan\b/i.test(value) && /\b(?:time|weather|news|crypto|bitcoin|btc)\b/i.test(value);
}

function parseAgentToolPlan(responseText) {
  const text = String(responseText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start < 0 || end < start) throw new Error('Agent plan format incorrect.');
  const parsed = JSON.parse(text.slice(start, end + 1));
  const allowed = new Set(Object.keys(AGENT_TOOLS));
  return [
    ...new Set(
      parsed
        .filter((item) => typeof item === 'string')
        .map((item) => item.trim().toLowerCase())
        .filter((item) => allowed.has(item))
    ),
  ];
}

function fallbackAgentToolPlan(goal = '') {
  const g = String(goal || '').toLowerCase();
  const plan = [];
  if (/\b(?:morning|briefing|today|time)\b/.test(g)) plan.push('time', 'weather', 'news');
  if (/\b(?:weather|trip|goa|weekend|plan)\b/.test(g) && !plan.includes('weather')) plan.push('weather');
  if (/\b(?:news|research|analy[sz]e|analysis)\b/.test(g) && !plan.includes('news')) plan.push('news');
  if (/\b(?:crypto|bitcoin|btc)\b/.test(g) && !plan.includes('crypto')) plan.push('crypto');
  return plan.length ? plan : ['time', 'weather', 'news'];
}

async function runAgent(goal) {
  add('J.A.R.V.I.S: Agent mode active.', 'ai');
  add('J.A.R.V.I.S: Goal analyze chesthunna...', 'ai');

  const planPrompt =
    'Select tools from ["time", "weather", "news", "crypto"]. Return ONLY a JSON array. Goal: ' +
    JSON.stringify(String(goal));

  let toolsToRun;
  try {
    toolsToRun = parseAgentToolPlan(await callGeminiRaw(planPrompt));
  } catch (error) {
    toolsToRun = fallbackAgentToolPlan(goal);
  }

  const results = {};
  for (let i = 0; i < toolsToRun.length; i++) {
    const tool = toolsToRun[i];
    add(
      'J.A.R.V.I.S: [' +
        (i + 1) +
        '/' +
        toolsToRun.length +
        '] ' +
        AGENT_TOOL_NAMES[tool] +
        ' tool run chesthunna...',
      'ai'
    );
    try {
      results[tool] = await AGENT_TOOLS[tool]();
    } catch (e) {
      results[tool] = 'Tool error';
    }
  }

  add('J.A.R.V.I.S: Results combine chesthunna...', 'ai');
  const summaryPrompt =
    'Goal: ' +
    JSON.stringify(String(goal)) +
    '. Tool results: ' +
    JSON.stringify(results) +
    '. Give concise Telugu/English summary.';
  return await callGemini(summaryPrompt);
}

// ===== 4. GEMINI BRAIN =====
async function callGeminiRaw(p) {
  if (!API_KEY) throw new Error('Gemini API key is missing.');
  let lastError;
  for (const m of MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: p }] }],
          }),
        }
      );
      if (!response.ok) throw new Error(`API Error ${response.status}`);
      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!reply) throw new Error('Empty response');
      return reply;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('High Demand Error. Please wait 30 seconds and try again.');
}

async function callGemini(p) {
  if (!API_KEY) throw new Error('Gemini API key is missing.');
  const contents = MEMORY.slice(-12).map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
  contents.push({ role: 'user', parts: [{ text: p }] });

  let lastError;
  for (const m of MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents }),
        }
      );
      if (!response.ok) throw new Error(`API Error ${response.status}`);
      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!reply) throw new Error('Empty response');
      return reply;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('High Demand Error. Please wait 30 seconds and try again.');
}

// ===== 5. VOICE & MESSAGE HANDLER =====
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.speak(utter);
}

async function processUserMessage(userText) {
  const cleanText = String(userText || '').trim();
  if (!cleanText) return;

  add('YOU: ' + cleanText, 'user');
  MEMORY.push({ role: 'user', text: cleanText });
  saveMemory();

  try {
    let reply;
    if (isAgentModeRequest(cleanText)) {
      reply = await runAgent(cleanText);
    } else {
      const toolReply = await handleTools(cleanText);
      reply = toolReply || (await callGemini(cleanText));
    }

    add('J.A.R.V.I.S: ' + reply, 'ai');
    MEMORY.push({ role: 'model', text: reply });
    saveMemory();
    speak(reply);
  } catch (err) {
    add('J.A.R.V.I.S: Error - ' + err.message, 'ai');
  }
}

if (input) {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      const val = input.value;
      input.value = '';
      processUserMessage(val);
    }
  });
}

if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    MEMORY = [];
    localStorage.removeItem('jarvis_memory');
    if (chat) chat.innerHTML = '';
    add('J.A.R.V.I.S: Memory cleared, Boss.', 'ai');
  });
}
