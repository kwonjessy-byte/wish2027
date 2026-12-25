// =================================================
// engine.js (v3.1)
// - 동기 자동음악 + 체감 0초 TTS(프리페치 + IndexedDB 영구 캐싱 + 용량확인/비우기)
// - 🐢 0.75x 느리게 다시 듣기 버튼 + 나라별 AI 자유대화 추천 칩
// - 🛂 2027 세계 일출 여권 PNG 스탬프 카드 저장 (무료/오프라인)
// - 3명 NPC 완료(0/3) + 단어장 + AI 수능형 퀴즈 + 발음 코칭 + 소원 번역 + 3D 엽서
// =================================================

function escHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// 1. 10개국 숫자 원어민 철자 변환기
const EXACT_NUM_MAP = {
  'ko-KR':{2027:'이천이십칠',2026:'이천이십육',1995:'천구백구십오',1857:'천팔백오십칠',1913:'천구백십삼',1933:'천구백삼십삼',1818:'천팔백십팔',15:'십오',10:'십',5:'오',4:'사',3:'삼',2:'이',1:'일'},
  'en-US':{2027:'twenty twenty-seven',2026:'twenty twenty-six',1857:'eighteen fifty-seven',1913:'nineteen thirteen',1933:'nineteen thirty-three',1818:'eighteen eighteen',15:'fifteen',10:'ten',5:'five',4:'four',3:'three',2:'two',1:'one'},
  'es-ES':{2027:'dos mil veintisiete',2026:'dos mil veintiséis',1913:'mil novecientos trece',1857:'mil ochocientos cincuenta y siete',10:'diez',5:'cinco',4:'cuatro',3:'tres',2:'dos',1:'uno'},
  'zh-TW':{2027:'二零二七',2026:'二零二六',1933:'一九三三',1857:'一八五七',10:'十',5:'五',4:'四',3:'三',2:'二',1:'一'},
  'de-DE':{2027:'zweitausendsiebenundzwanzig',2026:'zweitausendsechsundzwanzig',1818:'achtzehnhundertachtzehn',10:'zehn',5:'fünf',4:'vier',3:'drei',2:'zwei',1:'eins'},
  'fr-FR':{2027:'deux mille vingt-sept',2026:'deux mille vingt-six',1857:'mille huit cent cinquante-sept',10:'dix',5:'cinq',4:'quatre',3:'trois',2:'deux',1:'un'},
  'el-GR':{2027:'δύο χιλιάδες είκοσι επτά',2026:'δύο χιλιάδες είκοσι έξι',10:'δέκα',5:'πέντε',4:'τέσσερα',3:'τρία',2:'δύο',1:'ένα'},
  'tr-TR':{2027:'iki bin yirmi yedi',2026:'iki bin yirmi altı',10:'on',5:'beş',4:'dört',3:'üç',2:'iki',1:'bir'},
  'ja-JP':{2027:'にせんにじゅうなな',2026:'にせんにじゅうろく',10:'じゅう',5:'ご',4:'よん',3:'さん',2:'に',1:'いち'},
  'id-ID':{2027:'dua ribu dua puluh tujuh',2026:'dua ribu dua puluh enam',10:'sepuluh',5:'lima',4:'empat',3:'tiga',2:'dua',1:'satu'}
};
function smallNumToNative(n, lang) {
  const m = EXACT_NUM_MAP[lang];
  if (m && m[n]) return m[n];
  const dg = {
    'ko-KR':['영','일','이','삼','사','오','육','칠','팔','구'],'en-US':['zero','one','two','three','four','five','six','seven','eight','nine'],
    'es-ES':['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'],'zh-TW':['零','一','二','三','四','五','六','七','八','九'],
    'de-DE':['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun'],'fr-FR':['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf'],
    'el-GR':['μηδέν','ένα','δύο','τρία','τέσσερα','πέντε','έξι','επτά','οκτώ','εννέα'],'tr-TR':['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],
    'ja-JP':['ぜろ','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'],'id-ID':['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan']
  }[lang];
  if (!dg) return String(n);
  return String(n).split('').map(d => dg[+d] || d).join(['zh-TW','ja-JP','ko-KR'].includes(lang) ? '' : ' ');
}
function localizeNumbersForSpeech(text, langCode) {
  if (!text) return '';
  return text.replace(/(\d{1,4})/g, (all, s) => smallNumToNative(parseInt(s, 10), langCode));
}

// 나라별 맞춤 AI 자유대화 추천 질문 칩
const COUNTRY_AI_CHIPS = {
  kr: ['떡국 유래 알려줘! 🍲', '붕어빵 팥 vs 슈크림?', '해돋이 명당 팁은?', '불꽃놀이 터뜨려줘! 🎆'],
  us: ['브로드웨이 뮤지컬 추천!', '핫초코 맛있게 먹는 법', '볼드롭 몇 시에 해?', '눈 더 내리게 해줘! ❄️'],
  pe: ['마추픽추 돌은 어떻게 깎았어?', '알파카 특징 알려줘! 🦙', '안데스 인사말 더 배울래', '안개 걷히게 해줘! 🌤️'],
  tw: ['고산 우롱차 특징은? 🍵', '아리산 산림열차 이야기', '2027년 소원 덕담해줘', '안개 더 깔리게 해줘! 🌫️'],
  ch: ['치즈 퐁듀 맛있게 젓는 법 🧀', '알펜글로우가 뭐야?', '2027년 새해 루틴 추천!', '함박눈 내려줘! ❄️'],
  fr: ['에펠탑 언제 반짝여? ✨', '파리 카페 추천 메뉴 ☕', '몽마르트르 화가 이야기', '빗줄기 멎게 해줘! 🌤️'],
  gr: ['하얀 벽·파란 돔 이유는?', '필록세니아가 무슨 뜻이야?', '에게해 수영 팁 알려줘! 🏊', '불꽃놀이 터뜨려줘! 🎆'],
  tr: ['열기구 타기 좋은 시간은? 🎈', '악마의 눈 부적 의미는?', '터키 홍차 문화 알려줘', '불꽃놀이 터뜨려줘! 🎆'],
  jp: ['오미쿠지 대길 확률은? 🎋', '신사 참배 예절 알려줘', '에마에 쓸 2027 목표 추천!', '여우비 그치게 해줘! 🌤️'],
  id: ['천국의 문 사진 팁은?', '차낭 사리에 담긴 뜻은? 🪷', '발리 인사말 하나 더!', '열대 소나기 내려줘! 🌧️']
};

// 2. 동기 자동재생 음악 엔진
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let actx = null, masterGain = null, musicGain = null, musicOn = false, musicTimer = null, musicStep = 0;
const MELODIES = {
  kr:{wave:'triangle',notes:[[392,0.48,294,196],[440,0.48,330,0],[392,0.28,294,0],[440,0.2,0,0],[523,0.48,392,262],[587,0.44,440,0],[659,0.62,494,220],[587,0.34,440,0],[523,0.48,392,196],[440,0.48,330,0],[392,0.85,294,147],[587,0.48,440,196],[659,0.48,494,0],[784,0.62,587,262],[659,0.34,494,0],[587,0.48,440,220],[523,0.48,392,0],[440,0.85,330,196]]},
  us:{wave:'triangle',notes:[[659,0.24,523,262],[659,0.24,523,0],[659,0.48,523,196],[659,0.24,523,262],[659,0.24,523,0],[659,0.48,523,196],[659,0.24,523,262],[784,0.24,659,0],[523,0.34,392,196],[587,0.16,0,0],[659,0.72,523,262],[698,0.24,523,175],[698,0.24,523,0],[698,0.34,523,220],[698,0.16,0,0],[698,0.24,523,175],[659,0.24,523,262],[659,0.24,523,0],[659,0.24,523,196],[587,0.24,494,196],[587,0.24,494,0],[659,0.24,494,196],[587,0.46,440,147],[784,0.52,587,196]]},
  pe:{wave:'sine',notes:[[330,0.26,262,165],[440,0.38,330,220],[494,0.22,0,0],[523,0.38,392,262],[587,0.22,0,0],[659,0.6,523,220],[784,0.38,659,196],[659,0.62,523,220],[587,0.38,494,196],[523,0.46,392,262],[440,0.78,330,220]]},
  tw:{wave:'triangle',notes:[[392,0.38,330,196],[440,0.22,0,0],[523,0.48,392,262],[587,0.38,440,196],[659,0.48,523,262],[587,0.22,0,0],[523,0.48,392,220],[440,0.38,330,175],[392,0.56,294,196],[440,0.38,330,220],[523,0.72,392,262]]},
  ch:{wave:'sine',notes:[[392,0.46,330,196],[440,0.2,0,0],[392,0.34,330,0],[330,0.74,262,131],[392,0.46,330,196],[440,0.2,0,0],[392,0.34,330,0],[330,0.74,262,131],[587,0.54,494,196],[587,0.28,0,0],[494,0.74,392,147],[523,0.54,392,262],[523,0.28,0,0],[392,0.8,330,196]]},
  fr:{wave:'triangle',notes:[[587,0.32,440,196],[587,0.32,440,0],[587,0.32,440,196],[698,0.46,523,175],[659,0.22,0,0],[587,0.46,440,147],[587,0.32,440,196],[523,0.32,392,262],[587,0.32,440,196],[698,0.46,523,175],[587,0.68,440,147]]},
  gr:{wave:'triangle',notes:[[440,0.3,330,220],[523,0.3,392,0],[587,0.3,440,147],[659,0.46,523,165],[587,0.3,440,196],[523,0.3,392,262],[494,0.46,392,196],[440,0.6,330,220]]},
  tr:{wave:'triangle',notes:[[440,0.3,330,220],[494,0.3,392,0],[523,0.3,392,262],[587,0.46,440,196],[523,0.26,392,0],[494,0.26,0,0],[440,0.36,330,220],[415,0.36,330,165],[440,0.62,330,220]]},
  jp:{wave:'sine',notes:[[440,0.46,330,220],[440,0.46,330,0],[494,0.74,349,175],[440,0.46,330,220],[440,0.46,330,0],[494,0.74,349,175],[440,0.34,330,220],[494,0.34,349,0],[523,0.34,392,262],[494,0.34,349,0],[440,0.34,330,220],[494,0.26,0,0],[440,0.26,0,0],[349,0.78,262,175]]},
  id:{wave:'sine',notes:[[523,0.32,392,262],[659,0.32,523,0],[784,0.32,659,196],[988,0.46,784,262],[784,0.32,659,196],[659,0.32,523,220],[587,0.46,440,196],[523,0.66,392,262]]}
};

function ensureAudio() {
  if (!actx) {
    actx = new AudioCtx();
    const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
    masterGain = actx.createGain(); musicGain = actx.createGain();
    musicGain.connect(comp); comp.connect(masterGain); masterGain.connect(actx.destination);
  }
  if (actx.state === 'suspended') actx.resume();
}
function unlockAudio() {
  ensureAudio();
  try { const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0); } catch (e) {}
  if ('speechSynthesis' in window) try { const w = new SpeechSynthesisUtterance(''); w.volume = 0; speechSynthesis.speak(w); } catch (e) {}
}
function duckMusic(on) {
  if (!musicGain || !actx) return;
  const now = actx.currentTime; musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setTargetAtTime(on ? 0.25 : 1.0, now, 0.12);
}
function playMusicVoice(freq, dur, wave, vol, dest) {
  if (!freq) return;
  const now = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = wave; o.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(vol, now + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0009, now + dur + 0.55);
  o.connect(g); g.connect(dest); o.start(now); o.stop(now + dur + 0.6);
}
function playTone(freq, dur, wave = 'sine', vol = 0.2) { ensureAudio(); playMusicVoice(freq, dur, wave, vol, masterGain); playMusicVoice(freq * 2, dur * 0.7, 'sine', vol * 0.22, masterGain); }
function playSfx(type) {
  ensureAudio();
  if (type === 'select') playTone(587, 0.12, 'triangle', 0.18);
  else if (type === 'close') playTone(392, 0.1, 'sine', 0.14);
  else if (type === 'jump') playTone(440, 0.14, 'sine', 0.16);
  else if (type === 'wrong') playTone(210, 0.22, 'sawtooth', 0.14);
  else if (type === 'good') [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, 0.18, 'triangle', 0.2), i * 85));
  else if (type === 'bell') { playTone(523, 1.5, 'sine', 0.28); playTone(1046, 1.0, 'triangle', 0.12); }
  else if (type === 'fanfare') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.34, 'triangle', 0.22), i * 105));
}
function startCityMusic(spotId) {
  ensureAudio(); stopCityMusic(); musicOn = true; musicStep = 0;
  const btn = document.getElementById('music-btn'); if (btn) { btn.classList.add('on'); btn.textContent = '🔊 음악 ON'; }
  const m = MELODIES[spotId] || MELODIES.us;
  const tick = () => {
    if (!musicOn) return;
    if (actx && actx.state === 'suspended') actx.resume();
    const [mel, d, harm, bass] = m.notes[musicStep % m.notes.length];
    playMusicVoice(mel, d, m.wave, 0.21, musicGain);
    playMusicVoice(mel * 2, d * 0.65, 'sine', 0.055, musicGain);
    if (harm) playMusicVoice(harm, d * 1.15, 'sine', 0.095, musicGain);
    if (bass) playMusicVoice(bass, d * 1.6, 'triangle', 0.13, musicGain);
    musicStep++; musicTimer = setTimeout(tick, Math.max(120, Math.round(d * 920)));
  };
  tick();
}
function stopCityMusic() { musicOn = false; clearTimeout(musicTimer); const b = document.getElementById('music-btn'); if (b) { b.classList.remove('on'); b.textContent = '🎵 음악 OFF'; } }
function toggleCityMusic() { unlockAudio(); if (musicOn) stopCityMusic(); else if (currentSpot) startCityMusic(currentSpot.id); }

