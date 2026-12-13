const launchDate = Date.parse('2027-01-11T00:00:00-03:00');
const timer = document.querySelector('[data-countdown]');
const units = [...timer.querySelectorAll('[data-unit]')];
let interval;

function updateCountdown() {
  const remaining = Math.max(0, Math.ceil((launchDate - Date.now()) / 1000));
  if (remaining === 0) {
    clearInterval(interval);
    timer.hidden = true;
    document.querySelector('#launch-title').textContent = 'O ChatDeaf já chegou!';
    document.querySelector('#launch-zone').textContent = 'O chat já está disponível.';
    document.querySelector('[data-launch-label]').textContent = 'ChatDeaf disponível';
    document.querySelector('[data-cta-label]').textContent = 'CHATDEAF DISPONÍVEL';
    return false;
  }
  const values = [
    Math.floor(remaining / 86400),
    Math.floor((remaining % 86400) / 3600),
    Math.floor((remaining % 3600) / 60),
    remaining % 60
  ];
  units.forEach((node, index) => { node.textContent = String(values[index]).padStart(2, '0'); });
  return true;
}

if (updateCountdown()) interval = setInterval(updateCountdown, 1000);

const scenarios = [...document.querySelectorAll('[data-scenario]')];
scenarios.forEach(button => button.addEventListener('click', () => {
  scenarios.forEach(option => {
    const selected = option === button;
    option.setAttribute('aria-pressed', String(selected));
    document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
  });
}));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (!reducedMotion.matches) entry.target.classList.add('reveal-in');
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section));
}
