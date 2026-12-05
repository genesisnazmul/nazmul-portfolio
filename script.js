// Mark that JavaScript is running (CSS only hides .reveal items when this class is present)
document.documentElement.classList.add('js');

// ---------- Mobile menu ----------
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
  navLinks.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('is-open')));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// ---------- Project filter ----------
const filterButtons = document.querySelectorAll('.filter');
const projectCards = document.querySelectorAll('#projectGrid .project');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterButtons.forEach(b => b.classList.toggle('is-active', b === btn));
    projectCards.forEach(card => {
      card.classList.toggle('is-hidden', f !== 'all' && card.dataset.cat !== f);
    });
  });
});

// ---------- Scroll reveal ----------
const revealItems = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(el => io.observe(el));
} else {
  revealItems.forEach(el => el.classList.add('is-visible'));
}

// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();

// ---------- Scroll progress bar ----------
const progress = document.getElementById('progress');
function updateProgress() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// ---------- Typing effect (changes the words after "I build") ----------
const typedEl = document.getElementById('typed');
const words = ['web applications', 'REST APIs', 'React interfaces', 'reliable software'];
if (typedEl && !reduceMotion) {
  let w = 0, c = 0, deleting = false;
  (function tick() {
    const word = words[w];
    typedEl.textContent = word.slice(0, c);
    let delay = deleting ? 45 : 85;
    if (!deleting && c === word.length) { deleting = true; delay = 1400; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
    c += deleting ? -1 : 1;
    setTimeout(tick, delay);
  })();
}

// ---------- Count-up numbers ----------
const counters = document.querySelectorAll('.stat__num[data-count]');
function runCounter(el) {
  const end = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.decimals || '0', 10);
  const dur = 1200, start = performance.now();
  (function step(now) {
    const t = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = (end * eased).toFixed(dec);
    if (t < 1) requestAnimationFrame(step);
  })(performance.now());
}
if (!reduceMotion && 'IntersectionObserver' in window) {
  const co = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(el => { el.textContent = (0).toFixed(parseInt(el.dataset.decimals || '0', 10)); co.observe(el); });
}

// ---------- CGPA (set YOUR value on the next line) ----------
// Example: const MY_CGPA = "3.75";   (out of 4.00). Leave it empty and the CGPA cards stay hidden.
const MY_CGPA = "3.85";

(function () {
  const val = parseFloat(MY_CGPA);
  if (isNaN(val) || val <= 0 || val > 4) return;

  const card = document.getElementById('cgpaCard');
  const stat = document.getElementById('cgpaStat');
  const statNum = document.getElementById('cgpaStatNum');
  const cardNum = document.getElementById('cgpaNum');
  const bar = document.getElementById('cgpaBar');
  const pct = (val / 4) * 100;

  if (stat) { stat.hidden = false; stat.parentElement.classList.add('stats--four'); }
  if (card) card.hidden = false;

  function countTo(el, end, dur) {
    const start = performance.now();
    (function step(now) {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = (end * (1 - Math.pow(1 - t, 3))).toFixed(2);
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }
  function show(el, run) {
    if (!el) return;
    if (reduceMotion || !('IntersectionObserver' in window)) { run(true); return; }
    const o = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { run(false); o.unobserve(el); } });
    }, { threshold: 0.5 });
    o.observe(el);
  }

  if (statNum) {
    statNum.textContent = (0).toFixed(2);
    show(stat, (instant) => instant ? (statNum.textContent = val.toFixed(2)) : countTo(statNum, val, 1200));
  }
  if (cardNum) {
    cardNum.textContent = (0).toFixed(2);
    show(card, (instant) => {
      bar.style.width = pct + '%';
      if (instant) cardNum.textContent = val.toFixed(2); else countTo(cardNum, val, 1400);
    });
  }
})();