// 3. 체감 0초 음성 엔진 (프리페치 + IndexedDB 영구 캐싱 + 캐시 정리 + 느리게 듣기)
const SPEEDS = [{ m: 0.94, l: '🎵 보통' }, { m: 0.76, l: '🐢 느리게' }, { m: 1.1, l: '⚡ 빠르게' }];
let speedIdx = 0, speechSeq = 0, speechTimer = null, cachedVoices = [];
let currentAudioEl = null, geminiTtsBlockedUntil = 0, ttsMode = 'ai';
const ttsCache = new Map(), ttsPending = new Map();
let ttsDb = null;

if ('speechSynthesis' in window) { const lv = () => { cachedVoices = speechSynthesis.getVoices(); }; lv(); speechSynthesis.onvoiceschanged = lv; }
(function openTtsDb() {
  if (!window.indexedDB) return;
  try {
    const req = indexedDB.open('wish2027_tts_v3', 1);
    req.onupgradeneeded = e => { e.target.result.createObjectStore('clips'); };
    req.onsuccess = e => { ttsDb = e.target.result; };
  } catch (e) {}
})();
function idbGet(key) {
  return new Promise(res => {
    if (!ttsDb) return res(null);
    try { const r = ttsDb.transaction('clips', 'readonly').objectStore('clips').get(key); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); } catch (e) { res(null); }
  });
}
function idbPut(key, blob) {
  if (!ttsDb || !blob) return;
  try { ttsDb.transaction('clips', 'readwrite').objectStore('clips').put(blob, key); } catch (e) {}
}

function updateTtsCacheInfo() {
  const el = document.getElementById('tts-cache-info');
  if (!el) return;
  if (!ttsDb) { el.textContent = '💾 음성 캐시: 이 브라우저에서 미지원'; return; }
  try {
    let count = 0, bytes = 0;
    const req = ttsDb.transaction('clips', 'readonly').objectStore('clips').openCursor();
    req.onsuccess = e => {
      const cur = e.target.result;
      if (cur) {
        count++;
        if (cur.value && typeof cur.value.size === 'number') bytes += cur.value.size;
        cur.continue();
      } else {
        const mb = bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
        el.textContent = `💾 저장된 성우 음성 캐시: ${count}개 (약 ${mb})`;
      }
    };
    req.onerror = () => { el.textContent = '💾 저장된 성우 음성 캐시: 확인 불가'; };
  } catch (e) { el.textContent = '💾 저장된 성우 음성 캐시: 확인 불가'; }
}

function clearTtsCache() {
  ttsCache.forEach(url => { try { URL.revokeObjectURL(url); } catch (e) {} });
  ttsCache.clear();
  ttsPending.clear();
  if (!ttsDb) {
    showToast('🧹 메모리 음성 캐시를 비웠어요!');
    updateTtsCacheInfo();
    return;
  }
  try {
    const req = ttsDb.transaction('clips', 'readwrite').objectStore('clips').clear();
    req.onsuccess = () => { playSfx('good'); showToast('🧹 저장된 AI 성우 음성 캐시를 모두 비웠어요!'); updateTtsCacheInfo(); };
    req.onerror = () => { showToast('⚠️ 캐시 삭제 중 오류가 발생했어요.'); };
  } catch (e) { showToast('⚠️ 캐시 삭제 중 오류가 발생했어요.'); }
}

