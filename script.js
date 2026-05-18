'use strict';

// ═══════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════

const sections = {
  home:  document.getElementById('section-home'),
  mgm:   document.getElementById('section-mgm'),
  bonus: document.getElementById('section-bonus'),
};

// Maps bottom-nav tab index → screen key (null = stub)
const NAV_MAP = {
  0: 'home',
  1: 'mgm',
  2: 'home',
  3: null,
  4: null,
};

// Which tab index should appear active per screen
const ACTIVE_TAB = { home: 0, mgm: 1, bonus: 0 };

let navStack = ['home'];

function navigate(target, direction = 'forward') {
  if (!sections[target]) return;

  // Hide all sections
  Object.values(sections).forEach(s => {
    s.classList.remove('active', 'entering-back');
  });

  // Show target with correct entry direction
  const section = sections[target];
  section.classList.add('active');
  if (direction === 'back') section.classList.add('entering-back');

  // Update nav history
  if (direction === 'forward') {
    navStack.push(target);
  }

  // Scroll content to top
  const scroll = section.querySelector('.screen-scroll');
  if (scroll) scroll.scrollTop = 0;

  // Sync bottom nav active states
  syncBottomNav(target);
}

function goBack() {
  if (navStack.length > 1) {
    navStack.pop();
    navigate(navStack[navStack.length - 1], 'back');
  }
}

function syncBottomNav(screenKey) {
  const activeIndex = ACTIVE_TAB[screenKey] ?? 0;
  const section = sections[screenKey];
  section.querySelectorAll('.nav-item').forEach((item, i) => {
    item.classList.toggle('active', i === activeIndex);
    item.removeAttribute('aria-current');
    if (i === activeIndex) item.setAttribute('aria-current', 'page');
  });
}


// ═══════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════

function showToast(message, duration = 2600) {
  document.querySelector('.toast')?.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.textContent = message;
  document.body.appendChild(toast);

  // Double rAF ensures the element is painted before transition starts
  requestAnimationFrame(() => requestAnimationFrame(() => {
    toast.classList.add('toast--visible');
  }));

  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}


// ═══════════════════════════════════════════
// COPY LINK
// ═══════════════════════════════════════════

function handleCopy(btn) {
  navigator.clipboard?.writeText('arenacash.com/indica/ANACASH').catch(() => {});

  const prev = btn.textContent;
  btn.textContent = 'Copiado!';
  btn.classList.add('btn-copy--done');
  setTimeout(() => {
    btn.textContent = prev;
    btn.classList.remove('btn-copy--done');
  }, 2200);
}


// ═══════════════════════════════════════════
// MODAL HELPERS
// ═══════════════════════════════════════════

function openModal(innerHTML) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `<div class="modal-sheet">${innerHTML}</div>`;
  document.body.appendChild(overlay);

  requestAnimationFrame(() => requestAnimationFrame(() => {
    overlay.classList.add('modal-overlay--visible');
  }));

  function close() {
    overlay.classList.remove('modal-overlay--visible');
    setTimeout(() => overlay.remove(), 320);
  }

  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('[data-close]')?.addEventListener('click', close);

  return { overlay, close };
}


// ═══════════════════════════════════════════
// SHARE MODAL
// ═══════════════════════════════════════════

function showShareModal() {
  const { overlay, close } = openModal(`
    <div class="modal-handle" aria-hidden="true"></div>
    <h3 class="modal-title">Compartilhar link</h3>
    <p class="modal-subtitle">arenacash.com/indica/<strong>ANACASH</strong></p>
    <div class="share-options">
      <button class="share-option" data-channel="whatsapp">
        <div class="share-icon share-icon--green">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        </div>
        <span>WhatsApp</span>
      </button>
      <button class="share-option" data-channel="copy">
        <div class="share-icon share-icon--gray">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        </div>
        <span>Copiar link</span>
      </button>
      <button class="share-option" data-channel="sms">
        <div class="share-icon share-icon--blue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        <span>SMS</span>
      </button>
      <button class="share-option" data-channel="email">
        <div class="share-icon share-icon--red">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        </div>
        <span>E-mail</span>
      </button>
    </div>
    <button class="btn-secondary full" data-close>Fechar</button>
  `);

  overlay.querySelectorAll('.share-option').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = btn.dataset.channel;
      if (ch === 'copy') {
        navigator.clipboard?.writeText('arenacash.com/indica/ANACASH').catch(() => {});
        showToast('Link copiado!');
      } else {
        showToast(`Abrindo ${btn.querySelector('span').textContent}…`);
      }
      close();
    });
  });
}


// ═══════════════════════════════════════════
// INVEST MODAL  (form with validation)
// ═══════════════════════════════════════════

