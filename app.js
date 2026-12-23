'use strict';

const byId = id => document.getElementById(id);
const input = byId('bill');
const keypad = byId('keypad');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = cents => currency.format(cents / 100);
const defaultHint = byId('hint').textContent;

const root = document.documentElement;
const themeButton = byId('theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const sheet = byId('sheet');
const form = byId('preferences-form');
const factory = { rate: 20, direction: 'up', preferredEnding: 100 };

function read(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function store(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* Changes still apply for this session. */ }
}

let appearance = read('typpr.theme');
if (!['light', 'dark', 'system'].includes(appearance)) appearance = 'light';

function updateTheme() {
  const dark = appearance === 'dark' || (appearance === 'system' && systemDark.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  const label = dark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(root).getPropertyValue('--page').trim();
}

function setAppearance(value) {
  appearance = value;
  store('typpr.theme', value);
  updateTheme();
}

themeButton.onclick = () => setAppearance(root.dataset.theme === 'dark' ? 'light' : 'dark');
systemDark.addEventListener('change', updateTheme);
updateTheme();

function validSettings(values) {
  const { rate, direction, preferredEnding } = values ?? {};
  return {
    rate: Number.isInteger(rate) && rate >= 0 && rate <= 100 ? rate : factory.rate,
    direction: direction === 'down' ? 'down' : 'up',
    preferredEnding: [0, 25, 50, 75, 100].includes(preferredEnding) ? preferredEnding : factory.preferredEnding,
  };
}

let saved;
try { saved = JSON.parse(read('typpr.settings')); }
catch { /* Ignore malformed data. */ }

let bill = 0;
let remember = saved?.remember !== false;
let defaults = validSettings(saved?.defaults);
// Older versions saved the last three choices at the top level.
let current = remember ? validSettings(saved) : defaults;
let draft = defaults;
let announceTimer;

function applySettings() {
  const last = remember ? current : defaults;
  store('typpr.settings', JSON.stringify({ ...last, remember, defaults }));
  render();
}

// Reuse the calculator controls, giving the sheet independent labels and state.
const defaultControls = byId('settings').cloneNode(true);
defaultControls.id = 'defaults';
defaultControls.removeAttribute('aria-label');
for (const element of defaultControls.querySelectorAll('[id]')) {
  element.id = 'default-' + element.id;
}
for (const attr of ['aria-labelledby', 'aria-describedby']) {
  for (const element of defaultControls.querySelectorAll('[' + attr + ']')) {
    element.setAttribute(attr, 'default-' + element.getAttribute(attr));
  }
}
byId('defaults').replaceWith(defaultControls);

const renderCurrent = bindControls(byId('settings'), change => {
  current = { ...current, ...change };
  applySettings();
});
const renderDefaults = bindControls(defaultControls, change => {
  draft = { ...draft, ...change };
  byId('reset').textContent = 'Reset to Defaults';
  renderDefaults(draft);
});

function fillSheet(values, theme, keepLast) {
  draft = values;
  renderDefaults(draft);
  byId('remember').checked = keepLast;
  form.elements.appearance.value = theme;
}

let resetting = false;
form.oninput = () => { byId('reset').textContent = 'Reset to Defaults'; };
byId('preferences').onclick = () => {
  resetting = false;
  byId('reset').textContent = 'Reset to Defaults';
  fillSheet(defaults, appearance, remember);
  sheet.showModal();
  sheet.scrollTop = 0;
};
byId('cancel').onclick = () => sheet.close();
sheet.onclick = event => {
  if (event.target === sheet) sheet.close();
};
byId('reset').onclick = () => {
  resetting = true;
  byId('reset').textContent = 'Defaults Restored';
  fillSheet(factory, 'light', true);
};

form.onsubmit = event => {
  event.preventDefault();
  // Changing appearance alone should never change an active calculation.
  if (resetting || Object.keys(draft).some(key => draft[key] !== defaults[key])) {
    current = draft;
  }
  defaults = draft;
  remember = byId('remember').checked;
  setAppearance(form.elements.appearance.value);
  sheet.close();
  applySettings();
};

function bindControls(panel, onChange) {
  const [minus, plus] = panel.querySelectorAll('.stepper button');
  const output = panel.querySelector('output');
  const directions = panel.querySelectorAll('[data-direction]');
  const choices = panel.querySelector('.increment .segments');
  const increments = [...choices.querySelectorAll('[data-increment]')];
  const help = panel.querySelector('.increment p');

  for (const button of directions) {
    button.onclick = () => onChange({ direction: button.dataset.direction });
  }
  for (const button of increments) {
    button.onclick = () => onChange({ preferredEnding: Number(button.dataset.increment) });
  }

  // Defaults apply to future bills, so all cent endings are available in the sheet.
  return function update({ rate, direction, preferredEnding }, amount = 0) {
    const result = calculate(amount, rate, preferredEnding, direction);
    output.textContent = rate + '%';
    minus.disabled = rate === 0;
    plus.disabled = rate === 100;
    minus.onclick = () => onChange({ rate: rate - 1 });
    plus.onclick = () => onChange({ rate: rate + 1 });

    // Keep the keyboard and screen reader order in sync with the previews.
    if (choices.dataset.direction !== direction) {
      const quarters = increments.slice(1, -1);
      if (direction === 'down') quarters.reverse();
      choices.lastElementChild.before(...quarters);
      choices.dataset.direction = direction;
    }
    for (const button of directions) {
      button.disabled = !rate || !result.selected;
      button.setAttribute('aria-pressed', button.dataset.direction === direction);
    }
    for (const button of increments) {
      const value = Number(button.dataset.increment);
      button.disabled = !rate || !result.available.includes(value);
      button.setAttribute('aria-pressed', value === result.selected);
      const preview = button.querySelector('small');
      preview.textContent = !amount || !rate ? '' : button.disabled ? '—' : money(result.totals[value]);
    }
    choices.classList.toggle('wide', Math.max(...Object.values(result.totals)) >= 100000);
    if (!rate) help.textContent = 'Choose a tip above 0% to enable rounding.';
    else if (amount && result.available.length < increments.length) {
      help.textContent = direction === 'up' ? 'Dimmed options would round down.' : 'Dimmed options would round up.';
    } else help.textContent = '';
    return result;
  };
}

function render() {
  const { rate, direction, preferredEnding } = current;
  const result = renderCurrent(current, bill);
  input.value = money(bill);
  input.classList.toggle('long', bill >= 100000);
  const ending = result.selected === 100 ? '$1' : result.selected + '¢';
  const rounding = result.selected && rate ? `Round ${direction} to ${ending}` : 'No rounding';
  const hint = result.belowBill ? byId('warning').textContent : `${rate}% tip · ${rounding}`;
  byId('hint').textContent = !bill ? defaultHint : keypad.hidden ? '' : hint;
  const comparison = byId('comparison');
  comparison.classList.toggle('single', !rate || !preferredEnding);
  comparison.classList.toggle('long', Math.max(result.subtotal, result.total) >= 100000);
  byId('base-bill').textContent = money(bill);
  byId('base-tip').textContent = money(result.baseTip);
  byId('base-rate').textContent = rate.toFixed(2) + '%';
  byId('subtotal').textContent = money(result.subtotal);
  const actual = result.actual === null ? '—' : result.actual.toFixed(2) + '%';
  const total = byId('total');
  const formatted = money(result.total);
  if (total.textContent !== formatted && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    total.animate([{ opacity: .68 }, { opacity: 1 }], { duration: 160 });
  }
  total.textContent = formatted;
  byId('original').textContent = money(bill);
  byId('actual').textContent = actual;
  byId('tip').textContent = money(result.tip);
  byId('warning').hidden = !result.belowBill || !keypad.hidden;
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    byId('announcement').textContent = bill
      ? `Final tip ${money(result.tip)}, ${actual} effective tip. Total ${money(result.total)}. ` +
        (result.belowBill ? byId('warning').textContent : '')
      : 'Bill cleared';
  }, 350);
}