function toggleSpeed() { speedIdx = (speedIdx + 1) % SPEEDS.length; playSfx('select'); document.getElementById('speed-btn').textContent = SPEEDS[speedIdx].l; showToast(`🔊 속도: ${SPEEDS[speedIdx].l}`); }
function toggleTtsMode() {
  ttsMode = ttsMode === 'ai' ? 'fast' : 'ai'; playSfx('select'); updateTtsModeBtn();
  showToast(ttsMode === 'fast' ? '⚡ 즉시 음성 모드 (0초 즉각 응답!)' : '🎙️ AI 성우 모드 (미리 불러오기 + 영구 캐싱)');
}
function updateTtsModeBtn() {
  const b = document.getElementById('tts-mode-btn'); if (!b) return;
  const hasKey = !!getApiKey();
  b.textContent = (ttsMode === 'ai' && hasKey) ? '🎙️ AI성우' : '⚡ 즉시음성';
  b.classList.toggle('ai-on', ttsMode === 'ai' && hasKey);
}
function stopSpeech() {
  speechSeq++; clearTimeout(speechTimer); duckMusic(false);
  if (currentAudioEl) { try { currentAudioEl.pause(); currentAudioEl.currentTime = 0; } catch (e) {} currentAudioEl = null; }
  if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {}
}

function pcmBase64ToWavBlob(b64, sampleRate = 24000) {
  const bin = atob(b64), len = bin.length, buf = new ArrayBuffer(44 + len), v = new DataView(buf);
  const ws = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  ws(0,'RIFF'); v.setUint32(4,36+len,true); ws(8,'WAVE'); ws(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true);
  v.setUint16(22,1,true); v.setUint32(24,sampleRate,true); v.setUint32(28,sampleRate*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true);
  ws(36,'data'); v.setUint32(40,len,true);
  const u8 = new Uint8Array(buf, 44); for (let i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([buf], { type: 'audio/wav' });
}

async function fetchGeminiTtsUrl(key, spokenText, langCode, voiceName) {
  const cacheKey = `${langCode}|${voiceName}|${spokenText}`;
  if (ttsCache.has(cacheKey)) return ttsCache.get(cacheKey);
  if (ttsPending.has(cacheKey)) return ttsPending.get(cacheKey);

  const p = (async () => {
    const savedBlob = await idbGet(cacheKey);
    if (savedBlob) { const u = URL.createObjectURL(savedBlob); ttsCache.set(cacheKey, u); return u; }
    if (Date.now() < geminiTtsBlockedUntil) return null;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `Speak ONLY this ${langCode} sentence warmly with natural excited native intonation:\n${spokenText}` }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName || 'Aoede' } } } }
      })
    });
    if (res.status === 429) { geminiTtsBlockedUntil = Date.now() + 90000; return null; }
    if (!res.ok) return null;
    const data = await res.json();
    const inline = data?.candidates?.[0]?.content?.parts?.find(pt => pt.inlineData)?.inlineData;
    if (!inline || !inline.data) return null;

    let blob;
    const mt = (inline.mimeType || '').toLowerCase();
    if (mt.includes('wav') || mt.includes('mpeg') || mt.includes('mp3') || mt.includes('ogg')) {
      const bin = atob(inline.data), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      blob = new Blob([u8], { type: inline.mimeType });
    } else {
      const rm = mt.match(/rate=(\d+)/);
      blob = pcmBase64ToWavBlob(inline.data, rm ? parseInt(rm[1], 10) : 24000);
    }
    idbPut(cacheKey, blob);
    const blobUrl = URL.createObjectURL(blob);
    ttsCache.set(cacheKey, blobUrl);
    return blobUrl;
  })();
  ttsPending.set(cacheKey, p);
  try { return await p; } finally { ttsPending.delete(cacheKey); }
}

function prefetchLines(lines, langCode, voiceName) {
  const key = getApiKey();
  if (!key || ttsMode !== 'ai' || Date.now() < geminiTtsBlockedUntil) return;
  lines.filter(Boolean).slice(0, 3).forEach((line, i) => {
    setTimeout(() => { fetchGeminiTtsUrl(key, localizeNumbersForSpeech(line, langCode), langCode, voiceName).catch(() => {}); }, i * 450);
  });
}

function pickBestBrowserVoice(langCode) {
  const vs = cachedVoices.length ? cachedVoices : speechSynthesis.getVoices();
  const lo = langCode.toLowerCase(), sh = lo.slice(0, 2);
  const pool = vs.filter(x => x.lang.toLowerCase() === lo);
  const list = pool.length ? pool : vs.filter(x => x.lang.toLowerCase().startsWith(sh));
  return list.find(x => /Google|Natural|Premium|Enhanced|Neural|Siri/i.test(x.name)) || list[0] || null;
}

function speakWithBrowser(spokenText, langCode, seq, fin, rateOverride = null) {
  if (!('speechSynthesis' in window) || !spokenText) { speechTimer = setTimeout(fin, 800); return; }
  const rate = rateOverride || SPEEDS[speedIdx].m;
  const u = new SpeechSynthesisUtterance(spokenText); u.lang = langCode; u.rate = rate;
  const v = pickBestBrowserVoice(langCode); if (v) u.voice = v;
  window._utt = u; u.onend = () => setTimeout(fin, 180); u.onerror = () => setTimeout(fin, 220);
  speechTimer = setTimeout(fin, Math.max(3000, (spokenText.length * 180) / Math.max(0.6, rate) + 1600));
  try { speechSynthesis.speak(u); } catch (e) { fin(); }
}

function speakLang(text, langCode, onDone = null, voiceOverride = null, rateOverride = null) {
  stopSpeech(); const seq = speechSeq; let done = false;
  const fin = () => { if (done || seq !== speechSeq) return; done = true; clearTimeout(speechTimer); duckMusic(false); if (onDone) onDone(); };
  if (!text) { speechTimer = setTimeout(fin, 350); return; }

  const spoken = localizeNumbersForSpeech(text, langCode);
  const voiceName = voiceOverride || (currentSpot ? currentSpot.voice : 'Aoede');
  const rate = rateOverride || SPEEDS[speedIdx].m;
  const key = getApiKey();
  duckMusic(true);

  if (ttsMode === 'ai' && key && Date.now() >= geminiTtsBlockedUntil) {
    fetchGeminiTtsUrl(key, spoken, langCode, voiceName).then(blobUrl => {
      if (seq !== speechSeq) return;
      if (!blobUrl) { speakWithBrowser(spoken, langCode, seq, fin, rate); return; }
      const audio = new Audio(blobUrl); audio.playbackRate = rate; currentAudioEl = audio;
      audio.onended = () => setTimeout(fin, 180);
      audio.onerror = () => speakWithBrowser(spoken, langCode, seq, fin, rate);
      speechTimer = setTimeout(fin, Math.max(4800, (spoken.length * 210) / Math.max(0.6, rate) + 2400));
      audio.play().catch(() => speakWithBrowser(spoken, langCode, seq, fin, rate));
    }).catch(() => { if (seq === speechSeq) speakWithBrowser(spoken, langCode, seq, fin, rate); });
  } else {
    speakWithBrowser(spoken, langCode, seq, fin, rate);
  }
}

// 4. 상태 저장 · 3명 NPC 완료 · 국가별 단어장 자동 수집
const SAVE_KEY = 'wish2027_v3', AI_KEY_STORE = 'taiwan_gemini_api_key';
const State = { nick: '제씨', wishMode: 'one', globalWish: '2027년엔 건강하고 행복한 여행이 가득하길!', score: 0, spots: {}, vocab: {} };
WORLD_SPOTS.forEach(s => {
  State.spots[s.id] = { talkedNpcs: [], mission: false, wished: false, wishText: '', wishNative: '', wishRd: '' };
  State.vocab[s.id] = [];
});

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('wish2027_v2') || localStorage.getItem('wish2027_v1');
    if (raw) {
      const d = JSON.parse(raw);
      if (d.nick) State.nick = d.nick; if (d.wishMode) State.wishMode = d.wishMode;
      if (d.globalWish) State.globalWish = d.globalWish; if (typeof d.score === 'number') State.score = d.score;
      WORLD_SPOTS.forEach(s => {
        if (d.spots && d.spots[s.id]) {
          const old = d.spots[s.id];
          State.spots[s.id] = Object.assign(State.spots[s.id], old);
          if (!Array.isArray(State.spots[s.id].talkedNpcs)) State.spots[s.id].talkedNpcs = old.talked ? [0] : [];
        }
        if (d.vocab && Array.isArray(d.vocab[s.id])) State.vocab[s.id] = d.vocab[s.id];
      });
    }
  } catch (e) {}
  document.getElementById('nick-input').value = State.nick;
  document.getElementById('global-wish-input').value = State.globalWish;
  setWishMode(State.wishMode, true);
  refreshTitleUI();
}
function saveState() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(State)); } catch (e) {} refreshTitleUI(); }
function saveProfile() {
  State.nick = (document.getElementById('nick-input').value || '').trim() || '제씨';
  State.globalWish = (document.getElementById('global-wish-input').value || '').trim() || '2027년엔 건강하고 행복하길!';
  saveState();
}
function setWishMode(mode, silent = false) {
  State.wishMode = mode;
  document.getElementById('mode-one').classList.toggle('active', mode === 'one');
  document.getElementById('mode-many').classList.toggle('active', mode === 'many');
  if (!silent) { playSfx('select'); saveState(); }
}

