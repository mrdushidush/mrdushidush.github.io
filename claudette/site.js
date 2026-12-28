{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let offline = true;
const heard = [];                       // who wants to know when the switch moves
const setOffline = v => { offline = v; heard.forEach(f => f(v)); };

// ---------- the bell jar
const hero = $('.hero'), canvas = $('#jar'), sw = $('#offline'), now = $('#now');
if (canvas) {
  const TEXT = { on: '<b>Air out.</b> The bell still swings, and you hear nothing. She keeps working, and only your own model can hear her.', off: '<b>Air in.</b> Now the ring gets out. Web searches and <code>git push</code> work when you ask for them.' };
  offline = false;
  heard.push(v => { sw.setAttribute('aria-checked', v); now.innerHTML = v ? TEXT.on : TEXT.off; });
  sw.addEventListener('click', () => { setOffline(!offline); push(.9); });
  $('#ring').addEventListener('click', () => { sound(); push(2.4); });
  // sound: a small struck bell; its loudness is the air that is left
  let ac, out;
  const sound = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); };
  const ding = (force, air) => {
    if (!ac || air < .02) return; const t = ac.currentTime + .01, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 500 + 11000 * air * air; g.gain.value = Math.min(1, force) * air ** 1.6 * .3; f.connect(g); g.connect(out);
    [[.5, .35, 4.2], [1, 1, 3.4], [1.189, .55, 2.6], [1.5, .3, 2.1], [2, .55, 1.8], [2.52, .22, 1.2], [3.01, .2, .9], [4.17, .14, .5], [5.4, .08, .3]].forEach(([k, a, d]) => { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = 784 * k * (1 + (Math.random() - .5) * .001); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + .003); e.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(e); e.connect(f); o.start(t); o.stop(t + d + .05); });
  };
  const s = { th: 0, om: 0, ct: 0, co: 0, air: 1, nd: 0, nv: 0, az: 0, el: .1, taz: 0, tel: .1 }, shells = []; let turn = 0, raf = 0, last = 0, seen = true, still = 0, jar, scale = 1, times = [], per = 2, cap = 4;
  const push = f => { s.om += (s.th >= 0 && s.om >= 0 ? 1 : -1) * f; wake(); };
  const place = () => {
    const r = hero.getBoundingClientRect(), W = r.width, H = r.height, small = W <= 820; let x, y, f;
    if (small) { f = Math.min(W * 1.62, 760); x = W * .465; y = Math.min(W * .56, 262) + 20; } else { f = Math.min(H * 1.5, W * .97); x = W * (W > 1500 ? .7 : .69); y = H * .515; }
    const d = Math.min(devicePixelRatio || 1, 2) * scale; jar.size(Math.max(2, Math.round(W * d)), Math.max(2, Math.round(H * d))); jar.view = { x: x / W, y: 1 - y / H, f: f / H }; s.hit = [x, y - f * .012, f * .11];
  };
  const step = dt => {
    // the bell and its clapper are two pendulums; when they meet, it rings
    const k = 17; s.om += (-k * Math.sin(s.th) - .42 * s.om) * dt; s.th += s.om * dt; s.co += (-k * 1.25 * Math.sin(s.ct) - .5 * s.co) * dt; s.ct += s.co * dt;
    const gap = s.ct - s.th, lim = .2; if (Math.abs(gap) > lim) { const hit = Math.abs(s.co - s.om); s.ct = s.th + Math.sign(gap) * lim; s.co = s.om + (s.om - s.co) * .35; if (hit > .5) { const p = Math.min(1, hit / 3.2); ding(p, s.air); shells.unshift({ t: 0, p: p * s.air ** 1.3 }); shells.length = Math.min(shells.length, 4); } }
    if (Math.abs(s.th) + Math.abs(s.om) + Math.abs(s.ct - s.th) * .2 < .004) { s.th = s.om = 0; }
    const ta = offline ? 0 : 1; s.air += Math.max(-dt / 2.4, Math.min(dt / 1.2, ta - s.air)); const goal = 1 - s.air; s.nv += ((goal - s.nd) * 120 - s.nv * 13) * dt; s.nd += s.nv * dt;
    const q = 1 - Math.exp(-dt * 5); s.az += (s.taz - s.az) * q; s.el += (s.tel - s.el) * q; for (const c of shells) c.t += dt; while (shells.length && shells[shells.length - 1].t > 2.6) shells.pop();
  };
  const moving = () => shells.length || Math.abs(s.th) + Math.abs(s.om) > .003 || Math.abs(s.ct) + Math.abs(s.co) > .01 || Math.abs(s.air - (offline ? 0 : 1)) > .002 || Math.abs(s.nd - 1 + s.air) + Math.abs(s.nv) > .003 || Math.abs(s.az - s.taz) + Math.abs(s.el - s.tel) > .0008;
  const paint = (fresh, n) => { Object.assign(jar.state, { az: s.az, el: s.el, swing: s.th, clap: s.ct, air: s.air, needle: s.nd, shells: [0, 1, 2, 3].map(i => shells[i] ? .42 + shells[i].t * 2.1 : 0), power: [0, 1, 2, 3].map(i => shells[i] ? shells[i].p * Math.max(0, 1 - shells[i].t / 2.6) ** 1.4 : 0) }); jar.draw(fresh, n); };
  const frame = t => {
    raf = 0; if (!seen || document.hidden) { last = 0; return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; if (last) times.push(t - last); last = t;
    if (moving()) { for (let i = 0; i < 4; i++) step(dt / 4); paint(true, per); still = 0; if (times.length > 24) { const m = times.sort((a, b) => a - b)[12]; times = []; if (m > 24) { if (per > 1) cap = --per; else if (scale > .42) { scale *= .8; place(); } } else if (m < 18 && per < cap) per++; } }
    else { paint(!still, 2); still += 2; times = []; if (still > 40) { last = 0; return; } }
    raf = requestAnimationFrame(frame);
  };
  const wake = () => { still = 0; if (!raf && jar && jar.up) raf = requestAnimationFrame(frame); };
  const start = async () => {
    try { await Promise.race([document.fonts.load('600 40px "DM Sans"'), new Promise(r => setTimeout(r, 2500))]); } catch { }
    jar = window.BellJar && BellJar(canvas); if (!jar) return;
    const go = () => { if (jar.failed) return; if (!jar.ready()) return setTimeout(go, 40); place(); jar.up = true; paint(true, 1); hero.classList.add('live'); if (calm) { paint(true, 40); return; } setTimeout(() => push(1.5), 700); }; go();
  };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; last = 0; if (seen) wake(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  new ResizeObserver(() => { if (jar && jar.up) { place(); if (calm) paint(true, 40); else wake(); } }).observe(hero);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); hero.classList.remove('live'); jar.up = false; });
  if (!calm) {
    addEventListener('pointermove', e => { if (!seen || !jar || !jar.up || e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(); s.taz = (e.clientX / r.width - .62) * -.62; s.tel = .1 + ((e.clientY - r.top) / r.height - .5) * .14; const near = Math.hypot(e.clientX - s.hit[0], e.clientY - r.top - s.hit[1]) < s.hit[2]; canvas.style.cursor = near ? 'pointer' : ''; wake(); }, { passive: true });
    canvas.addEventListener('click', e => { const r = hero.getBoundingClientRect(); if (Math.hypot(e.clientX - s.hit[0], e.clientY - r.top - s.hit[1]) < s.hit[2] * 1.5) { sound(); push(2.4 * (e.clientX > s.hit[0] ? -1 : 1)); } });
  } else heard.push(() => { s.air = offline ? 0 : 1; s.nd = 1 - s.air; if (jar && jar.up) paint(true, 40); });
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 600 }); else setTimeout(start, 200);
  window.__jar = { s, get jar() { return jar; }, push, get scale() { return scale; } };
}

