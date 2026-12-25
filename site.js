const menu = document.querySelector('.toggle');
const nav = document.querySelector('#primary');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
if (menu && nav) menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav && menu && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
const hero = document.querySelector('.hero');
if (hero && hero.querySelectorAll('.slide').length > 1 && hero.querySelector('#play')) {
  const slides = [...hero.querySelectorAll('.slide')];
  const play = document.querySelector('#play');
  let index = 0;
  let running = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer;
  function change(step) {
    slides[index].hidden = true;
    index = (index + step + slides.length) % slides.length;
    slides[index].hidden = false;
    hero.querySelector('.count').textContent = String(index + 1).padStart(2, '0') + ' / 03';
  }
  function restart() {
    clearInterval(timer);
    if (running && !document.hidden) timer = setInterval(() => change(1), 7500);
    const symbol = running ? '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3"/>' : '<path d="m8 4 11 8-11 8z" fill="currentColor"/>';
    play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + symbol + '</svg>';
    play.setAttribute('aria-label', running ? 'Pause slideshow' : 'Play slideshow');
  }
  hero.querySelectorAll('[data-slide]').forEach(button => {
    button.addEventListener('click', () => {
      change(Number(button.dataset.slide));
      running = false;
      restart();
    });
  });
  hero.addEventListener('focusin', event => {
    if (event.target.closest('.heroCopy')) {
      running = false;
      restart();
    }
  });
  play.addEventListener('click', () => { running = !running; restart(); });
  document.addEventListener('visibilitychange', restart);
  restart();
}
const form = document.querySelector('#new-enquiry');
if (form) {
  const params = new URLSearchParams(location.search);
  const interest = params.get('interest') || '';
  const property = params.get('property') || '';
  for (const key of ['system','units','package']) {
    const field = form.elements.namedItem(key);
    if (params.has(key)) field.value = params.get(key);
  }
  if (!form.elements.package.value && interest) {
    const match = [...form.elements.package.options].find(o => o.value && (interest.toLowerCase().includes(o.value.split(' ')[0].toLowerCase()) || (o.value.startsWith('Semi') && interest.includes('6-month'))));
    if (match) form.elements.package.value = match.value;
  }
  if (interest || property) { const note = document.querySelector('#enquiry-interest'); note.hidden = false; note.textContent = [interest, property && 'Property type: ' + property].filter(Boolean).join(' · '); }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const message = ['Hello MATS, I would like to submit a new service enquiry.', 'Name: ' + d.get('name'), 'Mobile: ' + d.get('mobile'), 'Email: ' + d.get('email'), 'Building location: ' + d.get('area'), 'AC type: ' + d.get('system'), 'Number of AC units: ' + d.get('units'), property && 'Property type: ' + property, d.get('package') && 'Contract package: ' + d.get('package'), interest && 'Interest: ' + interest].filter(Boolean).join('\n');
    location.assign('https://api.whatsapp.com/send?phone=971526883774&text=' + encodeURIComponent(message));
  });
}

const estimator = document.querySelector('#amc-estimator');
if (estimator) {
  const summary = document.querySelector('#est-summary');
  function updateEstimate() {
    const data = new FormData(estimator);
    if (estimator.checkValidity()) {
      summary.textContent = `${data.get('property')} · ${data.get('system')} · ${data.get('units')} AC unit(s) · ${data.get('package')}. Request your personalised quotation.`;
    } else { summary.textContent = 'Select your requirements to prepare your quotation request.'; }
  }
  estimator.addEventListener('input', updateEstimate);
  estimator.addEventListener('change', updateEstimate);
  estimator.addEventListener('submit', event => {
    event.preventDefault();
    if (!estimator.reportValidity()) return;
    const data = new FormData(estimator);
    const params = new URLSearchParams(data);
    params.set('interest', 'AC maintenance cost estimate');
    location.assign('contact.html?' + params.toString() + '#enquiry');
  });
}

// Achievement counters: smooth slow count-up and staggered card entrances.
(() => {
  const section = document.querySelector('.mats-stats');
  if (!section || !('IntersectionObserver' in window)) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const cards = [...section.querySelectorAll('.stats-item')];
  const heading = section.querySelector('.stats-heading');
  const duration = 5800;
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      if (el === heading) {
        el.classList.add('stats-heading-enter');
        return;
      }
      const count = el.querySelector('[data-mats-count]');
      const final = Number(count.dataset.matsCount);
      if (!Number.isFinite(final)) return;
      const delay = cards.indexOf(el) * 220;
      const start = performance.now() + delay;
      count.textContent = '0';
      el.style.setProperty('--stats-delay', delay + 'ms');
      el.classList.add('stats-card-enter');
      el.classList.add('stats-counting');
      active.add(el);
      function tick(now) {
        if (motion.matches) {
          count.textContent = final.toLocaleString('en-US');
          el.classList.remove('stats-counting');
          active.delete(el);
          return;
        }
        const progress = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = progress * progress * (3 - 2 * progress);
        count.textContent = Math.floor(final * eased).toLocaleString('en-US');
        if (progress < 1) requestAnimationFrame(tick);
        else {
          count.textContent = final.toLocaleString('en-US');
          el.classList.remove('stats-counting');
          el.classList.add('stats-count-complete');
          active.delete(el);
        }
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.18 });
  if (heading) observer.observe(heading);
  cards.forEach(card => observer.observe(card));
  if (motion.addEventListener) motion.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    cards.forEach(card => {
      const n = card.querySelector('[data-mats-count]');
      n.textContent = Number(n.dataset.matsCount).toLocaleString('en-US');
      card.classList.remove('stats-counting', 'stats-card-enter', 'stats-count-complete');
    });
    if (heading) heading.classList.remove('stats-heading-enter');
  });
})();