function collectVocab(spotId, words) {
  if (!spotId || !Array.isArray(words) || !words.length) return;
  const list = State.vocab[spotId] || (State.vocab[spotId] = []);
  let added = false;
  words.forEach(item => {
    if (!item || !item.w) return;
    if (!list.some(x => x.w === item.w)) { list.push({ w: item.w, r: item.r || '', k: item.k || '', mastered: false }); added = true; }
  });
  if (added) saveState();
}

let selectedSpotId = 'kr', currentSpot = null, currentNpcIdx = 0, inChat = false, showKo = true, aiMode = false, aiBusy = false;
let toastT = null;
function showToast(msg) { const el = document.getElementById('pop-toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3600); }
function addScore(pts, label = '') { State.score += pts; const d = document.createElement('div'); d.className = 'score-pop'; d.textContent = `+${pts}점! ${label}`; document.body.appendChild(d); setTimeout(() => d.remove(), 1300); saveState(); updateHud(); }
function triggerFlash() { const fl = document.getElementById('flash-fx'); fl.style.opacity = '0.9'; playSfx('good'); setTimeout(() => fl.style.opacity = '0', 180); }

function getTotalVocabCount() { return WORLD_SPOTS.reduce((a, s) => a + (State.vocab[s.id]?.length || 0), 0); }

function refreshTitleUI() {
  document.getElementById('title-score').textContent = `⭐ ${State.score.toLocaleString()}점`;
  document.getElementById('title-ai-btn').textContent = getApiKey() ? '🤖 AI+성우 ON ✔' : '🤖 AI키';
  const vb = document.getElementById('title-vocab-btn'); if (vb) vb.textContent = `📖 단어장 (${getTotalVocabCount()})`;

  const dock = document.getElementById('country-dock'); dock.innerHTML = '';
  WORLD_SPOTS.forEach(s => {
    const p = State.spots[s.id], talkCnt = p.talkedNpcs.length, done = p.wished && talkCnt >= 3;
    const b = document.createElement('button');
    b.className = 'dock-btn' + (s.id === selectedSpotId ? ' active' : '') + (done ? ' done' : '');
    b.innerHTML = `<span>${s.flag} ${s.name}</span><span class="dock-st">${done ? '✨ 완료' : `🗣️ ${talkCnt}/3`}</span>`;
    b.onclick = () => selectSpotOnGlobe(s.id);
    dock.appendChild(b);
  });

  const s = getSpot(selectedSpotId), p = State.spots[s.id];
  document.getElementById('cp-name').textContent = `${s.flag} ${s.name} (${s.country})`;
  document.getElementById('cp-weather').textContent = s.weatherTag;
  document.getElementById('cp-song').textContent = `🎵 ${s.songName} · 🗣️ 현지인 ${p.talkedNpcs.length}/3`;
  document.getElementById('cp-go-btn').textContent = p.wished ? `✨ 다시 여행하기 (${s.name})` : `✈️ ${s.name}으로 출발하기!`;
}

function selectSpotOnGlobe(id) {
  selectedSpotId = id; playSfx('select'); refreshTitleUI();
  if (typeof focusGlobeOn === 'function') focusGlobeOn(getSpot(id));
}

function launchSelectedCity() {
  unlockAudio(); saveProfile();
  currentSpot = getSpot(selectedSpotId);
  startCityMusic(currentSpot.id);
  playSfx('fanfare');
  document.getElementById('title-ui').classList.add('hidden');
  document.getElementById('hud').classList.add('active');
  if (typeof enterSpot3D === 'function') enterSpot3D(currentSpot);
  updateHud();
  prefetchLines(currentSpot.npcs.map(n => n.greet), currentSpot.lang, currentSpot.voice);
  showToast(`${currentSpot.flag} ${currentSpot.name} 도착! 왼쪽 위 HUD를 누르면 목표로 안내해요!`);
}

function returnToGlobe() {
  closeChat(); closeWishModal(); closePostcardModal(); stopCityMusic(); stopSpeech(); playSfx('close');
  currentSpot = null;
  document.getElementById('hud').classList.remove('active');
  document.getElementById('title-ui').classList.remove('hidden');
  if (typeof showGlobe3D === 'function') showGlobe3D();
  refreshTitleUI();
}

function updateHud() {
  if (!currentSpot) return;
  const p = State.spots[currentSpot.id], tc = p.talkedNpcs.length;
  document.getElementById('hud-city-name').textContent = `${currentSpot.flag} ${currentSpot.name}`;
  const ld = document.getElementById('hud-lang-done');
  ld.textContent = tc >= 3 ? '3 / 3 완료 ✔' : `${tc} / 3명`;
  ld.classList.toggle('done', tc >= 3);
  const md = document.getElementById('hud-miss-done');
  md.textContent = p.mission ? '완료 ✔' : '0 / 1'; md.classList.toggle('done', p.mission);
  const wd = document.getElementById('hud-wish-done');
  wd.textContent = p.wished ? '소원 완료 ✨' : '미완료'; wd.classList.toggle('done', p.wished);
  document.getElementById('hud-score').textContent = `${State.score.toLocaleString()}점`;
}

// 5. 3명 NPC 고급 회화 + 뒤집기 단어 칩 + 핵심 단어 발음 코칭 + 🐢 0.75x 느리게 듣기
function toggleKo() { showKo = !showKo; document.getElementById('chat-window').classList.toggle('hide-ko', !showKo); document.getElementById('ko-toggle').textContent = showKo ? '자막 ON' : '자막 OFF'; }

function openChatWithLocal(npcIdx = 0) {
  if (!currentSpot) return;
  unlockAudio();
  currentNpcIdx = npcIdx;
  const npc = currentSpot.npcs[npcIdx] || currentSpot.npcs[0];
  inChat = true; aiMode = false; playSfx('select');
  document.getElementById('chat-title').textContent = `${currentSpot.flag} ${npc.name} · ${npc.topic}`;
  document.getElementById('chat-log').innerHTML = '';
  document.getElementById('chat-choices').innerHTML = '';
  document.getElementById('chat-choices').style.display = 'flex';
  document.getElementById('ai-bar').classList.remove('active');
  document.getElementById('ai-toggle').classList.remove('active');
  document.getElementById('coach-bar').classList.remove('show');
  document.getElementById('chat-window').classList.add('open');
  document.getElementById('action-btn').classList.remove('visible');
  updateTtsModeBtn();
  if (typeof setMobileChatCam === 'function') setMobileChatCam(true, npcIdx);
  prefetchLines([npc.mid, npc.opts[0]?.nat], currentSpot.lang, currentSpot.voice);
  runLocalNode('start');
}

function closeChat() {
  if (!inChat) return;
  inChat = false; aiMode = false; stopSpeech(); playSfx('close');
  document.getElementById('chat-window').classList.remove('open');
  if (typeof setMobileChatCam === 'function') setMobileChatCam(false);
  updateHud();
}

let micBusy = false;
async function startWordMicCoaching(wordObj, langCode, btnEl) {
  if (micBusy) return;
  const key = getApiKey();
  if (!key) {
    showToast('🤖 [AI키]에 무료 Gemini 키를 넣으면 AI 원어민 발음 코칭이 열려요! (지금은 느린 발음으로 들려드릴게요)');
    speakLang(wordObj.w, langCode, null, null, 0.78);
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('⚠️ 이 브라우저에서는 마이크 녹음을 지원하지 않아요.'); return;
  }
  micBusy = true; stopSpeech(); duckMusic(true);
  const prevTxt = btnEl.textContent; btnEl.textContent = '🔴 말하는중...'; btnEl.classList.add('rec');
  const bar = document.getElementById('coach-bar');
  bar.textContent = `🎤 "${wordObj.w}" (${wordObj.r}) 를 2.5초 동안 또렷하게 따라 말해 보세요!`;
  bar.classList.add('show');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
    const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const doneP = new Promise(res => { rec.onstop = res; });
    rec.start();
    await new Promise(r => setTimeout(r, 2700));
    rec.stop(); await doneP;
    stream.getTracks().forEach(t => t.stop());

    btnEl.textContent = '⏳ 채점중';
    const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
    const b64 = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result.split(',')[1]); fr.readAsDataURL(blob); });

    const r = await callGeminiParts(key, [
      { text: `사용자가 ${langCode} 핵심 표현 "${wordObj.w}" (뜻: ${wordObj.k})을 따라 발음했습니다. 첨부된 음성을 듣고 발음 정확도와 억양을 평가해 JSON만 출력하세요:\n{"score":0~100정수,"tip":"따뜻하고 구체적인 한국어 발음·억양 코칭 1문장"}` },
      { inlineData: { mimeType: blob.type || 'audio/webm', data: b64 } }
    ]);
    bar.innerHTML = `<b>🎤 "${escHtml(wordObj.w)}" 발음 점수: ${Number(r.score) || 0}점!</b> ${escHtml(r.tip)}`;
    playSfx((Number(r.score) || 0) >= 75 ? 'good' : 'select');
    if ((Number(r.score) || 0) >= 75) addScore(20, '발음 코칭 성공!');
  } catch (e) {
    bar.textContent = `⚠️ 마이크 권한 또는 평가 오류: ${e.message || '권한을 허용해 주세요'}`;
  } finally {
    micBusy = false; duckMusic(false); btnEl.textContent = prevTxt; btnEl.classList.remove('rec');
  }
}

