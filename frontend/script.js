
// ===== J.A.R.V.I.S EPISODE 06 - TOOLS =====

async function handleTools(text) {
  const t = text.toLowerCase();

  // 1. TIME
  if (/\btime\b/.test(t) || t.includes('సమయం')) {
    return 'The time is ' + new Date().toLocaleTimeString() + ', Boss.';
  }

  // 2. WEATHER
  if (t.includes('weather') || t.includes('వాతావరణం')) {
    return new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(async p => {
        try {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&current_weather=true`;
          const r = await fetch(url);
          const d = await r.json();
          resolve(`It is ${d.current_weather.temperature} degrees Celsius now, Boss.`);
        } catch {
          resolve('Weather service error, Boss.');
        }
      }, () => resolve('Please allow location permission, Boss.'));
    });
  }

  // 3. TIMER
  const m = t.match(/(\d+)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)/i);

  if ((t.includes('timer') || t.includes('టైమర్')) && m) {
    const amount = parseInt(m[1]);
    const unit = m[2].toLowerCase();

    const factor = /^(hours?|hrs?)/.test(unit)
      ? 3600000
      : /^(seconds?|secs?)/.test(unit)
      ? 1000
      : 60000;

    setTimeout(() => {
      if (typeof speak === 'function') {
        speak(`Timer completed! ${amount} ${unit} finished.`);
      }
    }, amount * factor);

    return `Timer set for ${amount} ${unit}, Boss.`;
  }

  // 4. TELUGU TRANSLATOR
  if (t.includes('translate')) {
    const q = text.replace(/translate (this )?/i, '').trim() || 'hello';

    try {
      const r = await fetch(
        'https://api.mymemory.translated.net/get?q=' +
        encodeURIComponent(q) + '&langpair=en|te'
      );
      const d = await r.json();
      return 'In Telugu: ' + d.responseData.translatedText;
    } catch {
      return 'Translation error, Boss.';
    }
  }

  // 5. YOUTUBE SEARCH
  if (t.includes('play ') || t.includes('youtube ')) {
    const q = text.replace(/play |youtube (search )?/i, '').trim();

    if (q) {
      window.open(
        'https://www.youtube.com/results?search_query=' +
        encodeURIComponent(q),
        '_blank'
      );
      return 'Searching YouTube for ' + q + ', Boss.';
    }
  }

  return null;
}