function showInvestModal() {
  const { overlay, close } = openModal(`
    <div class="modal-handle" aria-hidden="true"></div>
    <h3 class="modal-title">Investir bônus</h3>
    <p class="modal-subtitle">Saldo disponível: <strong>R$ 30,00</strong></p>

    <div class="form-group">
      <label class="form-label" for="invest-amount">Valor a investir (R$)</label>
      <input
        id="invest-amount"
        class="form-input"
        type="number"
        inputmode="decimal"
        min="1" max="30" step="0.01"
        placeholder="0,00"
        autocomplete="off"
      >
      <p class="form-hint">Mínimo R$&nbsp;1,00 · Máximo R$&nbsp;30,00</p>
      <p class="form-error" id="err-amount" aria-live="polite"></p>
    </div>

    <div class="form-group">
      <label class="form-label" for="invest-product">Onde investir</label>
      <select id="invest-product" class="form-select">
        <option value="">Selecione um produto</option>
        <option value="cdb">CDB Banco Inter · 13,2% a.a.</option>
        <option value="lci">LCI Bradesco · 11,8% a.a.</option>
        <option value="tesouro">Tesouro Selic 2029 · 10,5% a.a.</option>
      </select>
      <p class="form-error" id="err-product" aria-live="polite"></p>
    </div>

    <button class="btn-primary full" id="btn-confirm-invest">Confirmar investimento</button>
    <button class="btn-secondary full" data-close style="margin-top:10px">Cancelar</button>
  `);

  const amountInput  = overlay.querySelector('#invest-amount');
  const productSelect = overlay.querySelector('#invest-product');
  const errAmount    = overlay.querySelector('#err-amount');
  const errProduct   = overlay.querySelector('#err-product');
  const confirmBtn   = overlay.querySelector('#btn-confirm-invest');

  // Clear errors on change
  amountInput.addEventListener('input', () => {
    errAmount.textContent = '';
    amountInput.classList.remove('input--error');
  });
  productSelect.addEventListener('change', () => {
    errProduct.textContent = '';
    productSelect.classList.remove('input--error');
  });

  confirmBtn.addEventListener('click', () => {
    let valid = true;
    const raw   = amountInput.value.trim();
    const value = parseFloat(raw);

    if (!raw || isNaN(value) || value < 1) {
      errAmount.textContent = 'Informe um valor de pelo menos R$ 1,00.';
      amountInput.classList.add('input--error');
      valid = false;
    } else if (value > 30) {
      errAmount.textContent = 'O valor máximo disponível é R$ 30,00.';
      amountInput.classList.add('input--error');
      valid = false;
    }

    if (!productSelect.value) {
      errProduct.textContent = 'Selecione onde você quer investir.';
      productSelect.classList.add('input--error');
      valid = false;
    }

    if (!valid) return;

    const formatted = value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    close();
    showToast(`R$ ${formatted} investidos com sucesso!`);
    setTimeout(() => navigate('home', 'back'), 900);
  });

  setTimeout(() => amountInput.focus(), 340);
}


// ═══════════════════════════════════════════
// WIRE UP ALL EVENTS
// ═══════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {

  // Activate app mode layout
  document.body.classList.add('app-mode');

  // Start on home
  navigate('home', 'forward');
  navStack = ['home'];

  // ── Screen 1: MGM banner CTA → screen 2
  document.querySelector('#section-home .btn-text')
    ?.addEventListener('click', () => navigate('mgm'));

  // ── Screen 2: back button
  document.querySelector('#section-mgm .screen-header-back .icon-btn')
    ?.addEventListener('click', goBack);

  // ── Screen 2: copy link
  document.querySelector('#section-mgm .btn-copy')
    ?.addEventListener('click', function () { handleCopy(this); });

  // ── Screen 2: share CTA
  document.querySelector('#section-mgm .btn-primary')
    ?.addEventListener('click', showShareModal);

  // ── Screen 3: invest now
  document.querySelector('#section-bonus .btn-primary')
    ?.addEventListener('click', showInvestModal);

  // ── Screen 3: see all referrals
  document.querySelector('#section-bonus .btn-secondary')
    ?.addEventListener('click', () => navigate('mgm'));

  // ── Bottom nav (each section has its own nav)
  Object.entries(sections).forEach(([screenKey, section]) => {
    section.querySelectorAll('.nav-item').forEach((item, tabIndex) => {
      item.addEventListener('click', () => {
        const target = NAV_MAP[tabIndex];
        if (target && target !== screenKey) {
          navigate(target);
        } else if (!target) {
          showToast('Essa seção não está neste protótipo.');
        }
      });
    });
  });

});