function createVocabChipsBar(words, langCode, contextSentence) {
  if (currentSpot) collectVocab(currentSpot.id, words);
  const bar = document.createElement('div'); bar.className = 'vocab-bar';
  (words || []).forEach(item => {
    const grp = document.createElement('span'); grp.className = 'v-chip-grp';
    const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'v-chip';
    chip.innerHTML = `<span class="vc-front">🃏 ${escHtml(item.w)}</span><span class="vc-back"><b>${escHtml(item.r)}</b> · ${escHtml(item.k)}</span>`;
    chip.addEventListener('click', () => {
      const fl = chip.classList.toggle('flipped'); playSfx('select');
      if (fl) speakLang(item.w, langCode);
    });
    const mic = document.createElement('button'); mic.type = 'button'; mic.className = 'v-mic'; mic.textContent = '🎤';
    mic.title = `"${item.w}" 따라 말하고 AI 발음 코칭 받기`;
    mic.addEventListener('click', () => startWordMicCoaching(item, langCode, mic));
    grp.appendChild(chip); grp.appendChild(mic); bar.appendChild(grp);
  });
  if (currentSpot) {
    const genBtn = document.createElement('button'); genBtn.type = 'button'; genBtn.className = 'v-chip ai-gen'; genBtn.textContent = '✨ AI 새 문장';
    genBtn.addEventListener('click', () => generateNewExampleSentence(genBtn, words, contextSentence));
    bar.appendChild(genBtn);
  }
  return bar;
}

function addChatBubble(who, sender, nat, rd, ko, langCode, onDone = null, speak = true, words = []) {
  const log = document.getElementById('chat-log'), wrap = document.createElement('div');
  wrap.className = `b-wrap ${who}`;
  const whoEl = document.createElement('div'); whoEl.className = 'b-who'; whoEl.textContent = sender; wrap.appendChild(whoEl);
  const bub = document.createElement('div'); bub.className = 'bubble';
  const top = document.createElement('div'); top.className = 'b-top';
  const natEl = document.createElement('div'); natEl.className = 'b-nat'; natEl.textContent = nat; top.appendChild(natEl);
  if (speak) {
    const tools = document.createElement('div'); tools.className = 'b-tools';
    const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'b-play'; pb.textContent = '🔊';
    pb.title = '보통 속도로 다시 듣기';
    pb.addEventListener('click', () => speakLang(nat, langCode));
    const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'b-play b-slow'; sb.textContent = '🐢';
    sb.title = '0.75× 느리게 다시 듣기';
    sb.addEventListener('click', () => speakLang(nat, langCode, null, null, 0.75));
    tools.appendChild(pb); tools.appendChild(sb); top.appendChild(tools);
  }
  bub.appendChild(top);
  const sub = document.createElement('div'); sub.className = 'b-sub';
  sub.innerHTML = `<div class="b-read"><span class="lbl-tag lbl-read">발음</span>${escHtml(rd)}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${escHtml(ko)}</div>`;
  bub.appendChild(sub);
  if (words && words.length) bub.appendChild(createVocabChipsBar(words, langCode, nat));
  wrap.appendChild(bub); log.appendChild(wrap); log.scrollTop = log.scrollHeight;
  if (speak) speakLang(nat, langCode, onDone); else if (onDone) onDone();
}

function showChoices(list, langCode) {
  const box = document.getElementById('chat-choices'); box.innerHTML = '';
  if (!list || !list.length) {
    const p = State.spots[currentSpot.id], rem = 3 - p.talkedNpcs.length;
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="r-nat">${rem > 0 ? `✨ 다음 현지인 만나러 가기 (남은 대화 ${rem}명)` : '🎉 3명 대화 완료! 미션 & 소원 빌러 가기!'}</span><span class="r-ko">대화 마치고 계속 탐험하기 (단어장에 자동 저장됨 📖)</span>`;
    b.onclick = closeChat; box.appendChild(b); return;
  }
  list.forEach(ch => {
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="r-nat">${escHtml(ch.nat)}</span>${ch.rd ? `<span class="r-rd">발음: ${escHtml(ch.rd)}</span>` : ''}<span class="r-ko">뜻: ${escHtml(ch.ko)}</span>`;
    b.onclick = () => {
      playSfx(ch.wrong ? 'wrong' : 'select');
      box.innerHTML = `<div style="font-size:11px;color:#ffd166;">🔊 내 대답을 말하는 중...</div>`;
      addChatBubble('me', State.nick, ch.nat, ch.rd || ch.nat, ch.ko, langCode, () => {
        if (!inChat) return;
        if (ch.action) ch.action();
        if (ch.next) runLocalNode(ch.next);
      }, ch.speak !== false, ch.words || []);
    };
    box.appendChild(b);
  });
}

function markNpcTalked(spot, idx, pts) {
  const p = State.spots[spot.id];
  if (!p.talkedNpcs.includes(idx)) {
    p.talkedNpcs.push(idx);
    addScore(pts, `${spot.npcs[idx].name} 회화 완료 (${p.talkedNpcs.length}/3)`);
    playSfx(p.talkedNpcs.length >= 3 ? 'fanfare' : 'good');
    if (p.talkedNpcs.length >= 3) {
      showToast(`🎉 ${spot.name} 현지인 3명과 모두 대화 완료! (+보너스 50점)`);
      addScore(50, '3인 올클리어!');
    }
  }
}

function runLocalNode(node) {
  const s = currentSpot, n = s.npcs[currentNpcIdx];
  document.getElementById('chat-choices').innerHTML = `<div style="font-size:11px;color:#cbd5e1;">🎙️ ${escHtml(n.name)}이(가) 말하는 중...</div>`;
  if (node === 'start') {
    addChatBubble('npc', n.name, n.greet, n.greetRd, n.greetKo, s.lang, () => {
      if (!inChat) return;
      showChoices([{ nat: n.midAsk, rd: '더 자세히 들어보기', ko: `${n.topic} 이야기 이어 듣기`, speak: false, next: 'mid' }], s.lang);
    }, true, n.words);
  } else if (node === 'mid') {
    addChatBubble('npc', n.name, n.mid, n.midRd, `${n.midKo} — [퀴즈: ${n.q}]`, s.lang, () => {
      if (!inChat) return;
      showChoices(n.opts.map(o => ({
        nat: o.nat, rd: o.rd, ko: o.ko, wrong: !o.ok, words: o.words || [],
        action: () => { if (o.ok) markNpcTalked(s, currentNpcIdx, 80); },
        next: o.ok ? 'done' : 'retry'
      })), s.lang);
    }, true, n.midWords);
  } else if (node === 'retry') {
    const o = n.opts[0];
    addChatBubble('npc', n.name, o.nat, o.rd, `아깝네요! 가장 자연스러운 표현은 "${o.ko}"예요! 함께 따라 말해볼까요?`, s.lang, () => {
      if (!inChat) return;
      showChoices([{ nat: o.nat, rd: o.rd, ko: o.ko, words: o.words || [], action: () => markNpcTalked(s, currentNpcIdx, 60), next: 'done' }], s.lang);
    }, true, o.words || []);
  } else if (node === 'done') {
    const p = State.spots[s.id];
    addChatBubble('npc', n.name, n.opts[0].nat, n.opts[0].rd, `훌륭한 표현이에요! (${s.name} 현지인 ${p.talkedNpcs.length}/3명 완료 · 단어장에 저장됐어요!)`, s.lang, () => {
      if (inChat) showChoices([], s.lang);
    }, false);
  }
}

