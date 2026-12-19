/* SoundForge FX — app logic (no frameworks). */
(() => {
  "use strict";
  const CFG = window.SOUNDFORGE_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ════════════════════════════════════════════════════ i18n
  const I18N = {
    ar: {
      tab_library: "المكتبة", tab_generator: "المولّد", hero_title: "مؤثرات صوتية", hero_free: "مجانية",
      stat_sounds: "مؤثر", search_ph: "ابحث: ووش، بوم، ضحك، whoosh…", all: "الكل",
      no_results: "ما لقينا شي. جرّب كلمة ثانية أو افتح المولّد وسوّي صوتك.",
      results: (n) => `${n} نتيجة`, edit: "تعديل", play: "تشغيل", stop: "إيقاف", mutate: "تنويع",
      gen_title: "مولّد المؤثرات", gen_sub: "اختار نوع، اضغط، وكل مرة يطلعلك صوت جديد. عدّله وحمّله.",
      preview: "استماع", reset: "إعادة ضبط", trim_hint: "اسحب الحواف للقص",
      volume: "مستوى الصوت", speed: "السرعة", pitch: "النغمة", fade_in: "ظهور تدريجي", fade_out: "اختفاء تدريجي",
      reverse: "عكس", echo: "صدى", reverb: "قاعة", phone: "صوت هاتف", bass: "باس قوي", robot: "روبوت",
      wave: "شكل الموجة", f0: "التردد البداية", f1: "التردد النهاية", dur: "المدة", attack: "الهجوم",
      sustain: "الاستمرار", vib_depth: "اهتزاز النغمة", vib_rate: "سرعة الاهتزاز", arp: "قفزة نغمية",
      lpf: "النعومة (فلتر)", crush: "8-بت", downloading: "جاري التحميل…", copied: "انسخ الرابط ✓",
      ad: "مساحة إعلانية", rendering: "جاري التجهيز…", share: "مشاركة",
      presets: { coin: "عملة", laser: "ليزر", explosion: "انفجار", powerup: "طاقة", hit: "ضربة", jump: "قفزة",
        blip: "بليب", whoosh: "ووش", boom: "بوم", notify: "إشعار", alien: "فضائي", random: "عشوائي" },
      waves: { square: "مربع", sawtooth: "منشار", sine: "ناعم", triangle: "مثلث", noise: "تشويش" },
    },
    en: {
      tab_library: "Library", tab_generator: "Generator", hero_title: "Free", hero_free: "Sound Effects",
      stat_sounds: "sounds", search_ph: "Search: whoosh, boom, laugh, click…", all: "All",
      no_results: "Nothing found. Try another word or make your own in the Generator.",
      results: (n) => `${n} results`, edit: "Edit", play: "Play", stop: "Stop", mutate: "Mutate",
      gen_title: "Sound Generator", gen_sub: "Pick a type and tap — every tap makes a new sound. Tweak it and download.",
      preview: "Preview", reset: "Reset", trim_hint: "Drag the edges to trim",
      volume: "Volume", speed: "Speed", pitch: "Pitch", fade_in: "Fade in", fade_out: "Fade out",
      reverse: "Reverse", echo: "Echo", reverb: "Hall", phone: "Phone", bass: "Bass boost", robot: "Robot",
      wave: "Waveform", f0: "Start frequency", f1: "End frequency", dur: "Length", attack: "Attack",
      sustain: "Sustain", vib_depth: "Vibrato depth", vib_rate: "Vibrato speed", arp: "Pitch jump",
      lpf: "Softness (filter)", crush: "8-bit", downloading: "Downloading…", copied: "Link copied ✓",
      ad: "Ad space", rendering: "Rendering…", share: "Share",
      presets: { coin: "Coin", laser: "Laser", explosion: "Explosion", powerup: "Power-up", hit: "Hit", jump: "Jump",
        blip: "Blip", whoosh: "Whoosh", boom: "Boom", notify: "Notify", alien: "Alien", random: "Random" },
      waves: { square: "Square", sawtooth: "Saw", sine: "Sine", triangle: "Triangle", noise: "Noise" },
    },
  };
  let lang = localStorage.getItem("sf_lang") || CFG.defaultLanguage || "ar";
  const T = (k, ...a) => { const v = I18N[lang][k]; return typeof v === "function" ? v(...a) : (v ?? k); };

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = lang === "ar" ? "EN" : "عربي";
    $$("[data-i18n]").forEach((el) => { el.textContent = T(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = T(el.dataset.i18nPh); });
    const tx = (CFG.texts || {})[lang] || {};
    $("#tagline").textContent = tx.tagline || "";
    $("#license").textContent = tx.license || "";
    const ann = (CFG.announcement || {})[lang];
    $("#announce").hidden = !ann;
    if (ann) $("#announce").textContent = ann;
  }

  // ════════════════════════════════════════════════════ search helpers
  const norm = (s) => (s || "").toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
  const SYN = {
    "ووش": "whoosh swoosh swish", "سويش": "swish whoosh", "بوم": "boom", "ضربه": "hit impact punch slam",
    "ضحك": "laugh funny meme", "مضحك": "funny meme cartoon", "ميمز": "meme", "ميم": "meme", "انتقال": "transition whoosh",
    "انتقالات": "transition", "رعب": "horror scary", "مخيف": "horror creepy scary", "مطر": "rain", "تصفيق": "applause clap",
    "ليزر": "laser", "انفجار": "explosion", "فلوس": "cash money coin", "كليك": "click", "نقره": "click tap",
    "كتابه": "typing keyboard", "كيبورد": "keyboard typing", "اشعار": "notification alert", "رساله": "message",
    "سحر": "magic sparkle", "لمعه": "sparkle shine", "لعبه": "8bit game", "العاب": "8bit game", "فوز": "win victory",
    "خساره": "fail lose", "فشل": "fail", "قلب": "heart heartbeat", "ساعه": "clock", "باب": "door", "سياره": "car traffic",
    "موبايل": "phone", "هاتف": "phone", "روبوت": "robot", "بحر": "ocean sea", "نار": "fire", "ريح": "wind", "هواء": "wind air",
    "عصافير": "birds", "طيور": "birds", "قطه": "cat", "صح": "correct right", "غلط": "wrong error", "خطا": "error wrong",
    "تشويق": "suspense tension", "توتر": "tension suspense", "دراما": "dramatic", "صدمه": "shock", "طبول": "drum",
    "جرس": "bell ding", "دينغ": "ding", "بوب": "pop", "فقاعه": "bubble", "زوم": "zoom", "قلتش": "glitch", "سيف": "sword",
    "لكمه": "punch", "زجاج": "glass", "صفاره": "whistle siren", "انذار": "alarm siren", "منبه": "alarm clock",
    "احتفال": "celebration party", "حفله": "party", "العاب ناريه": "fireworks", "شبح": "ghost", "فضاء": "space sci-fi ufo",
  };

  // ════════════════════════════════════════════════════ state
  let DATA = { categories: [], sounds: [] };
  let cat = "all";
  let query = "";
  const byId = {};

  // ════════════════════════════════════════════════════ ads
  const ads = CFG.ads || {};
  const adsOn = !!(ads.enabled && ads.client);
  if (adsOn) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ads.client)}`;
    s.crossOrigin = "anonymous";
    document.head.appendChild(s);
  }
  function fillAd(el) {
    if (el.dataset.filled) return;
    el.dataset.filled = "1";
    const name = el.dataset.ad;
    const slot = (ads.slots || {})[name];
    el.innerHTML = "";
    if (adsOn && slot) {
      const ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.dataset.adClient = ads.client;
      ins.dataset.adSlot = slot;
      ins.dataset.adFormat = "auto";
      ins.dataset.fullWidthResponsive = "true";
      el.appendChild(ins);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ignore */ }
    } else if (ads.enabled && ads.showPlaceholders) {
      el.innerHTML = `<div class="ad-ph">${T("ad")} · ${name}</div>`;
    }
  }

  if (CFG.analyticsId) {
    const g = document.createElement("script");
    g.async = true;
    g.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(CFG.analyticsId)}`;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CFG.analyticsId);
  }
  const track = (name, params) => { try { window.gtag && window.gtag("event", name, params); } catch (e) { /* ignore */ } };

  // ════════════════════════════════════════════════════ library
  const label = (o) => (lang === "ar" ? o.ar : o.en);
  const fmtDur = (d) => (d < 0.1 ? d.toFixed(2) : d < 10 ? d.toFixed(1) : Math.round(d)) + (lang === "ar" ? " ث" : "s");

  function renderChips() {
    const chips = $("#chips");
    const all = [{ id: "all", ar: T("all"), en: T("all"), emoji: "🎧", count: DATA.sounds.length }, ...DATA.categories];
    chips.innerHTML = all.map((c) =>
      `<button class="chip${c.id === cat ? " active" : ""}" data-cat="${c.id}">${c.emoji} ${c.id === "all" ? T("all") : label(c)}<small>${c.count}</small></button>`).join("");
  }

  function matches(s) {
    if (cat !== "all" && s.cat !== cat) return false;
    if (!query) return true;
    const c = byCat[s.cat] || {};
    const hay = norm(`${s.ar} ${s.en} ${s.tags} ${c.ar} ${c.en} ${s.id.replace(/_/g, " ")}`);
    return norm(query).split(/\s+/).filter(Boolean).every((tok) => {
      const alts = [tok, ...(SYN[tok] || "").split(" ").filter(Boolean)];
      return alts.some((a) => hay.includes(a));
    });
  }
  const byCat = {};

  let io;
  function renderList() {
    stopPlayback();
    const items = DATA.sounds.filter(matches);
    const list = $("#list");
    $("#empty").hidden = items.length > 0;
    $("#resultInfo").textContent = query || cat !== "all" ? T("results", items.length) : "";
    const every = Math.max(4, ads.feedEvery || 12);
    let html = "";
    let feedCount = 0;
    items.forEach((s, i) => {
      html += cardHTML(s);
      if ((i + 1) % every === 0 && i < items.length - 1 && feedCount < 6) {
        html += `<div class="ad-slot" data-ad="feed"></div>`;
        feedCount++;
      }
    });
    list.innerHTML = html;
    $$(".ad-slot", list).forEach(fillAd);
    if (io) io.disconnect();
    io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { drawCardWave(en.target); io.unobserve(en.target); }
    }), { rootMargin: "200px" });
    $$("canvas.wave", list).forEach((c) => io.observe(c));
  }

  function cardHTML(s) {
    const c = byCat[s.cat] || {};
    const base = `SoundForge-${s.id}`;
    return `<article class="card" id="s-${s.id}" data-id="${s.id}">
      <button class="play" data-act="play" aria-label="${T("play")}">${s.emoji}<span class="ic">▶</span></button>
      <div class="meta"><span class="name">${label(s)}</span><span class="sub">${c.emoji || ""} ${fmtDur(s.dur)}</span></div>
      <div class="row2">
        <canvas class="wave" data-id="${s.id}" height="34"></canvas>
        <a class="mini" href="sounds/mp3/${s.id}.mp3" download="${base}.mp3" data-act="dl" data-fmt="mp3">MP3</a>
        <a class="mini" href="sounds/wav/${s.id}.wav" download="${base}.wav" data-act="dl" data-fmt="wav">WAV</a>
        <button class="mini edit" data-act="edit" aria-label="${T("edit")}">✂</button>
      </div>
    </article>`;
  }

  function drawPeaks(canvas, peaks, progress = -1, colors) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 200, h = canvas.clientHeight || 34;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const n = peaks.length, bw = w / n;
    const [c1, c2, dim] = colors || ["#22d3ee", "#a78bfa", "#33334f"];
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, c1); grad.addColorStop(1, c2);
    for (let i = 0; i < n; i++) {
      const v = Math.max(0.04, Math.pow(peaks[i], 0.7));
      const bh = v * (h - 4);
      g.fillStyle = progress >= 0 && i / n <= progress ? grad : (progress >= 0 ? dim : grad);
      g.globalAlpha = progress >= 0 ? 1 : 0.85;
      const x = i * bw + bw * 0.18;
      roundRect(g, x, (h - bh) / 2, Math.max(1, bw * 0.64), bh, Math.min(2, bw * 0.3));
    }
    g.globalAlpha = 1;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill();
  }
  function drawCardWave(canvas, progress = -1) {
    const s = byId[canvas.dataset.id];
    if (s) drawPeaks(canvas, s.peaks, progress);
  }

  // ── playback (one at a time)
  const audio = new Audio();
  audio.preload = "auto";
  let playingId = null, raf = 0;
  function play(id, at = 0) {
    if (playingId === id && !audio.paused && at === 0) { stopPlayback(); return; }
    stopPlayback();
    playingId = id;
    audio.src = `sounds/mp3/${id}.mp3`;
    audio.currentTime = 0;
    const card = $(`#s-${CSS.escape(id)}`);
    card && card.classList.add("playing");
    if (card) $(".ic", card).textContent = "■";
    audio.addEventListener("loadedmetadata", () => { if (at > 0) audio.currentTime = at * audio.duration; }, { once: true });
    audio.play().catch(() => {});
    track("play_sound", { sound_id: id });
    tick();
  }
  function tick() {
    cancelAnimationFrame(raf);
    const card = playingId && $(`#s-${CSS.escape(playingId)}`);
    if (card && audio.duration) drawCardWave($("canvas.wave", card), audio.currentTime / audio.duration);
    if (!audio.paused) raf = requestAnimationFrame(tick);
  }
  function stopPlayback() {
    cancelAnimationFrame(raf);
    if (playingId) {
      const card = $(`#s-${CSS.escape(playingId)}`);
      if (card) { card.classList.remove("playing"); $(".ic", card).textContent = "▶"; drawCardWave($("canvas.wave", card)); }
    }
    audio.pause();
    playingId = null;
  }
  audio.addEventListener("ended", stopPlayback);

  // ════════════════════════════════════════════════════ audio utils
  let actx;
  const ctx = () => (actx = actx || new (window.AudioContext || window.webkitAudioContext)());
  const bufCache = {};
  async function loadBuffer(id) {
    if (bufCache[id]) return bufCache[id];
    const res = await fetch(`sounds/wav/${id}.wav`);
    const ab = await res.arrayBuffer();
    bufCache[id] = await ctx().decodeAudioData(ab);
    return bufCache[id];
  }
  function bufferPeaks(buf, n = 160, from = 0, to = 1) {
    const d = buf.getChannelData(0), d2 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : d;
    const a = Math.floor(from * d.length), b = Math.floor(to * d.length);
    const out = [], step = Math.max(1, (b - a) / n);
    let mx = 1e-9;
    for (let i = 0; i < n; i++) {
      let p = 0;
      const s = Math.floor(a + i * step), e = Math.min(b, Math.floor(a + (i + 1) * step));
      for (let j = s; j < e; j += 4) { const v = Math.max(Math.abs(d[j]), Math.abs(d2[j])); if (v > p) p = v; }
      out.push(p); if (p > mx) mx = p;
    }
    return out.map((v) => v / mx);
  }
  function encodeWAV(buf) {
    const ch = buf.numberOfChannels, sr = buf.sampleRate, len = buf.length;
    const dv = new DataView(new ArrayBuffer(44 + len * ch * 2));
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, "RIFF"); dv.setUint32(4, 36 + len * ch * 2, true); ws(8, "WAVE"); ws(12, "fmt ");
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true); dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); ws(36, "data");
    dv.setUint32(40, len * ch * 2, true);
    const chans = [...Array(ch)].map((_, c) => buf.getChannelData(c));
    let o = 44;
    for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) {
      const v = Math.max(-1, Math.min(1, chans[c][i]));
      dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
    }
    return new Blob([dv], { type: "audio/wav" });
  }
  function encodeMP3(buf) {
    if (!window.lamejs) return null;
    const sr = buf.sampleRate, ch = Math.min(2, buf.numberOfChannels);
    const enc = new lamejs.Mp3Encoder(ch, sr, 192);
    const toI16 = (f) => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) { const v = Math.max(-1, Math.min(1, f[i])); o[i] = v < 0 ? v * 0x8000 : v * 0x7fff; } return o; };
    const L = toI16(buf.getChannelData(0)), R = ch > 1 ? toI16(buf.getChannelData(1)) : null;
    const parts = [];
    for (let i = 0; i < L.length; i += 1152) {
      const out = R ? enc.encodeBuffer(L.subarray(i, i + 1152), R.subarray(i, i + 1152)) : enc.encodeBuffer(L.subarray(i, i + 1152));
      if (out.length) parts.push(out);
    }
    const end = enc.flush();
    if (end.length) parts.push(end);
    return new Blob(parts, { type: "audio/mpeg" });
  }
  function saveBlob(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function makeIR(c, seconds = 2.0, decay = 3.0) {
    const len = Math.floor(c.sampleRate * seconds), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return ir;
  }
  function trimSilence(buf, c) {
    const thr = 0.0008;
    let end = buf.length - 1;
    outer: for (; end > 0; end--) for (let ch = 0; ch < buf.numberOfChannels; ch++) if (Math.abs(buf.getChannelData(ch)[end]) > thr) break outer;
    end = Math.min(buf.length, end + Math.floor(buf.sampleRate * 0.03));
    if (end >= buf.length - 1) return buf;
    const out = c.createBuffer(buf.numberOfChannels, Math.max(1, end), buf.sampleRate);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) out.getChannelData(ch).set(buf.getChannelData(ch).subarray(0, end));
    return out;
  }
  function normalize(buf, peakDb = -1) {
    let p = 0;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > p) p = v; } }
    if (p < 1e-6) return buf;
    const g = Math.pow(10, peakDb / 20) / p;
    if (g >= 1 && p <= 1) return buf;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= g; }
    return buf;
  }
  /** Granular pitch shift keeping duration (good enough for short effects). */
  function pitchShift(buf, semis, c) {
    if (!semis) return buf;
    const ratio = Math.pow(2, semis / 12), sr = buf.sampleRate;
    const grain = Math.floor(sr * 0.06), hop = Math.floor(grain / 4);
    const out = c.createBuffer(buf.numberOfChannels, buf.length, sr);
    const win = new Float32Array(grain).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (grain - 1)));
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const src = buf.getChannelData(ch), dst = out.getChannelData(ch), norm = new Float32Array(buf.length);
      for (let pos = 0; pos < buf.length; pos += hop) {
        for (let i = 0; i < grain; i++) {
          const o = pos + i; if (o >= buf.length) break;
          const sp = pos + i * ratio, k = Math.floor(sp), f = sp - k;
          const v = k + 1 < src.length ? src[k] * (1 - f) + src[k + 1] * f : 0;
          dst[o] += v * win[i]; norm[o] += win[i];
        }
      }
      for (let i = 0; i < dst.length; i++) if (norm[i] > 1e-3) dst[i] /= norm[i];
    }
    return out;
  }

  // shared playback of rendered buffers
  let curSrc = null;
  function playBuffer(buf, onEnd) {
    stopBuffer();
    const c = ctx();
    if (c.state === "suspended") c.resume();
    const s = c.createBufferSource();
    s.buffer = buf; s.connect(c.destination); s.start();
    s.onended = () => { if (curSrc === s) { curSrc = null; onEnd && onEnd(); } };
    curSrc = s;
    return { startTime: c.currentTime, duration: buf.duration };
  }
  function stopBuffer() { if (curSrc) { try { curSrc.onended = null; curSrc.stop(); } catch (e) { /* ignore */ } curSrc = null; } }

  // ── generic control builder
  function buildControls(host, defs, state, onChange) {
    host.innerHTML = "";
    const toggles = defs.filter((d) => d.type === "toggle");
    defs.filter((d) => d.type !== "toggle").forEach((d) => {
      const wrap = document.createElement("div");
      wrap.className = "ctl";
      if (d.type === "seg") {
        wrap.innerHTML = `<label>${T(d.key)}</label><div class="seg">${d.options.map((o) => `<button data-v="${o}" class="${state[d.key] === o ? "on" : ""}">${d.labels ? d.labels(o) : o}</button>`).join("")}</div>`;
        wrap.querySelectorAll("button").forEach((b) => b.onclick = () => {
          state[d.key] = b.dataset.v; wrap.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); onChange(d.key);
        });
      } else {
        const toUI = d.log ? (v) => Math.log(v) : (v) => v, fromUI = d.log ? (v) => Math.exp(v) : (v) => v;
        wrap.innerHTML = `<label>${T(d.key)}<output></output></label><input type="range" min="${toUI(d.min)}" max="${toUI(d.max)}" step="${d.log ? 0.001 : d.step}">`;
        const inp = $("input", wrap), out = $("output", wrap);
        const sync = () => {
          const v = state[d.key];
          inp.value = toUI(v); out.textContent = d.fmt ? d.fmt(v) : v;
          inp.style.setProperty("--p", `${((toUI(v) - toUI(d.min)) / (toUI(d.max) - toUI(d.min))) * 100}%`);
        };
        inp.oninput = () => { state[d.key] = d.log ? fromUI(+inp.value) : +inp.value; sync(); onChange(d.key, true); };
        inp.onchange = () => onChange(d.key, false);
        wrap.sync = sync; sync();
      }
      host.appendChild(wrap);
    });
    if (toggles.length) {
      const wrap = document.createElement("div");
      wrap.className = "ctl toggles";
      toggles.forEach((d) => {
        const b = document.createElement("button");
        b.className = "tg" + (state[d.key] ? " on" : "");
        b.textContent = T(d.key);
        b.onclick = () => { state[d.key] = !state[d.key]; b.classList.toggle("on", state[d.key]); onChange(d.key); };
        wrap.appendChild(b);
      });
      host.appendChild(wrap);
    }
    return () => $$(".ctl", host).forEach((w) => w.sync && w.sync());
  }

  // ════════════════════════════════════════════════════ studio
  const ST_DEFAULT = { volume: 1, speed: 1, pitch: 0, fade_in: 0, fade_out: 0, reverse: false, echo: false, reverb: false, phone: false, bass: false, robot: false };
  const studio = { id: null, buf: null, a: 0, b: 1, st: { ...ST_DEFAULT }, rendered: null, dirty: true, peaks: [] };
  const ST_DEFS = [
    { key: "volume", min: 0, max: 2, step: 0.01, fmt: (v) => Math.round(v * 100) + "%" },
    { key: "speed", min: 0.5, max: 2, step: 0.05, fmt: (v) => v.toFixed(2) + "x" },
    { key: "pitch", min: -12, max: 12, step: 1, fmt: (v) => (v > 0 ? "+" : "") + v },
    { key: "fade_in", min: 0, max: 2, step: 0.05, fmt: (v) => v.toFixed(2) + "s" },
    { key: "fade_out", min: 0, max: 2, step: 0.05, fmt: (v) => v.toFixed(2) + "s" },
    { key: "reverse", type: "toggle" }, { key: "echo", type: "toggle" }, { key: "reverb", type: "toggle" },
    { key: "phone", type: "toggle" }, { key: "bass", type: "toggle" }, { key: "robot", type: "toggle" },
  ];
  let stSync = () => {};

  async function openStudio(id) {
    const s = byId[id];
    if (!s) return;
    stopPlayback();
    studio.id = id; studio.a = 0; studio.b = 1; studio.st = { ...ST_DEFAULT }; studio.dirty = true;
    $("#stEmoji").textContent = s.emoji;
    $("#stName").textContent = label(s);
    $("#studio").hidden = false;
    document.body.style.overflow = "hidden";
    stSync = buildControls($("#stControls"), ST_DEFS, studio.st, () => { studio.dirty = true; });
    $$("#studio .ad-slot").forEach(fillAd);
    studio.buf = null;
    studio.peaks = s.peaks;
    drawStudio();
    studio.buf = await loadBuffer(id);
    studio.peaks = bufferPeaks(studio.buf, 180);
    drawStudio();
    track("open_studio", { sound_id: id });
  }
  function closeStudio() {
    stopBuffer();
    $("#studio").hidden = true;
    document.body.style.overflow = "";
  }
  function drawStudio(progress = -1) {
    const cv = $("#stWave");
    drawPeaks(cv, studio.peaks, -1, ["#22d3ee", "#f472b6"]);
    const w = cv.clientWidth;
    $(".trim-shade.left").style.width = studio.a * w + "px";
    $(".trim-shade.right").style.width = (1 - studio.b) * w + "px";
    $(".handle.left").style.left = studio.a * w + "px";
    $(".handle.right").style.left = studio.b * w + "px";
    const dur = studio.buf ? studio.buf.duration : (byId[studio.id] || {}).dur || 0;
    $("#stTrim").textContent = `${(studio.a * dur).toFixed(2)}s – ${(studio.b * dur).toFixed(2)}s`;
    const pl = $(".trim-play");
    pl.style.display = progress >= 0 ? "block" : "none";
    if (progress >= 0) pl.style.left = (studio.a + (studio.b - studio.a) * progress) * w + "px";
  }
  // trim handles
  (() => {
    const box = $(".trim");
    let drag = null;
    const pos = (e) => { const r = box.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
    box.addEventListener("pointerdown", (e) => {
      const h = e.target.dataset.h;
      const p = pos(e);
      drag = h || (Math.abs(p - studio.a) < Math.abs(p - studio.b) ? "l" : "r");
      box.setPointerCapture(e.pointerId);
      move(e);
    });
    const move = (e) => {
      if (!drag) return;
      const p = pos(e);
      if (drag === "l") studio.a = Math.min(p, studio.b - 0.02); else studio.b = Math.max(p, studio.a + 0.02);
      studio.dirty = true; drawStudio();
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", () => { drag = null; });
    box.addEventListener("pointercancel", () => { drag = null; });
  })();

  async function renderStudio() {
    if (!studio.buf) studio.buf = await loadBuffer(studio.id);
    if (!studio.dirty && studio.rendered) return studio.rendered;
    const c0 = ctx(), src = studio.buf, sr = src.sampleRate, st = studio.st;
    const a = Math.floor(studio.a * src.length), b = Math.max(a + 1, Math.floor(studio.b * src.length));
    let slice = c0.createBuffer(src.numberOfChannels, b - a, sr);
    for (let ch = 0; ch < src.numberOfChannels; ch++) {
      const d = src.getChannelData(ch).subarray(a, b);
      const o = slice.getChannelData(ch);
      if (st.reverse) for (let i = 0; i < d.length; i++) o[i] = d[d.length - 1 - i]; else o.set(d);
    }
    slice = pitchShift(slice, st.pitch, c0);
    const body = slice.duration / st.speed;
    const tail = (st.echo ? 1.6 : 0) + (st.reverb ? 2.2 : 0);
    const oc = new OfflineAudioContext(2, Math.ceil((body + tail + 0.05) * sr), sr);
    const s = oc.createBufferSource();
    s.buffer = slice; s.playbackRate.value = st.speed;
    let node = s;
    const chain = (n) => { node.connect(n); node = n; };
    if (st.phone) {
      const h = oc.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 500; chain(h);
      const l = oc.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 3200; chain(l);
      const ws = oc.createWaveShaper(); ws.curve = new Float32Array(256).map((_, i) => Math.tanh(((i / 128) - 1) * 3)); chain(ws);
    }
    if (st.bass) { const sh = oc.createBiquadFilter(); sh.type = "lowshelf"; sh.frequency.value = 140; sh.gain.value = 9; chain(sh); }
    if (st.robot) {
      const rm = oc.createGain(); rm.gain.value = 0;
      const lfo = oc.createOscillator(); lfo.frequency.value = 55; lfo.connect(rm.gain); lfo.start();
      chain(rm);
    }
    const g = oc.createGain();
    const v = st.volume;
    g.gain.setValueAtTime(st.fade_in > 0 ? 0 : v, 0);
    if (st.fade_in > 0) g.gain.linearRampToValueAtTime(v, Math.min(body, st.fade_in));
    if (st.fade_out > 0) { g.gain.setValueAtTime(v, Math.max(0, body - st.fade_out)); g.gain.linearRampToValueAtTime(0, body); }
    chain(g);
    g.connect(oc.destination);
    if (st.echo) {
      const d = oc.createDelay(2); d.delayTime.value = 0.26;
      const fb = oc.createGain(); fb.gain.value = 0.38;
      const wet = oc.createGain(); wet.gain.value = 0.45;
      g.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(oc.destination);
    }
    if (st.reverb) {
      const cv = oc.createConvolver(); cv.buffer = makeIR(oc, 2.2, 3.2);
      const wet = oc.createGain(); wet.gain.value = 0.35;
      g.connect(cv); cv.connect(wet); wet.connect(oc.destination);
    }
    s.start(0);
    let out = await oc.startRendering();
    out = normalize(trimSilence(out, c0), -1);
    studio.rendered = out; studio.dirty = false;
    return out;
  }
  let stRaf = 0;
  async function studioPlay() {
    if (curSrc) { stopBuffer(); drawStudio(); $("#stPlay").innerHTML = `▶ <b>${T("preview")}</b>`; return; }
    const buf = await renderStudio();
    const info = playBuffer(buf, () => { cancelAnimationFrame(stRaf); drawStudio(); $("#stPlay").innerHTML = `▶ <b>${T("preview")}</b>`; });
    $("#stPlay").innerHTML = `■ <b>${T("stop")}</b>`;
    const loop = () => {
      const p = (ctx().currentTime - info.startTime) / info.duration;
      if (p <= 1 && curSrc) { drawStudio(p); stRaf = requestAnimationFrame(loop); }
    };
    loop();
  }
  async function studioDownload(fmt) {
    toast(T("rendering"));
    const buf = await renderStudio();
    const blob = fmt === "mp3" ? encodeMP3(buf) : encodeWAV(buf);
    if (!blob) return;
    saveBlob(blob, `SoundForge-${studio.id}-edit.${fmt}`);
    track("download_edit", { sound_id: studio.id, format: fmt });
  }

  // ════════════════════════════════════════════════════ generator
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const GEN_PRESETS = {
    coin: { e: "🪙", f: () => ({ wave: pick(["square", "triangle"]), f0: rnd(700, 1300), f1: 0, dur: rnd(0.25, 0.45), attack: 0, sustain: rnd(0.1, 0.3), vib_depth: 0, vib_rate: 6, arp: pick([5, 7, 12]), lpf: 9000, crush: Math.random() < 0.5, echo: false }) },
    laser: { e: "🔫", f: () => ({ wave: pick(["sawtooth", "square"]), f0: rnd(1500, 3200), f1: rnd(120, 500), dur: rnd(0.15, 0.35), attack: 0, sustain: rnd(0, 0.2), vib_depth: 0, vib_rate: 6, arp: 0, lpf: rnd(4000, 12000), crush: false, echo: Math.random() < 0.3 }) },
    explosion: { e: "💥", f: () => ({ wave: "noise", f0: rnd(1500, 4000), f1: rnd(80, 300), dur: rnd(0.8, 1.8), attack: 0, sustain: rnd(0.05, 0.25), vib_depth: 0, vib_rate: 6, arp: 0, lpf: rnd(2000, 6000), crush: Math.random() < 0.4, echo: false }) },
    powerup: { e: "⚡", f: () => ({ wave: pick(["square", "triangle", "sawtooth"]), f0: rnd(180, 400), f1: rnd(900, 1800), dur: rnd(0.4, 0.9), attack: 0.01, sustain: rnd(0.4, 0.8), vib_depth: rnd(0.5, 2), vib_rate: rnd(12, 26), arp: 0, lpf: 10000, crush: Math.random() < 0.5, echo: false }) },
    hit: { e: "👊", f: () => ({ wave: pick(["noise", "square"]), f0: rnd(400, 1000), f1: rnd(60, 200), dur: rnd(0.1, 0.25), attack: 0, sustain: 0, vib_depth: 0, vib_rate: 6, arp: 0, lpf: rnd(2500, 8000), crush: Math.random() < 0.3, echo: false }) },
    jump: { e: "🦘", f: () => ({ wave: "square", f0: rnd(180, 350), f1: rnd(600, 1100), dur: rnd(0.2, 0.35), attack: 0, sustain: rnd(0.2, 0.5), vib_depth: 0, vib_rate: 6, arp: 0, lpf: 9000, crush: true, echo: false }) },
    blip: { e: "🔹", f: () => ({ wave: pick(["square", "sine", "triangle"]), f0: rnd(500, 1600), f1: 0, dur: rnd(0.05, 0.13), attack: 0, sustain: rnd(0.3, 0.7), vib_depth: 0, vib_rate: 6, arp: 0, lpf: 10000, crush: Math.random() < 0.4, echo: false }) },
    whoosh: { e: "💨", f: () => ({ wave: "noise", f0: rnd(200, 500), f1: rnd(2000, 5000), dur: rnd(0.4, 1.0), attack: rnd(0.15, 0.45), sustain: 0.2, vib_depth: 0, vib_rate: 6, arp: 0, lpf: 12000, crush: false, echo: false }) },
    boom: { e: "💣", f: () => ({ wave: "sine", f0: rnd(110, 170), f1: rnd(32, 50), dur: rnd(1, 2.2), attack: 0, sustain: rnd(0.1, 0.3), vib_depth: 0, vib_rate: 6, arp: 0, lpf: rnd(500, 1500), crush: false, echo: false }) },
    notify: { e: "🔔", f: () => ({ wave: pick(["sine", "triangle"]), f0: rnd(700, 1400), f1: 0, dur: rnd(0.3, 0.6), attack: 0, sustain: rnd(0.05, 0.2), vib_depth: 0, vib_rate: 6, arp: pick([4, 5, 7]), lpf: 10000, crush: false, echo: true }) },
    alien: { e: "👽", f: () => ({ wave: pick(["sine", "triangle", "sawtooth"]), f0: rnd(300, 900), f1: rnd(200, 1200), dur: rnd(0.8, 2), attack: rnd(0, 0.2), sustain: rnd(0.4, 0.9), vib_depth: rnd(3, 9), vib_rate: rnd(4, 11), arp: 0, lpf: rnd(2000, 8000), crush: false, echo: Math.random() < 0.5 }) },
    random: { e: "🎲", f: () => ({ wave: pick(["square", "sawtooth", "sine", "triangle", "noise"]), f0: Math.exp(rnd(Math.log(80), Math.log(3000))), f1: Math.random() < 0.3 ? 0 : Math.exp(rnd(Math.log(60), Math.log(3000))), dur: rnd(0.1, 1.5), attack: rnd(0, 0.2), sustain: rnd(0, 0.8), vib_depth: Math.random() < 0.4 ? rnd(0, 6) : 0, vib_rate: rnd(3, 25), arp: Math.random() < 0.3 ? pick([3, 4, 5, 7, 12, -5]) : 0, lpf: Math.exp(rnd(Math.log(800), Math.log(14000))), crush: Math.random() < 0.3, echo: Math.random() < 0.3 }) },
  };
  const gen = { preset: "coin", p: null, buf: null };
  const GEN_DEFS = [
    { key: "wave", type: "seg", options: ["square", "sawtooth", "sine", "triangle", "noise"], labels: (o) => I18N[lang].waves[o] },
    { key: "f0", min: 40, max: 5000, log: true, fmt: (v) => Math.round(v) + " Hz" },
    { key: "f1", min: 0, max: 5000, step: 10, fmt: (v) => (v < 20 ? "—" : Math.round(v) + " Hz") },
    { key: "dur", min: 0.03, max: 3, step: 0.01, fmt: (v) => v.toFixed(2) + "s" },
    { key: "attack", min: 0, max: 1, step: 0.01, fmt: (v) => v.toFixed(2) + "s" },
    { key: "sustain", min: 0, max: 1, step: 0.01, fmt: (v) => Math.round(v * 100) + "%" },
    { key: "vib_depth", min: 0, max: 12, step: 0.1, fmt: (v) => v.toFixed(1) },
    { key: "vib_rate", min: 1, max: 30, step: 0.5, fmt: (v) => v.toFixed(1) + " Hz" },
    { key: "arp", min: -12, max: 12, step: 1, fmt: (v) => (v > 0 ? "+" : "") + v },
    { key: "lpf", min: 300, max: 16000, log: true, fmt: (v) => Math.round(v) + " Hz" },
    { key: "crush", type: "toggle" }, { key: "echo", type: "toggle" },
  ];
  let genSync = () => {};

  async function renderGen() {
    const p = gen.p, sr = 44100;
    const tail = p.echo ? 1.2 : 0.05;
    const oc = new OfflineAudioContext(1, Math.ceil((p.dur + tail) * sr), sr);
    const amp = oc.createGain();
    const filt = oc.createBiquadFilter();
    filt.type = "lowpass"; filt.frequency.value = p.lpf; filt.Q.value = 0.7;
    let src;
    const slide = p.f1 >= 20;
    if (p.wave === "noise") {
      const nb = oc.createBuffer(1, Math.ceil(p.dur * sr) + 1, sr), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      src = oc.createBufferSource(); src.buffer = nb;
      const bpf = oc.createBiquadFilter(); bpf.type = "bandpass"; bpf.Q.value = 1.1;
      bpf.frequency.setValueAtTime(p.f0, 0);
      if (slide) {
        if (p.attack > 0.1) { bpf.frequency.exponentialRampToValueAtTime(p.f1, p.attack); bpf.frequency.exponentialRampToValueAtTime(Math.max(40, p.f0), p.dur); }
        else bpf.frequency.exponentialRampToValueAtTime(p.f1, p.dur);
      }
      src.connect(bpf); bpf.connect(filt);
    } else {
      src = oc.createOscillator(); src.type = p.wave;
      src.frequency.setValueAtTime(p.f0, 0);
      if (slide) src.frequency.exponentialRampToValueAtTime(p.f1, p.dur);
      if (p.arp) src.detune.setValueAtTime(p.arp * 100, p.dur * 0.35);
      if (p.vib_depth > 0) {
        const lfo = oc.createOscillator(); lfo.frequency.value = p.vib_rate;
        const lg = oc.createGain(); lg.gain.value = p.vib_depth * 100;
        lfo.connect(lg); lg.connect(src.detune); lfo.start(0); lfo.stop(p.dur);
      }
      src.connect(filt);
    }
    filt.connect(amp);
    const peak = p.wave === "noise" ? 0.9 : (p.wave === "sine" || p.wave === "triangle" ? 0.9 : 0.45);
    const att = Math.min(p.attack, p.dur * 0.9);
    const hold = att + (p.dur - att) * p.sustain;
    amp.gain.setValueAtTime(att > 0 ? 0.0001 : peak, 0);
    if (att > 0) amp.gain.linearRampToValueAtTime(peak, att);
    amp.gain.setValueAtTime(peak, Math.max(att, hold));
    amp.gain.exponentialRampToValueAtTime(0.0008, p.dur);
    amp.gain.linearRampToValueAtTime(0, p.dur + 0.005);
    amp.connect(oc.destination);
    if (p.echo) {
      const d = oc.createDelay(1); d.delayTime.value = 0.18;
      const fb = oc.createGain(); fb.gain.value = 0.35;
      const wet = oc.createGain(); wet.gain.value = 0.5;
      amp.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(oc.destination);
    }
    src.start(0); src.stop(p.dur + 0.01);
    let out = await oc.startRendering();
    if (p.crush) {
      const d = out.getChannelData(0), q = 16, hold = 4;
      for (let i = 0; i < d.length; i++) { const s = d[i - (i % hold)]; d[i] = Math.round(s * q) / q; }
    }
    out = normalize(trimSilence(out, ctx()), -1);
    gen.buf = out;
    drawPeaks($("#genWave"), bufferPeaks(out, 220), -1, ["#a3e635", "#22d3ee"]);
    return out;
  }
  let genTimer = 0;
  function genChanged(key, live) {
    clearTimeout(genTimer);
    genTimer = setTimeout(async () => { await renderGen(); if (!live) playBuffer(gen.buf); }, live ? 120 : 30);
  }
  async function genNew(preset) {
    gen.preset = preset || gen.preset;
    gen.p = GEN_PRESETS[gen.preset].f();
    $$(".preset").forEach((b) => b.classList.toggle("on", b.dataset.p === gen.preset));
    genSync = buildControls($("#genControls"), GEN_DEFS, gen.p, genChanged);
    await renderGen();
    playBuffer(gen.buf);
    track("generate", { preset: gen.preset });
  }
  function genMutate() {
    const p = gen.p;
    const j = (v, k) => v * (1 + (Math.random() * 2 - 1) * k);
    p.f0 = Math.min(5000, Math.max(40, j(p.f0, 0.25)));
    if (p.f1 >= 20) p.f1 = Math.min(5000, Math.max(20, j(p.f1, 0.25)));
    p.dur = Math.min(3, Math.max(0.03, j(p.dur, 0.2)));
    p.sustain = Math.min(1, Math.max(0, p.sustain + (Math.random() - 0.5) * 0.2));
    p.lpf = Math.min(16000, Math.max(300, j(p.lpf, 0.3)));
    if (p.vib_depth) p.vib_depth = Math.min(12, j(p.vib_depth, 0.3));
    genSync();
    genChanged("mutate", false);
  }
  function renderPresets() {
    $("#genPresets").innerHTML = Object.entries(GEN_PRESETS).map(([k, v]) =>
      `<button class="preset${k === gen.preset ? " on" : ""}" data-p="${k}"><span>${v.e}</span>${I18N[lang].presets[k]}</button>`).join("");
  }

  // ════════════════════════════════════════════════════ misc UI
  let toastT = 0;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 1800);
  }
  function switchTab(name) {
    $$(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === name));
    stopPlayback(); stopBuffer();
    if (name === "generator" && !gen.p) genNew("coin").catch(() => {});
    if (name === "generator") $$("#generator .ad-slot").forEach(fillAd);
    history.replaceState(null, "", name === "generator" ? "#generator" : location.pathname + location.search);
  }
  function renderSocial() {
    const s = CFG.social || {};
    const names = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube", telegram: "Telegram" };
    const links = Object.entries(s).filter(([, v]) => v).map(([k, v]) => `<a href="${encodeURI(v)}" target="_blank" rel="noopener">${names[k] || k}</a>`);
    if (CFG.contactEmail) links.push(`<a href="mailto:${encodeURIComponent(CFG.contactEmail)}">✉ ${CFG.contactEmail.replace(/</g, "")}</a>`);
    $("#social").innerHTML = links.join("");
  }

  // ════════════════════════════════════════════════════ events
  function bind() {
    $("#langBtn").onclick = () => {
      lang = lang === "ar" ? "en" : "ar";
      localStorage.setItem("sf_lang", lang);
      applyLang(); renderChips(); renderList(); renderPresets();
      if (gen.p) genSync = buildControls($("#genControls"), GEN_DEFS, gen.p, genChanged);
    };
    $$(".tab").forEach((b) => b.onclick = () => switchTab(b.dataset.tab));
    $("#chips").onclick = (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      cat = b.dataset.cat; renderChips(); renderList();
      b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    };
    let qt = 0;
    $("#q").addEventListener("input", (e) => {
      $("#qClear").hidden = !e.target.value;
      clearTimeout(qt);
      qt = setTimeout(() => { query = e.target.value.trim(); renderList(); if (query.length > 2) track("search", { search_term: query }); }, 180);
    });
    $("#qClear").onclick = () => { $("#q").value = ""; $("#qClear").hidden = true; query = ""; renderList(); };
    $("#list").addEventListener("click", (e) => {
      const card = e.target.closest(".card"); if (!card) return;
      const id = card.dataset.id;
      const act = e.target.closest("[data-act]");
      if (e.target.matches("canvas.wave")) {
        const r = e.target.getBoundingClientRect();
        play(id, Math.max(0, Math.min(0.98, (e.clientX - r.left) / r.width)));
        return;
      }
      if (!act) return;
      if (act.dataset.act === "play") play(id);
      else if (act.dataset.act === "edit") openStudio(id);
      else if (act.dataset.act === "dl") { toast(T("downloading")); track("download", { sound_id: id, format: act.dataset.fmt }); }
    });
    $("#studio").addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeStudio(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#studio").hidden) closeStudio(); });
    $("#stPlay").onclick = () => studioPlay().catch((e) => toast(String(e)));
    $("#stReset").onclick = () => { studio.a = 0; studio.b = 1; Object.assign(studio.st, ST_DEFAULT); studio.dirty = true; stSync(); openStudio(studio.id); };
    $("#stMp3").onclick = () => studioDownload("mp3");
    $("#stWav").onclick = () => studioDownload("wav");
    $("#genPresets").onclick = (e) => { const b = e.target.closest(".preset"); if (b) genNew(b.dataset.p); };
    $("#genPlay").onclick = async () => { if (!gen.buf) await renderGen(); playBuffer(gen.buf); };
    $("#genMutate").onclick = genMutate;
    $("#genMp3").onclick = async () => { if (!gen.buf) await renderGen(); const b = encodeMP3(gen.buf); b && saveBlob(b, `SoundForge-${gen.preset}-${Date.now() % 100000}.mp3`); track("download_generated", { format: "mp3" }); };
    $("#genWav").onclick = async () => { if (!gen.buf) await renderGen(); saveBlob(encodeWAV(gen.buf), `SoundForge-${gen.preset}-${Date.now() % 100000}.wav`); track("download_generated", { format: "wav" }); };
    window.addEventListener("resize", () => {
      clearTimeout(window.__rz);
      window.__rz = setTimeout(() => { $$("canvas.wave").forEach((c) => c.width && drawCardWave(c)); if (!$("#studio").hidden) drawStudio(); if (gen.buf) drawPeaks($("#genWave"), bufferPeaks(gen.buf, 220), -1, ["#a3e635", "#22d3ee"]); }, 150);
    });
  }

  // ════════════════════════════════════════════════════ boot
  async function boot() {
    $("#year").textContent = new Date().getFullYear();
    applyLang(); renderSocial(); renderPresets(); bind();
    $$("main > section > .ad-slot, #library > .ad-slot").forEach(fillAd);
    const res = await fetch("sounds/manifest.json");
    DATA = await res.json();
    DATA.sounds.forEach((s) => { byId[s.id] = s; });
    DATA.categories.forEach((c) => { byCat[c.id] = c; });
    $("#statCount").textContent = DATA.sounds.length;
    renderChips(); renderList();
    const h = location.hash;
    if (h === "#generator") switchTab("generator");
    else if (h.startsWith("#s=")) {
      const id = decodeURIComponent(h.slice(3));
      const el = $(`#s-${CSS.escape(id)}`);
      if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("flash"); }
    }
  }
  boot().catch((e) => { console.error(e); $("#list").innerHTML = `<p class="empty">${e}</p>`; });
})();