// ---------- the seal: things to ask for, and what she gets back (texts from egress.rs, shell.rs, quality.rs)
const stage = $('.stage');
if (stage) {
  const P = 'blocked by offline mode (--offline / CLAUDETTE_OFFLINE)', ONLY = 'Only the local model backend (http://localhost:11434) and loopback are reachable. Disable offline mode to use this.';
  const host = h => `outbound connection to '${h}' is not allowed. ${ONLY}`;
  const ASK = {
    web_search: [host('api.search.brave.com'), 'Asks api.search.brave.com, with your own key.'],
    git_push: [`git_push (push to the remote repository) requires network access, which is disabled. ${ONLY}`, 'Stops and asks you first: Allow? [y/N]'],
    bash: ['bash is disabled under offline mode — a raw shell command can reach the network in ways the air-gap guard cannot inspect (curl/scp/ssh/python/nc/…). Use the structured tools instead, or disable offline mode to run shell commands.', 'Shows you the whole command and asks first: Allow? [y/N]'],
    run_tests: ['run_tests is disabled under offline mode — it runs the project test suite (cargo/npm/pytest/go test), which compiles and executes arbitrary build scripts, test code, and proc-macros and may fetch dependencies over the network in ways the air-gap guard cannot inspect. Disable offline mode to run the project toolchain.', 'Runs your project’s own tests and reads the result.'],
    weather: [host('api.open-meteo.com'), 'Asks api.open-meteo.com. No key needed.'],
    grep_search: [null, 'Searches the files on your disk.'], edit_file: [null, 'Shows you the change as a diff and waits for your y.'], git_commit: [null, 'Commits to the repository on your disk.'] };
  const box = $('#reply'), locks = $('#seal-switch'), slips = [], pile = [];
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const say = (tool, open) => { const [no, yes] = ASK[tool]; box.innerHTML = `<i>${tool}</i>\n` + (no && !open ? `<b>${P}</b>: ${esc(no)}` : esc(yes) + (no ? '' : ' Works the same with --offline on.')); };
  let sealed = true; const show = () => { stage.classList.toggle('open', !sealed); locks.setAttribute('aria-checked', sealed); };
  locks.addEventListener('click', () => { sealed = !sealed; show(); const b = $('.ask [aria-pressed=true]'); if (b) send(b); });
  let run = 0; const loop = t0 => { let last = t0; const f = t => { const dt = Math.min(.04, (t - last) / 1000); last = t; let live = false; for (const s of slips) if (!s.rest) { live = true; move(s, dt); } if (live) run = requestAnimationFrame(f); else run = 0; }; run = requestAnimationFrame(f); };
  const put = s => s.el.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.r}deg)`;
  const move = (s, dt) => {
    const W = stage.clientWidth, H = stage.clientHeight, wall = W * .64 - 6 - s.w, floor = H * s.deep - s.h;
    if (s.home) { s.vx *= Math.exp(-dt * 2.2); s.vy += 900 * dt; }
    else if (!s.fell) { s.vy += (Math.sin(s.x / 60) * 14 - s.vy) * dt * 4; if (s.x < W) s.vx += 900 * dt; }
    else { s.vy += 1100 * dt; s.vx *= Math.exp(-dt * 1.5); s.vr *= Math.exp(-dt * .6); }
    s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt;
    if (!s.home && !s.fell && s.shut && s.x >= wall) { s.x = wall; s.fell = true; s.vx = -90 - Math.random() * 70; s.vy = -60; s.vr = -50 + Math.random() * 30; const h = document.createElement('span'); h.className = 'hit'; h.style.top = s.y + s.h / 2 + 'px'; stage.append(h); setTimeout(() => h.remove(), 750); }
    if (s.y > floor && (s.fell || s.home)) { s.y = floor; if (s.vy > 140) { s.vy *= -.28; s.vr *= -.4; } else { s.vy = 0; s.vr = 0; s.r *= .6; s.vx *= .8; if (Math.abs(s.vx) < 14) { s.r = s.tilt; s.rest = true; } } }
    if (s.x < 8) { s.x = 8; s.vx = Math.abs(s.vx) * .3; }
    if (s.x > W + 60) { s.rest = true; s.el.remove(); slips.splice(slips.indexOf(s), 1); }
    put(s);
  };
  const send = b => {
    const tool = b.dataset.tool, [no] = ASK[tool]; $$('.ask button').forEach(x => x.setAttribute('aria-pressed', x === b)); say(tool, !sealed); if (calm) return;
    const el = document.createElement('span'); el.className = 'slip' + (no ? '' : ' home'); el.textContent = b.dataset.slip; stage.append(el); while (slips.filter(s => s.rest).length > 6) { const o = slips.findIndex(s => s.rest); slips[o].el.remove(); slips.splice(o, 1); }
    const n = slips.filter(s => s.rest).length, H = stage.clientHeight; slips.push({ el, w: el.offsetWidth, h: el.offsetHeight, x: -20, y: H * (.36 + Math.random() * .14), vx: no ? 160 : 220 + Math.random() * 160, vy: 0, vr: 0, r: -2 + Math.random() * 4, home: !no, shut: sealed, fell: false, deep: .76 + (n % 4) * .042, tilt: -5 + Math.random() * 10 }); put(slips[slips.length - 1]); if (!run) loop(performance.now());
  };
  $$('.ask button').forEach(b => b.addEventListener('click', () => send(b))); say('git_push', false); show();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => send($('.ask [data-tool=git_push]')), 500); } }, { threshold: .6 }).observe(stage);
}

// ---------- the yes: a real session, key by key
const scr = $('#scr');
if (scr) {
  const parts = JSON.parse($('#session').textContent), yes = $('#y'), auto = $('#auto'); let i = 0, playing = false, busy = false;
  const add = async (lines, slow) => { busy = true; yes.disabled = true; for (const l of lines) { const d = document.createElement('div'); d.className = l[0]; d.textContent = l[1] || ' '; if (l[2]) { const a = document.createElement('a'); a.href = l[2]; a.textContent = l[2]; d.append(a); } scr.append(d); scr.scrollTop = scr.scrollHeight; if (slow && !calm) await new Promise(r => setTimeout(r, l[0] === 'd' ? 28 : 60)); } busy = false; yes.disabled = false; };
  const next = async () => {
    if (busy) return; if (i >= parts.length) { scr.textContent = ''; i = 0; yes.innerHTML = 'Press <kbd>y</kbd>'; await add(parts[i++], true); return; }
    const q = scr.lastElementChild; if (q) q.insertAdjacentHTML('beforeend', '<span class="y">y</span>'); await add(parts[i++], true); if (i >= parts.length) { yes.textContent = 'Start again'; playing = false; auto.textContent = 'Play it for me'; }
  };
  add(parts[i++], false); scr.scrollTop = 0; yes.addEventListener('click', next);
  $('.term').addEventListener('keydown', e => { if (e.key.toLowerCase() === 'y' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); next(); } });
  auto.addEventListener('click', async () => { playing = !playing; auto.textContent = playing ? 'Pause' : 'Play it for me'; while (playing) { await next(); if (i >= parts.length) break; await new Promise(r => setTimeout(r, 1100)); } });
}

// ---------- Q56: which model fits the card
const rows = $$('.row[data-v]');
if (rows.length) {
  const T = JSON.parse($('#picks').textContent), pick = gb => { $$('.card button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.gb === gb)); rows.forEach(r => r.classList.toggle('off', +r.dataset.v > gb * .97)); const p = T[gb]; rows.forEach(r => r.classList.toggle('hot', r.dataset.m === p.m)); $('#pick-n').firstChild.nodeValue = p.score; $('#pick-m').textContent = p.name; $('#pick-t').textContent = p.text; };
  $$('.card button').forEach(b => b.addEventListener('click', () => pick(+b.dataset.gb))); pick(8);
}

// ---------- install commands
const os = $$('.os button');
if (os.length) {
  const set = k => { os.forEach(b => { b.setAttribute('aria-selected', b.dataset.os === k); b.tabIndex = b.dataset.os === k ? 0 : -1; }); $$('[data-win]').forEach(c => c.textContent = c.dataset[k] || c.dataset.unix || c.dataset.win); };
  const ua = navigator.userAgent; set(/Mac|iPhone|iPad/.test(ua) ? 'mac' : /Linux|Android|X11/.test(ua) && !/Windows/.test(ua) ? 'unix' : 'win');
  os.forEach((b, n) => { b.addEventListener('click', () => set(b.dataset.os)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const t = os[(n + d + os.length) % os.length]; set(t.dataset.os); t.focus(); } }); });
}
$$('.cmd button').forEach(b => b.addEventListener('click', async () => { const c = $('code', b.parentElement); try { await navigator.clipboard.writeText(c.textContent); b.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(c); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Press Ctrl+C'; } setTimeout(() => b.textContent = 'Copy', 1800); }));
}