// 6. Gemini 공용 호출기 (텍스트 + 오디오 + 비전 멀티모달 지원)
function getApiKey() { try { return localStorage.getItem(AI_KEY_STORE) || ''; } catch (e) { return ''; } }
function openAiModal() {
  playSfx('select');
  document.getElementById('ai-key-input').value = getApiKey();
  updateTtsCacheInfo();
  document.getElementById('ai-modal').classList.add('open');
}
function closeAiModal() { playSfx('close'); document.getElementById('ai-modal').classList.remove('open'); }
function saveAiKey() {
  const k = (document.getElementById('ai-key-input').value || '').trim(); if (!k) return;
  try { localStorage.setItem(AI_KEY_STORE, k); } catch (e) {}
  geminiTtsBlockedUntil = 0; playSfx('good'); closeAiModal(); refreshTitleUI(); updateTtsModeBtn();
  showToast('🤖 Gemini AI + 성우 TTS + 발음 코칭 + 엽서 + 퀴즈 모두 활성화!');
}
function clearAiKey() {
  try { localStorage.removeItem(AI_KEY_STORE); } catch (e) {}
  document.getElementById('ai-key-input').value = ''; refreshTitleUI(); updateTtsModeBtn();
  showToast('🗑️ API 키 삭제됨 (기본 무료 모드로 전환)');
}

let cachedModel = null;
async function callGeminiParts(key, parts) {
  const models = cachedModel ? [cachedModel] : ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
  for (const m of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.85 } })
    });
    if (res.ok) {
      cachedModel = m;
      const d = await res.json(), raw = d?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cl = raw.replace(/```json|```/gi, '').trim(), mt = cl.match(/\{[\s\S]*\}/);
      return JSON.parse(mt ? mt[0] : cl);
    }
  }
  throw new Error('AI 응답 실패 (API 키/한도를 확인해 주세요)');
}
function callGemini(key, prompt) { return callGeminiParts(key, [{ text: prompt }]); }

async function generateNewExampleSentence(btn, words, contextSentence) {
  if (!currentSpot || aiBusy) return;
  const s = currentSpot, key = getApiKey(), focus = (words || []).map(x => x.w).join(', ');
  if (!key) { showToast('🤖 [AI키]에 무료 Gemini 키를 넣으면 매번 새로운 고급 예문을 만들어 드려요!'); return; }
  aiBusy = true; const prev = btn.textContent; btn.textContent = '⏳ 생성중';
  try {
    const r = await callGemini(key, `당신은 ${s.langName} 고3(B1~B2) 회화 교사입니다. 어휘(${focus || contextSentence})를 활용해 새해·여행·꿈 주제의 새로운 고급 1문장을 만드세요. JSON만 출력:\n{"nat":"${s.langName} 1문장","rd":"한국어 발음","ko":"자연스러운 한국어 뜻","words":[{"w":"단어1","r":"발음","k":"뜻"},{"w":"단어2","r":"발음","k":"뜻"}]}`);
    addChatBubble('npc', `${s.npcs[currentNpcIdx].name} ✨ AI 예문`, r.nat, r.rd, r.ko, s.lang, null, true, r.words || []);
    addScore(20, '새 문장 학습!');
  } catch (e) { showToast(`⚠️ ${e.message}`); } finally { aiBusy = false; btn.textContent = prev; }
}

function toggleAiMode() {
  if (!inChat) return; if (!aiMode && !getApiKey()) { openAiModal(); return; }
  aiMode = !aiMode; playSfx('select');
  document.getElementById('ai-toggle').classList.toggle('active', aiMode);
  document.getElementById('chat-choices').style.display = aiMode ? 'none' : 'flex';
  document.getElementById('ai-bar').classList.toggle('active', aiMode);
  if (aiMode) {
    const chips = (currentSpot && COUNTRY_AI_CHIPS[currentSpot.id]) || ['2027년 계획이 뭐예요?', '이 도시 숨은 명소 알려줘!', '불꽃놀이 터뜨려줘! 🎆', '비나 눈 오게 해줘! ❄️'];
    renderAiChips(chips);
    document.getElementById('ai-input').focus();
  }
}
function renderAiChips(arr) { const w = document.getElementById('ai-chips'); w.innerHTML = ''; arr.forEach(t => { const b = document.createElement('button'); b.className = 'ai-chip'; b.textContent = t; b.onclick = () => sendAiChat(t); w.appendChild(b); }); }

async function sendAiChat(preset = null) {
  if (aiBusy || !inChat || !currentSpot) return;
  const key = getApiKey(); if (!key) { openAiModal(); return; }
  const inp = document.getElementById('ai-input'), txt = (preset || inp.value || '').trim(); if (!txt) return;
  inp.value = ''; aiBusy = true;
  addChatBubble('me', State.nick, txt, '내 질문', '현지인이 고급 모국어로 답장해요!', 'ko-KR', null, false);
  const s = currentSpot, n = s.npcs[currentNpcIdx];
  try {
    const r = await callGemini(key, `당신은 ${s.country} ${s.name}의 ${n.name}(${n.badge}, 관심사:${n.topic})입니다. 여행자 "${State.nick}"의 말("${txt}")에 ${s.langName} 고3(B1~B2) 수준 1~2문장으로 답하세요. 날씨/연출 요청 시 fx에 fireworks/snow/rain/fog/clear/none 지정.\nJSON만 출력:\n{"nat":"${s.langName} 1~2문장","rd":"한국어 발음","ko":"자연스러운 뜻","words":[{"w":"핵심단어1","r":"발음","k":"뜻"},{"w":"핵심단어2","r":"발음","k":"뜻"}],"fx":"none"}`);
    addChatBubble('npc', `${n.name} 🤖`, r.nat, r.rd, r.ko, s.lang, null, true, r.words || []);
    addScore(25, `${s.langName} AI 회화!`);
    if (r.fx && r.fx !== 'none' && typeof setSpotWeather === 'function') setSpotWeather(r.fx);
  } catch (e) { showToast(`⚠️ ${e.message}`); } finally { aiBusy = false; }
}

// 7. 국가별 단어장 + AI 맞춤 1분 미니 퀴즈 / 수능형 지문
let vocabTabId = 'kr', vocabOnlyUnmastered = false;
function openVocabModal(spotId = null) {
  playSfx('select');
  vocabTabId = spotId || (currentSpot ? currentSpot.id : selectedSpotId) || 'kr';
  document.getElementById('vocab-quiz-area').innerHTML = '';
  renderVocabModal();
  document.getElementById('vocab-modal').classList.add('open');
}
function closeVocabModal() { playSfx('close'); stopSpeech(); document.getElementById('vocab-modal').classList.remove('open'); }
function toggleVocabFilter() { vocabOnlyUnmastered = !vocabOnlyUnmastered; playSfx('select'); renderVocabModal(); }

function renderVocabModal() {
  const tabs = document.getElementById('vocab-tabs'); tabs.innerHTML = '';
  WORLD_SPOTS.forEach(s => {
    const cnt = State.vocab[s.id]?.length || 0;
    const b = document.createElement('button');
    b.className = 'vt-btn' + (s.id === vocabTabId ? ' active' : '');
    b.textContent = `${s.flag} ${s.name.slice(0, 4)} (${cnt})`;
    b.onclick = () => { vocabTabId = s.id; document.getElementById('vocab-quiz-area').innerHTML = ''; playSfx('select'); renderVocabModal(); };
    tabs.appendChild(b);
  });
  const fb = document.getElementById('vocab-filter-btn');
  if (fb) fb.textContent = vocabOnlyUnmastered ? '📌 미암기만 ON' : '📚 전체 단어';

  const spot = getSpot(vocabTabId), all = State.vocab[vocabTabId] || [];
  const items = vocabOnlyUnmastered ? all.filter(x => !x.mastered) : all;
  const listEl = document.getElementById('vocab-list'); listEl.innerHTML = '';

  if (!items.length) {
    listEl.innerHTML = `<div class="wish-item" style="text-align:center;color:#cbd5e1;">${all.length ? '🎉 이 나라 단어를 모두 외웠어요!' : `${spot.flag} ${spot.name}에서 현지인 3명과 대화하면 고급 단어·숙어가 자동으로 쌓입니다!`}</div>`;
    return;
  }
  items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'vocab-row' + (item.mastered ? ' mastered' : '');
    row.innerHTML = `<div class="vr-main"><div class="vr-w">${escHtml(item.w)}</div><div class="vr-r">${escHtml(item.r)}</div><div class="vr-k">${escHtml(item.k)}</div></div>`;
    const acts = document.createElement('div'); acts.className = 'vr-acts';
    const spBtn = document.createElement('button'); spBtn.className = 'c-sbtn'; spBtn.textContent = '🔊';
    spBtn.onclick = () => speakLang(item.w, spot.lang, null, spot.voice);
    const slBtn = document.createElement('button'); slBtn.className = 'c-sbtn'; slBtn.textContent = '🐢';
    slBtn.title = '0.75× 느리게 듣기';
    slBtn.onclick = () => speakLang(item.w, spot.lang, null, spot.voice, 0.75);
    const ckBtn = document.createElement('button'); ckBtn.className = 'c-sbtn'; ckBtn.textContent = item.mastered ? '✔ 암기됨' : '⬜ 암기';
    ckBtn.onclick = () => { item.mastered = !item.mastered; playSfx('select'); saveState(); renderVocabModal(); };
    acts.appendChild(spBtn); acts.appendChild(slBtn); acts.appendChild(ckBtn); row.appendChild(acts); listEl.appendChild(row);
  });
}

