const menu = document.querySelector('.toggle');
const nav = document.querySelector('#primary');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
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
    location.assign('https://wa.me/971526883774?text=' + encodeURIComponent(message));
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

// Homepage achievement counters: animate once on entry, preserve reduced-motion preference.
(()=>{const section=document.querySelector('.mats-stats');if(!section||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const counters=[...section.querySelectorAll('[data-mats-count]')];const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();const start=performance.now();const tick=now=>{const p=Math.min(1,(now-start)/1500);const eased=1-Math.pow(1-p,3);counters.forEach(el=>{el.textContent=Math.round(Number(el.dataset.matsCount)*eased).toLocaleString('en-US')});if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)},{threshold:0.15});observer.observe(section)})();
