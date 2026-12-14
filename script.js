const MY_EMAIL = "marionninochan@gmail.com";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(pointer: fine)").matches;

// Theme toggle //
const root = document.documentElement;
const themeBtn = document.getElementById("theme");
function setTheme(t) {
  root.setAttribute("data-bs-theme", t);
  themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
  try { localStorage.setItem("theme", t); } catch (e) {}
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
setTheme(savedTheme || "dark");
themeBtn.addEventListener("click", () => setTheme(root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark"));

// Lite mode: lighter effects on phones and low-power devices //
const lite = matchMedia("(max-width: 820px), (pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
if (lite) root.classList.add("lite");

// Sky: twinkling stars + meteor shower //
function Sky(cv, col, density, light) {
  const cx = cv.getContext("2d"); let W, H, stars = [], ms = [], f = 0, shower = 0;
  function size() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    stars = Array.from({ length: Math.round(W * H / density) }, () => {
      const big = Math.random() < .05;
      return { x: Math.random() * W, y: Math.random() * H, r: big ? Math.random() + 1.5 : Math.random() * 1.2 + .2, p: Math.random() * 6.28, s: Math.random() * .02 + .005, big };
    });
  }
  function meteor() {
    const a = .55 + Math.random() * .35, v = 8 + Math.random() * 8;
    ms.push({ x: Math.random() * W * 1.1 - W * .1, y: -60, vx: Math.cos(a) * v, vy: Math.sin(a) * v, len: 100 + Math.random() * 140, w: .8 + Math.random() * 1.8 });
  }
  function draw(over) {
    const c = col();
    cx.clearRect(0, 0, W, H); cx.shadowBlur = 0;
    stars.forEach(s => {
      s.p += s.s;
      if (s.big) {
        if (light) { cx.fillStyle = "rgba(90,150,255,.16)"; cx.beginPath(); cx.arc(s.x, s.y, s.r * 3, 0, 6.28); cx.fill(); }
        else { cx.shadowColor = "rgba(90,150,255,.95)"; cx.shadowBlur = 10; }
      }
      cx.fillStyle = `rgba(${c},${.3 + .7 * Math.abs(Math.sin(s.p))})`;
      cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.28); cx.fill();
      if (s.big && !light) cx.shadowBlur = 0;
    });
    f++;
    if (f === 90 || f % 840 === 0) shower = 160;
    if (shower > 0) { shower--; if (Math.random() < (light ? .07 : .14)) meteor(); }
    if (Math.random() < .012) meteor();
    cx.lineCap = "round";
    ms = ms.filter(m => m.x < W + 250 && m.y < H + 250);
    ms.forEach(m => {
      m.x += m.vx; m.y += m.vy;
      const k = m.len / Math.hypot(m.vx, m.vy), tx = m.x - m.vx * k, ty = m.y - m.vy * k;
      const g = cx.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.3, "rgba(90,150,255,.55)"); g.addColorStop(1, "rgba(90,150,255,0)");
      cx.strokeStyle = g; cx.lineWidth = m.w;
      if (!light) { cx.shadowColor = "rgba(90,150,255,.9)"; cx.shadowBlur = 12; }
      cx.beginPath(); cx.moveTo(m.x, m.y); cx.lineTo(tx, ty); cx.stroke();
    });
    cx.shadowBlur = 0;
    if (over) over(cx, W, H);
  }
  size();
  return { size, draw };
}
const sky = Sky(document.getElementById("stars"), () => getComputedStyle(root).getPropertyValue("--star").trim() || "255,255,255", 6500);
function skyLoop() { sky.draw(); if (!reduceMotion) requestAnimationFrame(skyLoop); }
sky.draw(); // one still frame; the animation starts after the loader is gone (saves work on phones)
addEventListener("resize", () => { sky.size(); if (reduceMotion) sky.draw(); });

// Loader: big animated title, lightning, flash, stars + meteors //
const loader = document.getElementById("loader");
const lsky = Sky(document.getElementById("bolt"), () => "255,255,255", lite ? 12000 : 6000, lite);
let bolts = [], flash = 0, boltTimer, lraf, hidden = false;
function path(x1, y1, x2, y2, d, a) {
  if (d < 4) { a.push([x2, y2]); return; }
  const mx = (x1 + x2) / 2 + (Math.random() - .5) * d, my = (y1 + y2) / 2 + (Math.random() - .5) * d * .3;
  path(x1, y1, mx, my, d / 2, a); path(mx, my, x2, y2, d / 2, a);
}
function strike() {
  const x = innerWidth * (.3 + Math.random() * .4), main = [[x, 0]];
  path(x, 0, x + (Math.random() - .5) * 200, innerHeight, lite ? 160 : 260, main);
  bolts.push({ p: main, a: 1, w: 1 });
  for (let i = 0; i < (lite ? 1 : 2); i++) {
    const s = main[Math.floor(main.length * (.2 + Math.random() * .5))], br = [s];
    path(s[0], s[1], s[0] + (Math.random() - .5) * 420, s[1] + innerHeight * .45, 120, br);
    bolts.push({ p: br, a: 1, w: .5 });
  }
  flash = lite ? .18 : .28;
}
function drawBolts(cx, W, H) {
  if (flash > .01) { cx.fillStyle = `rgba(90,140,255,${flash})`; cx.fillRect(0, 0, W, H); flash *= .88; }
  bolts = bolts.filter(b => b.a > .03);
  bolts.forEach(b => {
    [[lite ? 16 : 12, `rgba(47,107,255,${b.a * .55})`], [3.5, `rgba(220,235,255,${b.a})`]].forEach(([w, col]) => {
      cx.strokeStyle = col; cx.lineWidth = w * b.w;
      if (!lite) { cx.shadowColor = "#2f6bff"; cx.shadowBlur = 35; }
      cx.beginPath(); b.p.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.stroke();
    });
    b.a *= .93;
  });
  cx.shadowBlur = 0;
}
function lloop() { lsky.draw(drawBolts); lraf = requestAnimationFrame(lloop); }
addEventListener("resize", () => lsky.size());
let li = 0;
function split(el) {
  [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const fr = document.createDocumentFragment();
      [...n.textContent].forEach(ch => { const s = document.createElement("i"); s.textContent = ch === " " ? "\u00a0" : ch; s.style.animationDelay = (li++ * 50) + "ms"; fr.appendChild(s); });
      n.replaceWith(fr);
    } else split(n);
  });
}
split(document.querySelector(".ld-box h2"));
const pct = document.getElementById("ldPct"), bar = document.getElementById("ldBar");
let n = 0;
function hideLoader() {
  if (hidden) return; hidden = true;
  clearInterval(boltTimer); cancelAnimationFrame(lraf);
  loader.classList.add("done");
  if (!reduceMotion) skyLoop();
  startReveal();
  setTimeout(() => loader.remove(), 900);
}
if (reduceMotion) setTimeout(hideLoader, 0);
else {
  lloop(); strike(); boltTimer = setInterval(strike, lite ? 900 : 650);
  const t = setInterval(() => {
    n = Math.min(100, n + Math.ceil(Math.random() * 4));
    pct.textContent = n + "%"; bar.style.width = n + "%";
    if (n >= 100) { clearInterval(t); setTimeout(hideLoader, 450); }
  }, 80);
}