async function startVocabQuiz() {
  const spot = getSpot(vocabTabId), area = document.getElementById('vocab-quiz-area');
  let pool = (State.vocab[vocabTabId] || []).filter(x => !x.mastered);
  if (pool.length < 2) pool = State.vocab[vocabTabId] || [];
  if (pool.length < 3) {
    const fallback = [];
    spot.npcs.forEach(n => [...(n.words||[]), ...(n.midWords||[]), ...(n.opts[0]?.words||[])].forEach(w => { if (!fallback.some(x => x.w === w.w)) fallback.push(w); }));
    pool = [...pool, ...fallback].slice(0, 6);
  }
  const key = getApiKey();
  playSfx('select');

  if (key) {
    area.innerHTML = `<div class="quiz-card">🧠 AI가 ${spot.flag} ${spot.langName} 수능형 1분 지문 퀴즈를 출제 중...</div>`;
    const picked = pool.slice(0, 4).map(x => `${x.w}(${x.k})`).join(', ');
    try {
      const q = await callGemini(key, `${spot.langName} 고3 수능형 빈칸 추론 1문제를 만드세요. 다음 어휘(${picked}) 중 1개를 정답 빈칸( _____ )으로 두고 2~3문장의 짧은 2027 새해 여행 지문을 작성하세요.\nJSON만 출력:\n{"passage":"${spot.langName} 지문(빈칸 _____ 포함)","ko":"지문 한국어 해석","choices":["선지1","선지2","선지3","선지4"],"ansIdx":0,"explain":"정답 해설 1문장"}`);
      renderQuizCard(area, `🧠 AI 맞춤 수능형 지문 퀴즈 (${spot.langName})`, q.passage, q.ko, q.choices, q.ansIdx, q.explain, spot);
      return;
    } catch (e) {}
  }
  const target = pool[Math.floor(Math.random() * pool.length)];
  const wrongs = pool.filter(x => x.w !== target.w).sort(() => Math.random() - 0.5).slice(0, 3);
  const opts = [target, ...wrongs].sort(() => Math.random() - 0.5);
  const ansIdx = opts.findIndex(x => x.w === target.w);
  renderQuizCard(area, `📖 ${spot.flag} 단어장 1분 복습 퀴즈`, `다음 뜻에 알맞은 ${spot.langName} 표현은?\n"${target.k}"`, `발음 힌트: ${target.r}`, opts.map(x => x.w), ansIdx, `정답은 "${target.w}" (${target.r}) = ${target.k}!`, spot);
}

function renderQuizCard(area, title, body, sub, choices, ansIdx, explain, spot) {
  area.innerHTML = `<div class="quiz-card"><div class="qc-title">${escHtml(title)}</div><div class="qc-body">${escHtml(body)}</div><div class="qc-sub">${escHtml(sub)}</div><div class="qc-opts"></div><div class="qc-exp"></div></div>`;
  const optsBox = area.querySelector('.qc-opts'), expBox = area.querySelector('.qc-exp');
  choices.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'reply-btn'; b.textContent = `${i + 1}. ${c}`;
    b.onclick = () => {
      if (i === ansIdx) { playSfx('good'); expBox.textContent = `✅ 정답! ${explain}`; expBox.style.color = '#86efac'; addScore(30, '단어장 퀴즈 정답!'); speakLang(c, spot.lang, null, spot.voice); }
      else { playSfx('wrong'); expBox.textContent = `❌ 아깝네요! ${explain}`; expBox.style.color = '#fca5a5'; }
    };
    optsBox.appendChild(b);
  });
}

// 8. 2027 소원 세레모니 & 타임캡슐 & 🛂 여권 PNG 스탬프 카드 저장
function openWishModal() {
  if (!currentSpot) return;
  const s = currentSpot, p = State.spots[s.id];
  document.getElementById('wm-title').textContent = `${s.flag} ${s.name} · 2027년 소원 세레모니`;
  document.getElementById('wm-desc').innerHTML = `2027년 소원을 적으면 ${getApiKey() ? `<b>AI가 품격 있는 ${escHtml(s.langName)} 시적 축복문으로 번역해 낭독</b>해 드려요!` : `화려한 불꽃놀이와 함께 타임캡슐에 봉인됩니다!`}`;
  document.getElementById('wm-input').value = p.wishText || (State.wishMode === 'one' ? State.globalWish : '');
  document.getElementById('wish-modal').classList.add('open');
}
function closeWishModal() { document.getElementById('wish-modal').classList.remove('open'); }

async function confirmWishCeremony() {
  if (!currentSpot) return;
  const txt = (document.getElementById('wm-input').value || '').trim() || State.globalWish;
  const s = currentSpot, p = State.spots[s.id], isNew = !p.wished;
  p.wished = true; p.wishText = txt;
  closeWishModal();
  playSfx(s.id === 'gr' || s.id === 'kr' ? 'bell' : 'fanfare');
  if (typeof triggerSpotCeremony3D === 'function') triggerSpotCeremony3D(s.id);
  if (isNew) addScore(150, `${s.name} 2027 소원 완료!`);
  saveState(); updateHud();

  const key = getApiKey();
  if (key && s.id !== 'kr') {
    showToast(`🔮 "${txt}"을(를) 품격 있는 ${s.langName} 소원으로 번역 중...`);
    try {
      const tr = await callGemini(key, `한국어 2027 새해 소원("${txt}")을 ${s.country} ${s.name} 분위기에 어울리는 시적이고 품격 있는 ${s.langName} 1문장으로 번역하세요.\nJSON만 출력:\n{"nat":"${s.langName} 시적 번역","rd":"한국어 발음"}`);
      p.wishNative = tr.nat; p.wishRd = tr.rd; saveState();
      showToast(`✨ [${s.langName} 소원] ${tr.nat} (${tr.rd})`);
      speakLang(tr.nat, s.lang, null, s.voice);
      return;
    } catch (e) {}
  }
  p.wishNative = p.wishNative || s.npcs[2]?.opts[0]?.nat || '';
  p.wishRd = p.wishRd || s.npcs[2]?.opts[0]?.rd || '';
  saveState();
  showToast(`✨ [${s.name}] "${txt}" — 2027년 소원이 하늘에 전해졌어요!`);
}

