const CONFIG = {
  telegramUsername: 'ogyto',
  defaultMessage: 'Привет! Хочу обсудить дизайн карточки или превью.',
};

function buildTelegramUrl(message) {
  const text = message || CONFIG.defaultMessage;
  return `https://t.me/${CONFIG.telegramUsername}?text=${encodeURIComponent(text)}`;
}

function initTelegramLinks() {
  const links = document.querySelectorAll('[data-tg-message]');
  links.forEach((link) => {
    const message = link.getAttribute('data-tg-message');
    link.setAttribute('href', buildTelegramUrl(message));
  });
}

function initCompareSliders() {
  const sliders = document.querySelectorAll('.compare-slider');

  sliders.forEach((slider) => {
    const setPosition = (percent) => {
      const clamped = Math.max(0, Math.min(100, percent));
      const rounded = Math.round(clamped * 10) / 10;
      slider.style.setProperty('--pos', `${rounded}%`);
      slider.setAttribute('aria-valuenow', String(Math.round(rounded)));
    };

    const updateFromClientX = (clientX) => {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      const percent = ((clientX - rect.left) / rect.width) * 100;
      setPosition(percent);
    };

    let isDragging = false;

    slider.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      isDragging = true;
      slider.classList.add('is-dragging');
      if (slider.setPointerCapture) {
        try {
          slider.setPointerCapture(event.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable
        }
      }
      updateFromClientX(event.clientX);
    });

    slider.addEventListener('pointermove', (event) => {
      if (!isDragging) return;
      updateFromClientX(event.clientX);
    });

    const stopDragging = (event) => {
      if (!isDragging) return;
      isDragging = false;
      slider.classList.remove('is-dragging');
      if (slider.releasePointerCapture && event.pointerId !== undefined) {
        try {
          slider.releasePointerCapture(event.pointerId);
        } catch {
          // Ignore if already released
        }
      }
    };

    slider.addEventListener('pointerup', stopDragging);
    slider.addEventListener('pointercancel', stopDragging);

    slider.addEventListener('keydown', (event) => {
      const current = parseFloat(slider.getAttribute('aria-valuenow') || '50');
      const step = event.shiftKey ? 10 : 5;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPosition(current - step);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPosition(current + step);
      } else if (event.key === 'Home') {
        event.preventDefault();
        setPosition(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setPosition(100);
      }
    });
  });
}

function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.case-card');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      buttons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });
}

function initCurrencySwitch() {
  const buttons = document.querySelectorAll('.currency-switch [data-currency]');
  const priceCards = document.querySelectorAll('.price-card');
  if (!buttons.length || !priceCards.length) return;

  const paymentLabels = {
    kzt: 'тенге',
    crypto: 'крипте',
  };

  const applyCurrency = (currency) => {
    buttons.forEach((btn) => {
      const active = btn.getAttribute('data-currency') === currency;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    priceCards.forEach((card) => {
      const amountEl = card.querySelector('.price-card__amount');
      const oldEl = card.querySelector('.price-card__old');
      const saveEl = card.querySelector('.price-card__save');
      const unitEl = card.querySelector('.price-card__unit');
      const linkEl = card.querySelector('[data-tariff-name]');
      if (!amountEl) return;

      const suffix = currency === 'crypto' ? 'crypto' : 'kzt';
      const priceText = amountEl.getAttribute(`data-price-${suffix}`);
      if (priceText) {
        amountEl.textContent = priceText;
      }

      if (oldEl) {
        const oldText = oldEl.getAttribute(`data-old-${suffix}`);
        if (oldText) oldEl.textContent = oldText;
      }

      if (saveEl) {
        const saveText = saveEl.getAttribute(`data-save-${suffix}`);
        if (saveText) saveEl.textContent = saveText;
      }

      if (unitEl) {
        const unitText = unitEl.getAttribute(`data-unit-${suffix}`);
        if (unitText) unitEl.textContent = unitText;
      }

      if (linkEl && priceText) {
        const tariff = linkEl.getAttribute('data-tariff-name');
        const payIn = paymentLabels[currency] || 'тенге';
        const message = `Привет! Интересует тариф «${tariff}» (от ${priceText}, оплата в ${payIn}).`;
        linkEl.setAttribute('href', buildTelegramUrl(message));
      }
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const currency = btn.getAttribute('data-currency') || 'kzt';
      applyCurrency(currency);
    });
  });

  applyCurrency('kzt');
}

function initSmoothAnchors() {
  const header = document.querySelector('.header');
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      if (href === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const headerHeight = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTelegramLinks();
  initCurrencySwitch();
  initCompareSliders();
  initFilters();
  initSmoothAnchors();
});