// Typing effect //
const words = ["future developer", "BSIT Student", "web/game dev in progress"];
const typed = document.getElementById("typed");
let wi = 0, ci = 0, del = false;
function type() {
  const w = words[wi];
  typed.textContent = w.slice(0, ci += del ? -1 : 1);
  let d = del ? 40 : 90;
  if (!del && ci === w.length) { del = true; d = 1400; }
  else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; d = 400; }
  setTimeout(type, d);
}
if (reduceMotion) typed.textContent = words[0]; else type();

// Sticky note //
const notes = [
  "Currently learning: CSS, Bootstrap & JavaScript 💡",
  "Fueled by: sheer panic & approaching deadlines ⏳",
  "Next goal: build a missile 🚀💥",
  "Bug count today: 404 cannot find 🐛",
  "Secret weapon: Ctrl+C and Ctrl+V skills 📋"
];
const sticky = document.getElementById("sticky");
let noteIndex = 0;
sticky.addEventListener("click", () => {
  noteIndex = (noteIndex + 1) % notes.length;
  sticky.textContent = notes[noteIndex];
});

// Photo spotlight reveal //
const photo = document.querySelector(".pol-photo");
photo.addEventListener("pointermove", e => {
  const r = photo.getBoundingClientRect();
  photo.style.setProperty("--mx", (e.clientX - r.left) + "px");
  photo.style.setProperty("--my", (e.clientY - r.top) + "px");
});

// Scroll reveal + counters + skill bars //
const bars = document.querySelectorAll(".progress-bar[data-value]");
bars.forEach(b => {
  b.parentElement.setAttribute("aria-valuenow", b.dataset.value);
  const lv = b.closest(".mb-4, .mb-2").querySelector(".level");
  lv.insertAdjacentHTML("beforeend", `<em data-count="${b.dataset.value}" data-suffix="%">0%</em>`);
});
function count(el) {
  const to = +el.dataset.count, suf = el.dataset.suffix || "";
  if (reduceMotion) { el.textContent = to + suf; return; }
  const t0 = performance.now();
  (function step(t) {
    const p = Math.min(1, (t - t0) / 1400);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
const revealEls = document.querySelectorAll(".sec-title,.sub,.fact,#skills .mb-4,#skills .mb-2,.edu-card,.project-card,.next,#form,#contact .d-grid");
revealEls.forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = (i % 4) * 90 + "ms"; });
function startReveal() {
  const io = new IntersectionObserver((es, o) => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in"); o.unobserve(en.target);
    en.target.querySelectorAll("[data-count]").forEach(count);
    if (en.target.matches("[data-count]")) count(en.target);
    const b = en.target.querySelector(".progress-bar[data-value]");
    if (b) b.style.width = b.dataset.value + "%";
    en.target.querySelectorAll("b[data-count]").forEach(count);
  }), { threshold: .2 });
  revealEls.forEach(el => io.observe(el));
}