function append(digits) {
  if (!/^\d+$/.test(digits)) {
    byId('hint').textContent = 'Use digits only, including cents.';
    return;
  }
  const next = Number(String(bill) + digits);
  if (next > 9999999) {
    byId('hint').textContent = 'Maximum bill is $99,999.99';
    return;
  }
  bill = next;
  render();
}

function erase() {
  bill = Math.floor(bill / 10);
  render();
}

function edit(open) {
  keypad.hidden = !open;
  byId('settings').hidden = open;
  if (!open) input.focus({ preventScroll: true });
  render();
}

input.addEventListener('click', () => edit(true));
input.addEventListener('paste', event => {
  event.preventDefault();
  append(event.clipboardData.getData('text'));
});
input.addEventListener('beforeinput', event => {
  event.preventDefault();
  if (event.inputType === 'deleteContentBackward') erase();
  else if (event.data) append(event.data);
});
input.addEventListener('input', render);

document.addEventListener('keydown', event => {
  if (sheet.open || event.metaKey || event.ctrlKey || event.altKey) return;
  if (/^[0-9]$/.test(event.key)) {
    if (keypad.hidden) {
      input.focus();
      edit(true);
    }
    append(event.key);
  } else if (event.key === 'Backspace') {
    erase();
  } else if (event.key === 'Enter' && event.target === input) {
    edit(keypad.hidden);
  } else if (event.key === 'Escape' && !keypad.hidden) {
    edit(false);
  } else return;
  event.preventDefault();
});

keypad.addEventListener('click', event => {
  const key = event.target.closest('button');
  if (!key) return;
  if (key.id === 'done') edit(false);
  else if (key.id === 'backspace') erase();
  else append(key.textContent);
});
document.addEventListener('click', event => {
  if (!keypad.hidden && !event.target.closest('.entry, #keypad, header, dialog')) edit(false);
});
byId('clear').onclick = () => {
  bill = 0;
  if (!remember) current = defaults;
  render();
};

render();
if (location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed', error));
}
