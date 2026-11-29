import { initTheme } from './theme.js';

initTheme();

document.querySelectorAll('.service-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!isOpen));
    panel.hidden = isOpen;
    trigger.querySelector('.service-plus').textContent = isOpen ? '+' : '−';
    trigger.closest('.service-item').classList.toggle('is-open', !isOpen);
  });
});

document.querySelectorAll('.quick-services a').forEach((link) => {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    const trigger = target.querySelector('.service-trigger');
    const panel = target.querySelector('.service-panel');
    if (trigger && panel && trigger.getAttribute('aria-expanded') !== 'true') {
      trigger.click();
    }
  });
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// КОНТАКТЫ КОМПАНИИ
// Укажите реальные данные только здесь, в кавычках.
// Телефон можно записать в любом привычном формате: +7 (900) 123-45-67.
const CONTACT_EMAIL = 'GSService64@yandex.ru';
const CONTACT_PHONE = '+7 (937) 022-22-15';

const emailIsSet = CONTACT_EMAIL.trim() !== '' && CONTACT_EMAIL !== 'EMAIL_COMPANY';
const phoneIsSet = CONTACT_PHONE.trim() !== '' && CONTACT_PHONE !== 'УКАЖИТЕ_ТЕЛЕФОН';

document.querySelectorAll('[data-email]').forEach((link) => {
  if (emailIsSet) {
    link.href = `mailto:${CONTACT_EMAIL.trim()}`;
    link.textContent = CONTACT_EMAIL.trim();
    link.removeAttribute('aria-disabled');
  } else {
    link.removeAttribute('href');
    link.textContent = 'E-mail пока не указан';
    link.setAttribute('aria-disabled', 'true');
  }
});

document.querySelectorAll('[data-phone]').forEach((link) => {
  if (phoneIsSet) {
    const phoneForLink = CONTACT_PHONE.replace(/[^\d+]/g, '');
    link.href = `tel:${phoneForLink}`;
    link.textContent = CONTACT_PHONE.trim();
    link.removeAttribute('aria-disabled');
  } else {
    link.removeAttribute('href');
    link.textContent = 'Телефон пока не указан';
    link.setAttribute('aria-disabled', 'true');
  }
});

// Дополнительные виды работ для выбранного направления.
const serviceSelectForWorks = document.querySelector('#request-form select[name="service"]');
const workTypesFieldset = document.getElementById('work-types-fieldset');
const workTypesOptions = document.getElementById('work-types-options');

function updateWorkTypeOptions() {
  if (!serviceSelectForWorks || !workTypesFieldset || !workTypesOptions) return;
  const selectedService = serviceSelectForWorks.value;
  const serviceArticle = [...document.querySelectorAll('.service-item')]
    .find((article) => article.querySelector('.service-title')?.textContent.trim() === selectedService);

  workTypesOptions.replaceChildren();
  if (!serviceArticle || !selectedService) {
    workTypesFieldset.hidden = true;
    return;
  }

  const workItems = [...serviceArticle.querySelectorAll('.service-panel .service-work-list li')]
    .map((item) => item.textContent.trim())
    .filter(Boolean);

  workItems.forEach((work, index) => {
    const label = document.createElement('label');
    label.className = 'work-type-option';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'work_types';
    checkbox.value = work;
    checkbox.id = `work-type-${index}`;
    const text = document.createElement('span');
    text.textContent = work;
    label.append(checkbox, text);
    workTypesOptions.append(label);
  });

  workTypesFieldset.hidden = workItems.length === 0;
}
serviceSelectForWorks?.addEventListener('change', updateWorkTypeOptions);
updateWorkTypeOptions();

// Кнопки в раскрывающихся услугах прокручивают к форме и выбирают направление.
document.querySelectorAll('.service-request').forEach((button) => {
  button.addEventListener('click', () => {
    const form = document.getElementById('request-form');
    const serviceSelect = form?.querySelector('select[name="service"]');
    const serviceName = button.dataset.service;
    if (serviceSelect && serviceName) {
      serviceSelect.value = serviceName;
      serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
    document.getElementById('contacts')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.location.hash = 'contacts';
    form?.querySelector('input[name="name"]')?.focus({ preventScroll: true });
  });
});

const form = document.getElementById('request-form');
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const status = document.getElementById('form-status');

  if (!emailIsSet) {
    status.textContent = 'Укажите e-mail компании в начале файла static/js/site.js. Сейчас заявка не может быть подготовлена.';
    return;
  }

  const subject = `Заявка с сайта — ${data.get('service')}`;
  const body = [
    `Имя: ${data.get('name')}`,
    `Телефон: ${data.get('phone')}`,
    `Направление: ${data.get('service')}`,
    `Выбранные виды работ: ${data.getAll('work_types').join(', ') || 'Не выбраны'}`,
    `Описание: ${data.get('message') || 'Не указано'}`
  ].join('\n');

  status.textContent = 'Открываем почтовое приложение. Если оно не открылось, проверьте настройки почты на устройстве или напишите нам напрямую.';
  window.location.href = `mailto:${CONTACT_EMAIL.trim()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Бесконечная галерея «Наши работы» с поддержкой перетаскивания.
const gallery = document.querySelector('.work-gallery-window');
const track = gallery?.querySelector('.work-gallery-track');
if (gallery && track) {
  let drag = null;

  gallery.addEventListener('pointerdown', (event) => {
    if ((event.pointerType === 'mouse' && event.button !== 0) ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    const offset = matrix.is2D ? matrix.m41 : 0;
    track.style.animation = 'none';
    track.style.transform = `translateX(${offset}px)`;
    drag = { id: event.pointerId, x: event.clientX, offset };
    gallery.setPointerCapture(event.pointerId);
  });

  gallery.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const step = (track.scrollWidth + gap) / 2;
    const offset = ((drag.offset + event.clientX - drag.x) % step + step) % step - step;
    track.style.transform = `translateX(${offset}px)`;
  });

  function resume(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const step = (track.scrollWidth + gap) / 2;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    const offset = matrix.is2D ? matrix.m41 : 0;
    track.style.transform = '';
    track.style.animation = '';
    track.style.animationDelay = `${(offset / step) * 40}s`;
    drag = null;
  }
  gallery.addEventListener('pointerup', resume);
  gallery.addEventListener('pointercancel', resume);
}