// Card tilt + shine //
if (fine && !reduceMotion) {
  document.querySelectorAll(".scrap-card:not(.next)").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", (x - .5) * 8 + "deg"); c.style.setProperty("--rx", (.5 - y) * 8 + "deg");
      c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  });
  const glow = document.getElementById("glow");
  addEventListener("pointermove", e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
} else document.getElementById("glow").remove();

// Navbar active link + mascot bubble + scroll progress //
const sectionIds = ["home", "about", "skills", "journey", "project", "contact"];
const sections = sectionIds.map(id => document.getElementById(id));
const links = [...document.querySelectorAll(".nav-link")];
const bubble = document.getElementById("bubble");
const navCollapse = document.getElementById("navMenu");
const toTop = document.getElementById("toTop"), prog = document.getElementById("prog");
let current = "";
function moveBubble() {
  const a = links.find(l => l.getAttribute("href") === "#" + current);
  if (a) bubble.style.left = (a.offsetLeft + a.offsetWidth / 2 - 13) + "px";
}
function onScroll() {
  let id = sectionIds[0];
  sections.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * .4) id = s.id; });
  if (id !== current) {
    current = id;
    links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
    moveBubble();
  }
  prog.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + "%";
  toTop.classList.toggle("show", scrollY > 400);
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", moveBubble);
addEventListener("load", () => { onScroll(); moveBubble(); });
onScroll();

// Scroll to section on nav link click (wait for collapsed menu to close) //
document.querySelectorAll('a[href^="#"]').forEach(a => {
  const id = a.getAttribute("href").slice(1);
  if (!sectionIds.includes(id)) return;
  a.addEventListener("click", e => {
    if (navCollapse.classList.contains("show")) {
      e.preventDefault();
      navCollapse.addEventListener("hidden.bs.collapse", () => {
        document.getElementById(id).scrollIntoView();
        history.replaceState(null, "", "#" + id);
      }, { once: true });
      bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
    }
  });
});

// Contact form (Web3Forms) //
const WEB3FORMS_KEY = "337975ac-8b28-4eac-9cb1-9064d6359677";
const form = document.getElementById("form");
const sendBtn = form.querySelector('button[type="submit"]');
const toastEl = document.getElementById("toast");
function notify(text) {
  toastEl.querySelector(".toast-body").textContent = text;
  bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 5000 }).show();
}
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const msg = document.getElementById("msg").value.trim();
  if (WEB3FORMS_KEY === "337975ac-8b28-4eac-9cb1-9064d6359677") { 
    notify("Opening your email app…");
    window.location.href = "mailto:" + MY_EMAIL + "?subject=" + encodeURIComponent("Portfolio message from " + name) + "&body=" + encodeURIComponent(msg + "\n\nFrom: " + name + " (" + email + ")");
    form.reset(); form.classList.remove("was-validated");
    return;
  }
  const label = sendBtn.textContent;
  sendBtn.disabled = true; sendBtn.textContent = "Sending…";
  try {
    const payload = { access_key: WEB3FORMS_KEY, subject: "Portfolio message from " + name, from_name: "Portfolio Website", name, email, message: msg };
    if (document.getElementById("botcheck").checked) payload.botcheck = true; // hidden spam trap
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data.success) {
      notify("Message sent! Thank you 💙");
      form.reset(); form.classList.remove("was-validated");
    } else throw new Error(data.message || "Request failed");
  } catch (err) {
    console.error("Form send failed:", err);
    notify("Sorry, the message wasn't sent. Please try again or email me directly.");
  } finally {
    sendBtn.disabled = false; sendBtn.textContent = label;
  }
});

// Scroll to top button //
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
document.getElementById("year").textContent = new Date().getFullYear();

// Honor modal badges //
document.getElementById("honorModal").addEventListener("show.bs.modal", e => {
  const btn = e.relatedTarget;
  document.getElementById("honorModalLabel").textContent = btn.dataset.title;
  const img = document.getElementById("honorImg");
  img.src = btn.dataset.img;
  img.alt = btn.dataset.alt || btn.dataset.title;
});

// Game demo video + screenshot gallery //
const demoVideo = document.getElementById("demoVideo");
document.getElementById("demoModal").addEventListener("hidden.bs.modal", () => demoVideo.pause());
document.getElementById("galleryModal").addEventListener("show.bs.modal", e => {
  const i = e.relatedTarget && e.relatedTarget.dataset.idx ? +e.relatedTarget.dataset.idx : 0;
  bootstrap.Carousel.getOrCreateInstance("#shots", { ride: false }).to(i);
});

// Safety: never leave the loader stuck //
setTimeout(() => { if (document.getElementById("loader")) hideLoader(); }, 6000);

