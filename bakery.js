'use strict';

const menu = Array.from(document.querySelectorAll('#menu article'));
const filters = document.querySelector('#filters');
filters.addEventListener('click', event => {
  const choice = event.target.closest('button');
  if (!choice) return;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === choice));
  }
  for (const item of menu) {
    item.hidden = choice.textContent !== 'All' && choice.textContent !== item.dataset.group;
  }
});

// All six products share one viewer. The second cookie design has the same order page.
const pictures = menu.map(item => ({
  product: item.id,
  url: item.querySelector('img').getAttribute('src'),
  alt: item.querySelector('img').alt,
  name: item.querySelector('h3').textContent,
  price: item.querySelector('strong').textContent,
  order: item.querySelector('a').href
}));
pictures.splice(2, 0, { ...pictures[1], url: 'photos/cookie2.jpg',
  alt: 'A second cookie cake with a green border and piped woodland scene' });
const viewer = document.querySelector('dialog');
const enlarged = document.querySelector('#enlarged');
let current = 0;

function displayPhoto(index) {
  current = (index + pictures.length) % pictures.length;
  const picture = pictures[current];
  enlarged.src = picture.url;
  enlarged.alt = picture.alt;
  document.querySelector('#caption').textContent = picture.name + ' · ' + picture.price;
  document.querySelector('#position').textContent = 'Photo ' + (current + 1) + ' of ' + pictures.length;
  document.querySelector('#detail').href = picture.order;
}

for (const button of document.querySelectorAll('[data-view]')) {
  button.addEventListener('click', () => {
    displayPhoto(pictures.findIndex(p => p.product === button.dataset.view));
    if (!viewer.open) viewer.showModal();
  });
}
viewer.querySelector('[aria-label="Close"]').onclick = () => viewer.close();
viewer.querySelector('[aria-label="Previous photo"]').onclick = () => displayPhoto(current - 1);
viewer.querySelector('[aria-label="Next photo"]').onclick = () => displayPhoto(current + 1);
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') displayPhoto(current - 1);
  if (e.key === 'ArrowRight') displayPhoto(current + 1);
});
viewer.addEventListener('click', e => {
  if (e.target === viewer) viewer.close();
});

// Date-only arithmetic avoids DST offsets. "Today" always means the bakery's day.
const input = document.querySelector('#occasion');
const dates = document.querySelector('#dates');
const notice = document.querySelector('#notice');
const day = 86400000;
const localDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
});
const shortDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric'
});

function updateDates() {
  input.min = localDay.format(new Date());
  const today = Date.parse(input.min);
  const event = input.valueAsNumber;
  dates.hidden = true;
  if (!Number.isFinite(event)) {
    notice.textContent = 'Plan for a $10 rush fee less than two weeks out.';
    return;
  }
  if (event < today || event > Date.UTC(9999,11,31)) {
    notice.textContent = 'Choose a current or future date.';
    return;
  }
  const friday = event - ((new Date(event).getUTCDay() + 2) % 7) * day;
  if (friday < today) {
    notice.textContent = 'The usual Friday pickup has passed. Ask the bakery about another day.';
    return;
  }
  dates.querySelectorAll('time').forEach((time, i) => {
    const d = new Date(friday - [0,14,7][i] * day);
    time.dateTime = d.toISOString().slice(0,10);
    time.textContent = shortDate.format(d);
  });
  dates.hidden = false;
  notice.textContent = friday - today < 14 * day
    ? 'Less than two weeks away. The bakery lists a $10 rush fee. Ask about availability and payment timing first.'
    : 'Request by the two-week mark to avoid the $10 rush fee. The deposit is due within 48 hours.';
}
input.addEventListener('input', updateDates);
input.addEventListener('focus', updateDates);
window.addEventListener('pageshow', updateDates);
updateDates();