function openCapsuleModal() {
  playSfx('select');
  const cnt = WORLD_SPOTS.filter(s => State.spots[s.id].wished).length;
  document.getElementById('cap-summary').innerHTML = `<b>${escHtml(State.nick)}</b>님의 2027 순례 · <b>${cnt}/10 소원</b> · 📖 단어 ${getTotalVocabCount()}개 · ⭐ ${State.score.toLocaleString()}점`;
  document.getElementById('cap-list').innerHTML = WORLD_SPOTS.map(s => {
    const p = State.spots[s.id];
    return `<div class="wish-item" style="border-color:${p.wished?'#4ade80':'#6b5944'};"><b>${s.flag} ${escHtml(s.name)} (${escHtml(s.langName)})</b> · 🗣️ ${p.talkedNpcs.length}/3 · ${p.wished ? '✨ 소원 완료' : '미완료'}<br><span style="color:#ffe082;">"${escHtml(p.wishText || '아직 소원을 빌지 않았어요')}"</span>${p.wishNative ? `<br><span style="font-size:11px;color:#bfe8f7;">🔮 ${escHtml(p.wishNative)} (${escHtml(p.wishRd)})</span>` : ''}</div>`;
  }).join('');
  document.getElementById('capsule-modal').classList.add('open');
}
function closeCapsuleModal() { playSfx('close'); document.getElementById('capsule-modal').classList.remove('open'); }
function copyWishReport() {
  const cnt = WORLD_SPOTS.filter(s => State.spots[s.id].wished).length;
  const txt = `🌅 [2027 세계 10대 일출 소원 투어 v3] ${State.nick}의 타임캡슐\n✨ 소원 완료: ${cnt}/10 | 📖 수집 단어: ${getTotalVocabCount()}개 | 🏆 총점: ${State.score.toLocaleString()}점\n🕯️ 대표 소원: "${State.globalWish}"\n👉 ${location.href}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => { playSfx('good'); showToast('📋 카톡 성적표 복사 완료!'); });
  else prompt('복사해서 공유해 보세요!', txt);
}

// 🛂 다운로드 가능한 「2027 세계 일출 여권」 PNG 스탬프 카드 (Canvas 100% 오프라인)
function downloadPassportCard() {
  const W = 1000, H = 1360;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // 배경 그라데이션 & 이중 금박 테두리
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0b1224'); bg.addColorStop(0.55, '#151e38'); bg.addColorStop(1, '#0e1428');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e0b35a'; ctx.lineWidth = 10; ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = 'rgba(224,179,90,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(46, 46, W - 92, H - 92);

  // 은은한 별가루
  for (let i = 0; i < 60; i++) {
    const sx = 60 + ((i * 197) % (W - 120)), sy = 60 + ((i * 131) % 340);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,224,130,0.55)' : 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(sx, sy, i % 4 === 0 ? 3 : 1.6, 0, Math.PI * 2); ctx.fill();
  }

  // 헤더
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a'; ctx.font = 'bold 24px sans-serif';
  ctx.fillText('WORLD SUNRISE PASSPORT', W / 2, 118);
  ctx.fillStyle = '#ffe082'; ctx.font = 'bold 52px sans-serif';
  ctx.fillText('🌅 2027 세계 일출 여권', W / 2, 182);

  // 여행자 정보 카드
  const wishCnt = WORLD_SPOTS.filter(s => State.spots[s.id].wished).length;
  ctx.fillStyle = 'rgba(255,224,130,0.08)';
  ctx.strokeStyle = 'rgba(224,179,90,0.55)'; ctx.lineWidth = 2;
  ctx.fillRect(86, 224, W - 172, 134); ctx.strokeRect(86, 224, W - 172, 134);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`여행자: ${State.nick}`, W / 2, 276);
  ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`✨ 소원 ${wishCnt}/10   ·   📖 단어 ${getTotalVocabCount()}개   ·   ⭐ ${State.score.toLocaleString()}점`, W / 2, 326);

  // 대표 소원 박스 (줄바꿈 지원)
  ctx.fillStyle = 'rgba(184,68,42,0.16)';
  ctx.strokeStyle = 'rgba(255,224,130,0.45)';
  ctx.fillRect(86, 384, W - 172, 108); ctx.strokeRect(86, 384, W - 172, 108);
  ctx.fillStyle = '#fde68a'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('나의 2027년 대표 소원', W / 2, 418);
  const wText = `"${State.globalWish}"`;
  ctx.fillStyle = '#fff8e7'; ctx.font = 'bold 24px sans-serif';
  const maxW = W - 220;
  if (ctx.measureText(wText).width <= maxW) {
    ctx.fillText(wText, W / 2, 462);
  } else {
    const mid = Math.ceil(wText.length / 2);
    ctx.fillText(wText.slice(0, mid), W / 2, 450);
    ctx.fillText(wText.slice(mid), W / 2, 478);
  }

  // 10개국 스탬프 (2열 × 5행)
  const stampColors = ['#f97316','#60a5fa','#22c55e','#f43f5e','#38bdf8','#c084fc','#0ea5e9','#fb923c','#f472b6','#14b8a6'];
  WORLD_SPOTS.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = col === 0 ? 295 : 705;
    const cy = 592 + row * 136;
    const p = State.spots[s.id];
    const wished = !!p.wished;
    const visited = wished || p.talkedNpcs.length > 0 || p.mission;
    const sc = stampColors[i % stampColors.length];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.04);

    // 외곽 라운드 박스/스탬프
    ctx.fillStyle = wished ? 'rgba(74,222,128,0.12)' : (visited ? 'rgba(251,191,36,0.08)' : 'rgba(148,163,184,0.04)');
    ctx.strokeStyle = wished ? sc : (visited ? '#fbbf24' : 'rgba(148,163,184,0.32)');
    ctx.lineWidth = wished ? 4 : 2.5;
    if (!wished) ctx.setLineDash([8, 6]);
    ctx.fillRect(-165, -52, 330, 104);
    ctx.strokeRect(-165, -52, 330, 104);
    ctx.setLineDash([]);

    // 스탬프 원형 도장
    ctx.beginPath(); ctx.arc(-108, 0, 34, 0, Math.PI * 2);
    ctx.strokeStyle = wished ? sc : 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 3; ctx.stroke();
    ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = visited ? 1 : 0.35;
    ctx.fillText(s.flag, -108, 2);

    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = visited ? '#ffffff' : '#64748b';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(s.name, -58, -8);

    ctx.fillStyle = wished ? '#86efac' : (visited ? '#fde68a' : '#64748b');
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(wished ? `✔ 소원 완료 · 🗣️ ${p.talkedNpcs.length}/3` : (visited ? `여행중 · 🗣️ ${p.talkedNpcs.length}/3` : '미방문'), -58, 24);
    ctx.restore();
  });

  // 푸터
  const now = new Date();
  const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8'; ctx.font = '18px sans-serif';
  ctx.fillText(`발급일 ${dateStr}  ·  WISH 2027 세계 10대 일출 소원 투어`, W / 2, H - 72);

  const safeNick = (State.nick || 'traveler').replace(/[^\w가-힣-]/g, '_');
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `wish2027_passport_${safeNick}.png`;
  a.click();
  playSfx('fanfare');
  showToast('🛂 「2027 세계 일출 여권」 이미지가 저장되었어요!');
}

// 9. 3D 사진 찍기 → AI Vision 현지어 여행 엽서
let lastPostcardDataUrl = '';
async function captureWorldPostcard() {
  if (!currentSpot || typeof renderer === 'undefined' || !renderer) return;
  triggerFlash();
  renderer.render(scene, camera);
  lastPostcardDataUrl = renderer.domElement.toDataURL('image/jpeg', 0.85);
  const s = currentSpot;
  document.getElementById('pc-img').src = lastPostcardDataUrl;
  document.getElementById('pc-title').textContent = `📸 ${s.flag} ${s.name} 2027 여행 엽서`;
  const capEl = document.getElementById('pc-caption');
  document.getElementById('postcard-modal').classList.add('open');

  const key = getApiKey();
  if (!key) {
    const sample = s.npcs[0].opts[0];
    capEl.innerHTML = `<div style="font-size:14px;color:#fff;font-weight:700;">${escHtml(sample.nat)}</div><div style="font-size:11px;color:#ffd166;margin-top:4px;">${escHtml(sample.rd)}</div><div style="font-size:11.5px;color:#bfe8f7;margin-top:4px;">${escHtml(sample.ko)}</div><div style="font-size:10px;color:#94a3b8;margin-top:6px;">💡 [🤖 AI키]를 등록하면 AI가 방금 찍은 3D 풍경을 직접 보고 맞춤 엽서를 써줘요!</div>`;
    return;
  }
  capEl.textContent = '🎨 AI가 방금 찍은 3D 풍경과 날씨를 감상하며 현지어 엽서를 쓰는 중...';
  try {
    const b64 = lastPostcardDataUrl.split(',')[1];
    const r = await callGeminiParts(key, [
      { text: `첨부한 3D 여행 사진(${s.country} ${s.name}, 분위기: ${s.weatherTag})을 직접 보고, 여행자 "${State.nick}"의 2027 새해 감성 엽서 캡션 1~2문장을 ${s.langName} 고3(B1~B2) 수준으로 작성하세요.\nJSON만 출력:\n{"nat":"${s.langName} 엽서 문구","rd":"한국어 발음","ko":"한국어 번역","words":[{"w":"핵심어휘1","r":"발음","k":"뜻"},{"w":"핵심어휘2","r":"발음","k":"뜻"}]}` },
      { inlineData: { mimeType: 'image/jpeg', data: b64 } }
    ]);
    collectVocab(s.id, r.words || []);
    capEl.innerHTML = `<div style="font-size:14.5px;color:#fff;font-weight:700;">${escHtml(r.nat)}</div><div style="font-size:11px;color:#ffd166;margin-top:4px;">${escHtml(r.rd)}</div><div style="font-size:11.5px;color:#bfe8f7;margin-top:4px;">${escHtml(r.ko)}</div>`;
    addScore(30, 'AI 여행 엽서!');
    speakLang(r.nat, s.lang, null, s.voice);
  } catch (e) {
    capEl.textContent = `⚠️ 엽서 작성 오류: ${e.message}`;
  }
}
function closePostcardModal() { document.getElementById('postcard-modal').classList.remove('open'); }
function downloadPostcard() {
  if (!lastPostcardDataUrl || !currentSpot) return;
  const a = document.createElement('a'); a.href = lastPostcardDataUrl; a.download = `wish2027_${currentSpot.id}.jpg`; a.click();
  playSfx('good'); showToast('💾 3D 여행 엽서 사진이 저장되었어요!');
}

window.addEventListener('DOMContentLoaded', loadState);
