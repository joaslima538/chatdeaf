import './waves.js';

const launch = Date.parse(document.querySelector('time').dateTime);
const timer = document.querySelector('.timer');
const numbers = timer.querySelectorAll('strong');
const calendarButton = document.querySelector('#calendar');
const calendar = document.querySelector('#calendar-options');
const title = 'Lançamento do ChatDeaf.ia';
const url = location.protocol === 'file:' ? '' : location.origin + '/';

function updateCountdown() {
  const remaining = launch - Date.now();
  if (remaining <= 0) {
    calendar.close();
    timer.hidden = calendarButton.hidden = true;
    document.querySelector('h1').innerHTML = 'O <span>ChatDeaf</span> chegou.';
    document.querySelector('#open-chat').hidden = false;
    return;
  }

  const seconds = Math.ceil(remaining / 1000);
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60];
  numbers.forEach((node, i) => {
    const value = String(values[i]).padStart(2, '0');
    if (node.textContent !== value) node.textContent = value;
  });
  setTimeout(updateCountdown, remaining % 1000 || 1000);
}
updateCountdown();

function utc(timestamp) {
  return new Date(timestamp).toISOString().replace(/[-:]|\.\d{3}/g, '');
}

// UTC keeps the same launch instant for guests in other time zones.
const start = utc(launch);
const end = utc(launch + 30 * 60 * 1000);
const params = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: start + '/' + end,
  ctz: 'America/Sao_Paulo', details: url });
document.querySelector('#google').href = 'https://calendar.google.com/calendar/render?' + params;
calendarButton.addEventListener('click', () => {
  const event = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ChatDeaf.ia//PT-BR//EN',
    'BEGIN:VEVENT', 'UID:lancamento-20270111@chatdeaf.ia', 'DTSTAMP:' + utc(Date.now()),
    'DTSTART:' + start, 'DTEND:' + end, 'SUMMARY:' + title,
    ...(url ? ['URL:' + url] : []), 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
  document.querySelector('#ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(event);
  calendar.showModal();
});
calendar.querySelectorAll('a').forEach(link => link.addEventListener('click', () => calendar.close()));

const status = document.querySelector('[role="status"]');
let notification;
function notify(message) {
  status.textContent = message;
  clearTimeout(notification);
  notification = setTimeout(() => { status.textContent = ''; }, 3000);
}

document.querySelector('#share').addEventListener('click', async () => {
  const text = timer.hidden ? 'O ChatDeaf.ia chegou!' : 'O ChatDeaf.ia vem aí em 11 de janeiro de 2027!';
  if (navigator.share) {
    try {
      await navigator.share({ title: 'ChatDeaf.ia', text, ...(url && { url }) });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url || text);
    notify(url ? 'Link copiado!' : 'Mensagem copiada!');
  } catch {
    const field = document.querySelector('#link');
    field.value = url || text;
    if (!url) field.labels[0].textContent = 'Copie a mensagem para compartilhar';
    document.querySelector('#share-options').showModal();
    field.select();
  }
});
