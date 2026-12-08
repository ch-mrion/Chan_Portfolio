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

// Starfield + shooting stars //
const sc = document.getElementById("stars"), sx = sc.getContext("2d");
let stars = [], shoot = null, W, H;
function sizeStars() {
  W = sc.width = innerWidth; H = sc.height = innerHeight;
  stars = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .2, p: Math.random() * 6.28, s: Math.random() * .02 + .005 }));
}
function drawStars() {
  sx.clearRect(0, 0, W, H);
  const c = getComputedStyle(root).getPropertyValue("--star").trim() || "255,255,255";
  stars.forEach(s => {
    s.p += s.s;
    sx.fillStyle = `rgba(${c},${.35 + .65 * Math.abs(Math.sin(s.p))})`;
    sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.28); sx.fill();
  });
  if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W, y: Math.random() * H * .5, l: 0 };
  if (shoot) {
    shoot.x += 9; shoot.y += 6; shoot.l++;
    const g = sx.createLinearGradient(shoot.x, shoot.y, shoot.x - 90, shoot.y - 60);
    g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(1, `rgba(${c},0)`);
    sx.strokeStyle = g; sx.lineWidth = 1.6; sx.beginPath();
    sx.moveTo(shoot.x, shoot.y); sx.lineTo(shoot.x - 90, shoot.y - 60); sx.stroke();
    if (shoot.l > 70) shoot = null;
  }
  if (!reduceMotion) requestAnimationFrame(drawStars);
}
sizeStars(); drawStars();
addEventListener("resize", () => { sizeStars(); if (reduceMotion) drawStars(); });

// Loader with lightning //
const loader = document.getElementById("loader");
const bc = document.getElementById("bolt"), bx = bc.getContext("2d");
function bolt(x1, y1, x2, y2, d) {
  if (d < 4) { bx.lineTo(x2, y2); return; }
  const mx = (x1 + x2) / 2 + (Math.random() - .5) * d, my = (y1 + y2) / 2 + (Math.random() - .5) * d * .3;
  bolt(x1, y1, mx, my, d / 2); bolt(mx, my, x2, y2, d / 2);
}
let boltTimer;
function strike() {
  bc.width = innerWidth; bc.height = innerHeight;
  bx.clearRect(0, 0, bc.width, bc.height);
  const x = bc.width * (.35 + Math.random() * .3);
  [[10, "rgba(47,107,255,.5)"], [3, "#cfe3ff"]].forEach(([w, col]) => {
    bx.strokeStyle = col; bx.lineWidth = w; bx.shadowColor = "#2f6bff"; bx.shadowBlur = 30;
    bx.beginPath(); bx.moveTo(x, 0); bolt(x, 0, x + (Math.random() - .5) * 160, bc.height, 220); bx.stroke();
  });
}
const pct = document.getElementById("ldPct"), bar = document.getElementById("ldBar");
let n = 0;
function hideLoader() { clearInterval(boltTimer); loader.classList.add("done"); startReveal(); setTimeout(() => loader.remove(), 900); }
if (reduceMotion) hideLoader();
else {
  strike(); boltTimer = setInterval(strike, 450);
  const t = setInterval(() => {
    n = Math.min(100, n + Math.ceil(Math.random() * 4));
    pct.textContent = n + "%"; bar.style.width = n + "%";
    if (n >= 100) { clearInterval(t); setTimeout(hideLoader, 350); }
  }, 60);
}

// Typing effect //
const words = ["future developer", "BSIT student", "web/game dev in progress"];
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
const revealEls = document.querySelectorAll(".sec-title,.sub,.fact,.stat,#skills .mb-4,#skills .mb-2,.edu-card,.project-card,.next,#form,#contact .d-grid");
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

// Contact form submission //
const form = document.getElementById("form");
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const msg = document.getElementById("msg").value.trim();
  const subject = encodeURIComponent("Portfolio message from " + name);
  const body = encodeURIComponent(msg + "\n\nFrom: " + name + " (" + email + ")");
  bootstrap.Toast.getOrCreateInstance(document.getElementById("toast")).show();
  window.location.href = "mailto:" + MY_EMAIL + "?subject=" + subject + "&body=" + body;
  form.reset();
  form.classList.remove("was-validated");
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

// Safety: never leave the loader stuck //
setTimeout(() => { if (document.getElementById("loader")) hideLoader(); }, 6000);