// Rotate the homepage service ribbon in complete, three-item groups.
(() => {
  const root = document.querySelector('.service-ribbon');
  if (!root) return;
  const track = root.querySelector('.service-ribbon-track');
  const groups = [...root.querySelectorAll('.service-ribbon-group')];
  const controls = root.querySelector('.service-ribbon-controls');
  const pause = root.querySelector('[data-service-pause]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer, stopped = reduced.matches, hovering = false, focused = false;
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  function show(step) {
    const next = (index + step + groups.length) % groups.length;
    const wraps = Math.abs(next - index) > 1;
    if (wraps) track.style.transition = 'none';
    index = next;
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    groups.forEach((group, i) => {
      if (i === index) { group.removeAttribute('aria-hidden'); group.removeAttribute('inert'); }
      else { group.setAttribute('aria-hidden', 'true'); group.setAttribute('inert', ''); }
    });
    if (wraps) { void track.offsetWidth; track.style.transition = ''; }
  }
  function schedule() {
    clearInterval(timer);
    if (!stopped && !hovering && !focused && !document.hidden) timer = setInterval(() => show(1), 4500);
  }
  function updatePause() {
    pause.setAttribute('aria-label', stopped ? 'Start automatic service rotation' : 'Pause automatic service rotation');
    pause.innerHTML = icon(stopped ? 'm9 5 11 7-11 7z' : 'M9 5v14m6-14v14');
  }
  root.querySelector('[data-service-prev]').addEventListener('click', () => { show(-1); schedule(); });
  root.querySelector('[data-service-next]').addEventListener('click', () => { show(1); schedule(); });
  pause.addEventListener('click', () => { stopped = !stopped; updatePause(); schedule(); });
  root.addEventListener('mouseenter', () => { hovering = true; schedule(); });
  root.addEventListener('mouseleave', () => { hovering = false; schedule(); });
  root.addEventListener('focusin', () => { focused = true; schedule(); });
  root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget)) { focused = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  if (reduced.addEventListener) reduced.addEventListener('change', event => { stopped = event.matches; updatePause(); schedule(); });
  controls.hidden = false;
  updatePause();
  schedule();
})();

// Auto-advance both homepage project galleries by one card, wrapping after the last.
(() => {
  document.querySelectorAll('[data-project-carousel]').forEach(root => {
    const track = root.querySelector('.project-carousel-track');
    const controls = root.querySelector('.project-carousel-controls');
    const pause = root.querySelector('[data-project-pause]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!track || track.children.length < 2 || !pause) return;
    let paused = reduced.matches, hovered = false, focused = false, visible = !('IntersectionObserver' in window);
    let timer, touchUntil = 0;
    const delay = track.classList.contains('portfolio-grid') ? 8500 : 6000;
    function advance(direction) {
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const step = track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
      if (step <= 0 || max <= 1) return;
      const position = track.scrollLeft;
      let next;
      if (direction > 0 && position >= max - 3) next = 0;
      else if (direction < 0 && position <= 3) next = max;
      else next = Math.max(0, Math.min(max, (Math.round(position / step) + direction) * step));
      const wraps = Math.abs(next - position) > step + 3;
      track.scrollTo({ left: next, behavior: reduced.matches || wraps ? 'instant' : 'smooth' });
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || hovered || focused || !visible || document.hidden) return;
      timer = setTimeout(() => {
        if (Date.now() >= touchUntil) advance(1);
        schedule();
      }, Math.max(delay, touchUntil - Date.now()));
    }
    function updatePause() {
      pause.textContent = paused ? 'Play' : 'Pause';
      pause.setAttribute('aria-label', paused ? 'Start automatic rotation' : 'Pause automatic rotation');
    }
    root.querySelector('[data-project-prev]').addEventListener('click', () => { advance(-1); schedule(); });
    root.querySelector('[data-project-next]').addEventListener('click', () => { advance(1); schedule(); });
    pause.addEventListener('click', () => { paused = !paused; touchUntil = 0; updatePause(); schedule(); });
    track.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; schedule(); } });
    track.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') { hovered = false; schedule(); } });
    track.addEventListener('focusin', () => { focused = true; schedule(); });
    track.addEventListener('focusout', event => { if (!track.contains(event.relatedTarget)) { focused = false; schedule(); } });
    track.addEventListener('touchstart', () => { touchUntil = Date.now() + 15000; schedule(); }, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    if (reduced.addEventListener) reduced.addEventListener('change', event => { paused = event.matches; updatePause(); schedule(); });
    root.classList.add('project-carousel-ready');
    controls.hidden = false;
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        visible = entries.some(entry => entry.isIntersecting);
        schedule();
      }, { threshold: 0.05 });
      observer.observe(track);
    }
    updatePause();
    schedule();
  });
})();
