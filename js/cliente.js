(() => {
  'use strict';

  const STORAGE_KEYS = {
    ORDERS: 'liga_pizza_orders_v1',
    CUSTOMERS: 'liga_pizza_customers_v1',
    SESSION_CUSTOMER_ID: 'liga_pizza_session_customer_id_v1',
    CLIENT_THEME: 'liga_pizza_client_theme_v1',
    STORE_CONFIG: 'liga_pizza_store_config_v1',
    HIDDEN_ORDERS: 'liga_pizza_hidden_client_orders_v1'
  };

  const DEFAULT_STORE_CONFIG = {
    name: 'Liga da Pizza',
    minOrder: 0,
    deliveryFee: 8.0,
    eta: '35–50 min',
    pointsPerReal: 1,
    address: "Rua José Firmino de Santa'Ana Filho, 80 — Jardim São Sebastião",
    city: 'Monte Azul Paulista — SP',
    cep: '14730-000, Brasil',
    hours: {
      0: '18:00-23:30',
      1: '',
      2: '18:00-23:30',
      3: '18:00-23:30',
      4: '18:00-23:30',
      5: '18:00-00:30',
      6: '18:00-00:30'
    },
    specialDate: '',
    specialHours: '',
    payments: {
      pix: true,
      googlePay: true,
      nubank: true,
      creditOnline: true,
      cashDelivery: true,
      cardDelivery: true
    },
    promo: {
      title: 'Combo Especial da Casa',
      description: 'Pizza Grande selecionada com condição promocional no aplicativo.',
      oldPrice: 64.0,
      newPrice: 54.9,
      condition: 'Válido enquanto durar a campanha • Cupom demonstrativo: LIGA10'
    },
    season: {
      active: true,
      title: 'Destaques do fim de ano',
      period: 'Dezembro / Fim de ano',
      description: 'Edição sazonal configurável no painel administrativo.'
    }
  };

  const CATEGORIES = [
    { id: 'destaques', label: 'Destaques do fim de ano', desc: 'Seleção sazonal para as celebrações de fim de ano.' },
    { id: 'pizzas', label: 'Pizzas', desc: 'Massas artesanais, sabores clássicos e opção meio a meio.' },
    { id: 'esfihas', label: 'Esfihas', desc: 'Assadas na hora com recheios caprichados.' },
    { id: 'calzones', label: 'Calzones', desc: 'Massa dobrada e selada no forno.' },
    { id: 'doces', label: 'Doces', desc: 'Sobremesas para encerrar o pedido.' },
    { id: 'bebidas', label: 'Bebidas', desc: 'Refrigerantes, sucos e opções geladas.' }
  ];

  const FALLBACK_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#f3f1ec"/><circle cx="160" cy="90" r="46" fill="#ea580c" opacity="0.18"/><path d="M160 48 L202 126 C174 140 146 140 118 126 Z" fill="#ea580c" opacity="0.75"/></svg>`
  );

  const MENU_ITEMS = [
    {
      id: 'fim-ano-1',
      category: 'destaques',
      name: 'Pizza Especial de Fim de Ano',
      ingredients: 'Mussarela, presunto royale, azeitonas verdes e orégano (item demonstrativo).',
      price: 59.9,
      badge: 'Novidade',
      canHalf: true,
      img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'pizza-1',
      category: 'pizzas',
      name: 'Calabresa Artesanal',
      ingredients: 'Molho de tomate, mussarela, calabresa fatiada, cebola e orégano.',
      price: 48.0,
      badge: 'Mais pedida',
      canHalf: true,
      img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'pizza-2',
      category: 'pizzas',
      name: 'Margherita Clássica',
      ingredients: 'Molho de tomate, mussarela, rodelas de tomate e manjericão fresco.',
      price: 46.0,
      badge: '',
      canHalf: true,
      img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'pizza-3',
      category: 'pizzas',
      name: 'Frango com Catupiry',
      ingredients: 'Molho de tomate, frango desfiado temperado e requeijão cremoso.',
      price: 50.0,
      badge: 'Mais pedida',
      canHalf: true,
      img: 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'esfiha-1',
      category: 'esfihas',
      name: 'Esfiha de Carne Temperada',
      ingredients: 'Carne moída refogada com especiarias suaves e limão.',
      price: 6.5,
      badge: 'Mais pedida',
      canHalf: false,
      img: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'esfiha-2',
      category: 'esfihas',
      name: 'Esfiha de Queijo',
      ingredients: 'Mix de queijos derretidos com toque de orégano.',
      price: 6.5,
      badge: '',
      canHalf: false,
      img: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'calzone-1',
      category: 'calzones',
      name: 'Calzone Quatro Queijos',
      ingredients: 'Massa assada recheada com mussarela, provolone, parmesão e catupiry.',
      price: 34.0,
      badge: 'Novidade',
      canHalf: false,
      img: 'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'doce-1',
      category: 'doces',
      name: 'Pizza Doce de Brigadeiro',
      ingredients: 'Chocolate ao leite, granulado e toque de leite condensado.',
      price: 49.0,
      badge: 'Promoção',
      canHalf: true,
      img: 'https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?auto=format&fit=crop&w=600&q=75'
    },
    {
      id: 'bebida-1',
      category: 'bebidas',
      name: 'Refrigerante Cola 2L',
      ingredients: 'Garrafa 2 litros gelada.',
      price: 14.0,
      badge: '',
      canHalf: false,
      img: 'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=600&q=75'
    }
  ];

  const PIZZA_SIZES = [
    { id: 'brotinho', label: 'Brotinho (4 fatias)', multiplier: 0.75, maxFlavors: 1 },
    { id: 'media', label: 'Média (6 fatias)', multiplier: 0.9, maxFlavors: 2 },
    { id: 'grande', label: 'Grande (8 fatias)', multiplier: 1.0, maxFlavors: 2 },
    { id: 'familia', label: 'Família (12 fatias)', multiplier: 1.25, maxFlavors: 2 }
  ];

  const PIZZA_CRUSTS = [
    { id: 'tradicional', label: 'Borda tradicional', price: 0 },
    { id: 'catupiry', label: 'Borda recheada Catupiry', price: 8.0 },
    { id: 'cheddar', label: 'Borda recheada Cheddar', price: 8.0 }
  ];

  const PIZZA_EXTRAS = [
    { id: 'extra-azeitona', label: 'Azeitonas extras', price: 4.0 },
    { id: 'extra-oregano', label: 'Orégano e azeite extra', price: 2.0 },
    { id: 'extra-mussarela', label: 'Camada extra de mussarela', price: 7.0 }
  ];

  const REWARDS = [
    { id: 'rew-1', title: 'Esfiha Cortesia', points: 60 },
    { id: 'rew-2', title: 'Refrigerante 2L Cortesia', points: 120 },
    { id: 'rew-3', title: 'Pizza Média Selecionada', points: 250 }
  ];

  let cart = [];
  let activeCategoryFilter = 'TODOS';
  let activeRankPeriod = 'week';
  let collapsedSections = {};
  let confirmCallback = null;

  let pizzaBuilderState = {
    step: 1,
    sizeId: 'grande',
    flavors: [],
    crustId: 'tradicional',
    extras: []
  };

  const $ = (sel) => document.querySelector(sel);

  function formatBRL(val) {
    return Number(val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"');
  }

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getStoreConfig() {
    const saved = loadJson(STORAGE_KEYS.STORE_CONFIG, {});
    return {
      ...DEFAULT_STORE_CONFIG,
      ...saved,
      hours: { ...DEFAULT_STORE_CONFIG.hours, ...(saved.hours || {}) },
      payments: { ...DEFAULT_STORE_CONFIG.payments, ...(saved.payments || {}) },
      promo: { ...DEFAULT_STORE_CONFIG.promo, ...(saved.promo || {}) },
      season: { ...DEFAULT_STORE_CONFIG.season, ...(saved.season || {}) }
    };
  }

  function getOrders() {
    const list = loadJson(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveOrders(list) {
    saveJson(STORAGE_KEYS.ORDERS, list);
  }

  function getCustomers() {
    const list = loadJson(STORAGE_KEYS.CUSTOMERS, []);
    if (!Array.isArray(list)) return [];
    let changed = false;
    const migrated = list.map((c) => {
      const copy = { ...c };
      if (!copy.codigoFidelidade) {
        copy.codigoFidelidade = generateUniqueCode(list);
        changed = true;
      }
      if (!copy.pin) {
        copy.pin = '1234';
        changed = true;
      }
      if (typeof copy.points !== 'number') {
        copy.points = 0;
        changed = true;
      }
      if (!Array.isArray(copy.history)) {
        copy.history = [];
        changed = true;
      }
      return copy;
    });
    if (changed) saveJson(STORAGE_KEYS.CUSTOMERS, migrated);
    return migrated;
  }

  function saveCustomers(list) {
    saveJson(STORAGE_KEYS.CUSTOMERS, list);
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function generateUniqueCode(existingList) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const rand = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const used = new Set((existingList || []).map((c) => c.codigoFidelidade));
    let code = '';
    do {
      code = `LP-${rand(4)}-${rand(3)}`;
    } while (used.has(code));
    return code;
  }

  function getCurrentCustomer() {
    const id = localStorage.getItem(STORAGE_KEYS.SESSION_CUSTOMER_ID);
    if (!id) return null;
    return getCustomers().find((c) => c.id === id) || null;
  }

  function setSessionCustomerId(id) {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.SESSION_CUSTOMER_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION_CUSTOMER_ID);
    }
  }

  function applyClientTheme(theme) {
    const valid = theme === 'dark' ? 'dark' : 'light';
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(`theme-${valid}`);
    localStorage.setItem(STORAGE_KEYS.CLIENT_THEME, valid);
    const icon = $('#themeIcon');
    if (icon) icon.textContent = valid === 'light' ? '🌙' : '☀️';
  }

  function evaluateStoreHours(cfg, now = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    const isoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const minutesNow = now.getHours() * 60 + now.getMinutes();

    const parseWindow = (rangeStr) => {
      if (!rangeStr) return null;
      const clean = rangeStr.trim().toUpperCase();
      if (clean === 'FECHADO') return { closed: true };
      const parts = rangeStr.split('-').map((s) => s.trim());
      if (parts.length !== 2) return null;
      const [h1, m1] = parts[0].split(':').map(Number);
      const [h2, m2] = parts[1].split(':').map(Number);
      if ([h1, m1, h2, m2].some(Number.isNaN)) return null;
      const start = h1 * 60 + m1;
      let end = h2 * 60 + m2;
      if (end <= start) end += 24 * 60;
      return { closed: false, start, end };
    };

    const todayDow = now.getDay();
    const yesterdayDow = (todayDow + 6) % 7;

    const todaySpec = cfg.specialDate && cfg.specialDate === isoDate ? parseWindow(cfg.specialHours) : null;
    const todayRule = todaySpec || parseWindow(cfg.hours[todayDow]);
    const yestRule = parseWindow(cfg.hours[yesterdayDow]);

    if (yestRule && !yestRule.closed && yestRule.end > 24 * 60) {
      if (minutesNow < yestRule.end - 24 * 60) {
        return { isOpen: true, label: 'Loja aberta' };
      }
    }

    if (!todayRule || todayRule.closed) {
      return { isOpen: false, label: 'Loja fechada hoje' };
    }

    if (minutesNow >= todayRule.start && minutesNow <= todayRule.end) {
      return { isOpen: true, label: 'Loja aberta' };
    }

    if (minutesNow < todayRule.start) {
      const openH = pad(Math.floor(todayRule.start / 60));
      const openM = pad(todayRule.start % 60);
      const timeLabel = openM === '00' ? `${openH}h` : `${openH}:${openM}`;
      return { isOpen: false, label: `Loja fechada, abre hoje às ${timeLabel}` };
    }

    return { isOpen: false, label: 'Loja fechada no momento' };
  }

  function renderMoreInfoTab() {
    const cfg = getStoreConfig();
    const status = evaluateStoreHours(cfg);

    const badge = $('#storeStatusBadge');
    if (badge) {
      badge.textContent = status.label;
      badge.className = `store-status ${status.isOpen ? 'open' : 'closed'}`;
    }

    if ($('#infoStatusNow')) $('#infoStatusNow').textContent = status.label;
    if ($('#deliveryEtaBadge')) $('#deliveryEtaBadge').textContent = `• Entrega estimada: ${cfg.eta || '35–50 min'}`;

    const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const hoursList = $('#storeHoursList');
    if (hoursList) {
      hoursList.innerHTML = dayNames.map((name, idx) => {
        const val = cfg.hours[idx];
        return `<li><span>${name}</span><strong>${escapeHtml(val || 'Fechado')}</strong></li>`;
      }).join('');
    }

    const specNote = $('#storeSpecialHoursNote');
    if (specNote) {
      specNote.textContent = cfg.specialDate && cfg.specialHours
        ? `Exceção (${cfg.specialDate}): ${cfg.specialHours}`
        : '';
    }

    const minOrderEl = $('#minOrderHighlight');
    if (minOrderEl) {
      minOrderEl.textContent = Number(cfg.minOrder) > 0
        ? `Pedido mínimo: ${formatBRL(cfg.minOrder)}`
        : 'Sem pedido mínimo';
    }

    const payInfo = $('#paymentMethodsInfo');
    if (payInfo) {
      const online = [
        cfg.payments.pix && 'Pix',
        cfg.payments.googlePay && 'Google Pay',
        cfg.payments.nubank && 'Nubank',
        cfg.payments.creditOnline && 'Cartão de crédito (online)'
      ].filter(Boolean);

      const delivery = [
        cfg.payments.cashDelivery && 'Dinheiro',
        cfg.payments.cardDelivery && 'Cartões'
      ].filter(Boolean);

      payInfo.innerHTML = `
        <div>
          <span class="category-desc">Pagamento online</span>
          <div class="payment-pills">${online.length ? online.map((m) => `<span class="pay-chip">${escapeHtml(m)}</span>`).join('') : '<span class="category-desc">Nenhum ativo</span>'}</div>
        </div>
        <div>
          <span class="category-desc">Pagamento na entrega</span>
          <div class="payment-pills">${delivery.length ? delivery.map((m) => `<span class="pay-chip">${escapeHtml(m)}</span>`).join('') : '<span class="category-desc">Nenhum ativo</span>'}</div>
        </div>
      `;
    }

    const fullAddr = `${cfg.address} — ${cfg.city}, ${cfg.cep}`;
    const addrEl = $('#storeAddressText');
    if (addrEl) addrEl.textContent = fullAddr;

    const mapsLink = $('#storeMapsLink');
    if (mapsLink) {
      mapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddr)}`;
    }
  }

  function renderOffersAndSeason() {
    const cfg = getStoreConfig();
    const promoEl = $('#promoBannerContent');
    if (promoEl) {
      promoEl.innerHTML = `
        <div class="promo-banner">
          <img src="https://images.unsplash.com/photo-1590947132387-155cc02f3235?auto=format&fit=crop&w=500&q=75" alt="${escapeHtml(cfg.promo.title)}" class="promo-img" onerror="this.src='${FALLBACK_IMG}'">
          <div>
            <div style="font-weight:800;font-size:0.98rem;">${escapeHtml(cfg.promo.title)}</div>
            <p class="category-desc">${escapeHtml(cfg.promo.description)}</p>
            <div style="margin-top:6px;">
              <span class="price-old">${formatBRL(cfg.promo.oldPrice)}</span>
              <span class="price-now">${formatBRL(cfg.promo.newPrice)}</span>
            </div>
            <p class="category-desc" style="margin-top:4px;">${escapeHtml(cfg.promo.condition)}</p>
            <button type="button" id="btnApplyPromoOffer" class="btn btn-promo btn-sm" style="margin-top:8px;">Aplicar oferta ao carrinho</button>
          </div>
        </div>
      `;
      $('#btnApplyPromoOffer')?.addEventListener('click', () => {
        addToCart({
          id: 'promo-oferta',
          productId: 'promo-oferta',
          name: `${cfg.promo.title} (Oferta)`,
          price: Number(cfg.promo.newPrice) || 54.9,
          qty: 1,
          meta: cfg.promo.condition
        });
      });
    }

    const seasonBox = $('#seasonalHighlightBox');
    if (seasonBox) {
      if (cfg.season && cfg.season.active) {
        seasonBox.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong>${escapeHtml(cfg.season.title || 'Destaques do fim de ano')}</strong>
            <span class="badge-discount">${escapeHtml(cfg.season.period || 'Temporada')}</span>
          </div>
          <p style="margin-top:4px;">${escapeHtml(cfg.season.description || '')}</p>
        `;
      } else {
        seasonBox.innerHTML = `<span>Campanha sazonal desativada no momento.</span>`;
      }
    }
  }

  function renderRanking() {
    const grid = $('#rankingGrid');
    if (!grid) return;

    const now = Date.now();
    const days = activeRankPeriod === 'week' ? 7 : activeRankPeriod === 'month' ? 30 : 90;
    const cutoff = now - days * 24 * 60 * 60 * 1000;

    const orders = getOrders().filter((o) => {
      if (!o || o.status === 'CANCELADO') return false;
      const validAttendance = o.status === 'ENTREGUE' || o.origem === 'MESA' || o.paid === true;
      if (!validAttendance) return false;
      const ts = o.createdAt ? new Date(o.createdAt).getTime() : now;
      return ts >= cutoff;
    });

    const tally = new Map();
    orders.forEach((order) => {
      const seenInOrder = new Set();
      const items = Array.isArray(order.items) ? order.items : [];
      items.forEach((item) => {
        const key = item.productId || item.name;
        if (!key || seenInOrder.has(key)) return;
        seenInOrder.add(key);
        const qty = Number(item.qty) || 1;
        tally.set(key, (tally.get(key) || 0) + qty);
      });
    });

    const ranked = MENU_ITEMS
      .map((item) => ({ item, sold: tally.get(item.id) || tally.get(item.name) || 0 }))
      .filter((entry) => entry.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4);

    if (!ranked.length) {
      grid.innerHTML = `<p class="category-desc">Ainda não há pedidos concluídos suficientes neste período para formar o ranking.</p>`;
      return;
    }

    grid.innerHTML = ranked.map((entry, idx) => `
      <div class="rank-item">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <span class="product-tag" style="position:static;">#${idx + 1} mais pedido</span>
          <span class="badge-discount">${entry.sold} un.</span>
        </div>
        <div class="product-name">${escapeHtml(entry.item.name)}</div>
        <p class="product-ingredients">${escapeHtml(entry.item.ingredients)}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;">
          <strong class="product-price">${formatBRL(entry.item.price)}</strong>
          <button type="button" class="btn btn-primary btn-sm" data-quick-add="${escapeHtml(entry.item.id)}">+ Adicionar</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = MENU_ITEMS.find((m) => m.id === btn.dataset.quickAdd);
        if (prod) addToCart({ id: prod.id, productId: prod.id, name: prod.name, price: prod.price, qty: 1 });
      });
    });
  }

  function getVisibleCategories() {
    const cfg = getStoreConfig();
    return CATEGORIES.filter((c) => c.id !== 'destaques' || (cfg.season && cfg.season.active !== false));
  }

  function renderCategoryNavigationAndMenu() {
    const searchTerm = ($('#searchInput')?.value || '').trim().toLowerCase();
    const visibleCats = getVisibleCategories();

    const strip = $('#categoryStrip');
    if (strip) {
      const pillsHtml = [
        `<button type="button" class="cat-chip ${activeCategoryFilter === 'TODOS' ? 'active' : ''}" data-select-cat="TODOS">Todos</button>`,
        ...visibleCats.map((cat) => {
          const isActive = activeCategoryFilter === cat.id;
          return `<button type="button" class="cat-chip ${isActive ? 'active' : ''}" data-select-cat="${cat.id}">${escapeHtml(cat.label)}</button>`;
        })
      ].join('');

      strip.innerHTML = pillsHtml;

      strip.querySelectorAll('[data-select-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.selectCat;
          activeCategoryFilter = picked;
          if (picked !== 'TODOS' && collapsedSections[picked]) {
            collapsedSections[picked] = false;
          }
          renderCategoryNavigationAndMenu();
        });
      });
    }

    const container = $('#menuSectionsContainer');
    if (!container) return;

    const catsToRender = activeCategoryFilter === 'TODOS'
      ? visibleCats
      : visibleCats.filter((c) => c.id === activeCategoryFilter);

    container.innerHTML = catsToRender.map((cat) => {
      const items = MENU_ITEMS.filter((p) => {
        if (p.category !== cat.id) return false;
        if (!searchTerm) return true;
        return p.name.toLowerCase().includes(searchTerm) || p.ingredients.toLowerCase().includes(searchTerm);
      });

      const isCollapsed = !!collapsedSections[cat.id];

      return `
        <section class="category-block ${isCollapsed ? 'collapsed' : ''}" id="cat-section-${cat.id}">
          <button type="button" class="category-toggle" data-toggle-section="${cat.id}" aria-expanded="${!isCollapsed}">
            <div>
              <div class="category-title-group">
                <h2>${escapeHtml(cat.label)}</h2>
                <span class="count-pill">${items.length} ${items.length === 1 ? 'item' : 'itens'}</span>
              </div>
              <p class="category-desc">${escapeHtml(cat.desc)}</p>
            </div>
            <span class="chevron" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
            </span>
          </button>
          <div class="accordion-collapse">
            <div class="accordion-body">
              <div class="accordion-content">
                <div class="products-grid">
                  ${items.length ? items.map((prod) => `
                    <article class="product-card">
                      <div class="product-media">
                        <img src="${escapeHtml(prod.img)}" alt="${escapeHtml(prod.name)}" loading="lazy" onerror="this.src='${FALLBACK_IMG}'">
                        ${prod.badge ? `<span class="product-tag ${prod.badge === 'Promoção' ? 'promo' : ''}">${escapeHtml(prod.badge)}</span>` : ''}
                      </div>
                      <div class="product-body">
                        <h3 class="product-name">${escapeHtml(prod.name)}</h3>
                        <p class="product-ingredients">${escapeHtml(prod.ingredients)}</p>
                        <div class="product-price">${formatBRL(prod.price)}</div>
                        <div class="product-actions">
                          <button type="button" class="btn btn-primary btn-sm" data-add-item="${escapeHtml(prod.id)}">+ Adicionar</button>
                          ${prod.canHalf ? `<button type="button" class="btn btn-sm" data-half-item="${escapeHtml(prod.id)}">Montar meio a meio</button>` : ''}
                        </div>
                      </div>
                    </article>
                  `).join('') : `<p class="category-desc">Nenhum item encontrado nesta categoria.</p>`}
                </div>
              </div>
            </div>
          </div>
        </section>
      `;
    }).join('');

    container.querySelectorAll('[data-toggle-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.dataset.toggleSection;
        collapsedSections[catId] = !collapsedSections[catId];
        renderCategoryNavigationAndMenu();
      });
    });

    container.querySelectorAll('[data-add-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = MENU_ITEMS.find((m) => m.id === btn.dataset.addItem);
        if (prod) addToCart({ id: prod.id, productId: prod.id, name: prod.name, price: prod.price, qty: 1 });
      });
    });

    container.querySelectorAll('[data-half-item]').forEach((btn) => {
      btn.addEventListener('click', () => openPizzaBuilder(btn.dataset.halfItem));
    });
  }

  function addToCart(entry) {
    const existing = cart.find((c) => c.id === entry.id && (c.meta || '') === (entry.meta || ''));
    if (existing) {
      existing.qty += entry.qty || 1;
    } else {
      cart.push({ ...entry, qty: entry.qty || 1 });
    }
    renderCart();
    showToast(`${entry.name} adicionado ao carrinho`);
  }

  function updateCartQty(idx, delta) {
    if (!cart[idx]) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
  }

  function renderCart() {
    const cfg = getStoreConfig();
    const listEl = $('#cartItemsList');
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const fee = cart.length > 0 ? Number(cfg.deliveryFee) || 0 : 0;
    const total = subtotal + fee;

    if ($('#cartCountLabel')) $('#cartCountLabel').textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'itens'}`;
    if ($('#mobileCartQty')) $('#mobileCartQty').textContent = String(totalQty);
    if ($('#mobileCartTotal')) $('#mobileCartTotal').textContent = formatBRL(total);

    if ($('#cartSubtotal')) $('#cartSubtotal').textContent = formatBRL(subtotal);
    if ($('#cartDeliveryFee')) $('#cartDeliveryFee').textContent = formatBRL(fee);
    if ($('#cartTotal')) $('#cartTotal').textContent = formatBRL(total);

    const minOrder = Number(cfg.minOrder) || 0;
    const meetsMin = subtotal >= minOrder;
    const warnEl = $('#minOrderWarning');
    if (warnEl) {
      warnEl.textContent = cart.length > 0 && minOrder > 0 && !meetsMin
        ? `Pedido mínimo de ${formatBRL(minOrder)} para finalizar.`
        : '';
    }

    const checkoutBtn = $('#btnStartCheckout');
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0 || !meetsMin;

    if (!listEl) return;
    if (!cart.length) {
      listEl.innerHTML = `<p class="category-desc">Seu carrinho está vazio.</p>`;
      return;
    }

    listEl.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <div>
          <strong>${escapeHtml(item.name)}</strong>
          ${item.meta ? `<div class="category-desc">${escapeHtml(item.meta)}</div>` : ''}
          <div class="qty-box">
            <button type="button" class="qty-btn" data-qty-idx="${idx}" data-qty-d="-1">−</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-qty-idx="${idx}" data-qty-d="1">+</button>
          </div>
        </div>
        <strong>${formatBRL(item.price * item.qty)}</strong>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-qty-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartQty(Number(btn.dataset.qtyIdx), Number(btn.dataset.qtyD));
      });
    });
  }

  function openPizzaBuilder(initialFlavorId) {
    const pizzas = MENU_ITEMS.filter((m) => m.canHalf);
    pizzaBuilderState = {
      step: 1,
      sizeId: 'grande',
      flavors: initialFlavorId ? [initialFlavorId] : [pizzas[0]?.id].filter(Boolean),
      crustId: 'tradicional',
      extras: []
    };
    renderPizzaBuilder();
    openModal('modalPizzaBuilder');
  }

  function calculatePizzaPrice() {
    const pizzas = MENU_ITEMS.filter((m) => m.canHalf);
    const size = PIZZA_SIZES.find((s) => s.id === pizzaBuilderState.sizeId) || PIZZA_SIZES[2];
    const selectedFlavors = pizzaBuilderState.flavors
      .map((id) => pizzas.find((p) => p.id === id))
      .filter(Boolean);

    const baseFlavorPrice = selectedFlavors.length
      ? Math.max(...selectedFlavors.map((f) => f.price))
      : (pizzas[0]?.price || 48);

    const crust = PIZZA_CRUSTS.find((c) => c.id === pizzaBuilderState.crustId) || PIZZA_CRUSTS[0];
    const extrasTotal = pizzaBuilderState.extras
      .map((id) => PIZZA_EXTRAS.find((e) => e.id === id)?.price || 0)
      .reduce((a, b) => a + b, 0);

    return Number((baseFlavorPrice * size.multiplier + crust.price + extrasTotal).toFixed(2));
  }

  function renderPizzaBuilder() {
    const pizzas = MENU_ITEMS.filter((m) => m.canHalf);
    const size = PIZZA_SIZES.find((s) => s.id === pizzaBuilderState.sizeId) || PIZZA_SIZES[2];
    if (pizzaBuilderState.flavors.length > size.maxFlavors) {
      pizzaBuilderState.flavors = pizzaBuilderState.flavors.slice(0, size.maxFlavors);
    }

    const stepper = $('#pizzaStepper');
    const steps = ['1. Tamanho', '2. Sabores', '3. Borda & Extras', '4. Resumo'];
    if (stepper) {
      stepper.innerHTML = steps.map((label, i) => `
        <span class="step-badge ${pizzaBuilderState.step === i + 1 ? 'active' : ''}">${label}</span>
      `).join('');
    }

    const body = $('#pizzaBuilderBody');
    if (!body) return;

    if (pizzaBuilderState.step === 1) {
      body.innerHTML = `
        <p class="category-desc">Escolha o tamanho da pizza:</p>
        <div class="choice-grid">
          ${PIZZA_SIZES.map((s) => `
            <button type="button" class="choice-card ${s.id === pizzaBuilderState.sizeId ? 'selected' : ''}" data-pick-size="${s.id}">
              <strong>${escapeHtml(s.label)}</strong>
              <span class="category-desc">${s.maxFlavors > 1 ? 'Permite meio a meio (até 2 sabores)' : '1 sabor'}</span>
            </button>
          `).join('')}
        </div>
      `;
      body.querySelectorAll('[data-pick-size]').forEach((btn) => {
        btn.addEventListener('click', () => {
          pizzaBuilderState.sizeId = btn.dataset.pickSize;
          renderPizzaBuilder();
        });
      });
    } else if (pizzaBuilderState.step === 2) {
      body.innerHTML = `
        <p class="category-desc">Selecione até ${size.maxFlavors} sabor(es) para o tamanho ${escapeHtml(size.label)}:</p>
        <div class="choice-grid">
          ${pizzas.map((p) => {
            const active = pizzaBuilderState.flavors.includes(p.id);
            return `
              <button type="button" class="choice-card ${active ? 'selected' : ''}" data-pick-flavor="${p.id}">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="category-desc">${formatBRL(p.price)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
      body.querySelectorAll('[data-pick-flavor]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fid = btn.dataset.pickFlavor;
          const idx = pizzaBuilderState.flavors.indexOf(fid);
          if (idx >= 0) {
            if (pizzaBuilderState.flavors.length > 1) pizzaBuilderState.flavors.splice(idx, 1);
          } else if (size.maxFlavors === 1) {
            pizzaBuilderState.flavors = [fid];
          } else if (pizzaBuilderState.flavors.length < size.maxFlavors) {
            pizzaBuilderState.flavors.push(fid);
          } else {
            pizzaBuilderState.flavors[pizzaBuilderState.flavors.length - 1] = fid;
          }
          renderPizzaBuilder();
        });
      });
    } else if (pizzaBuilderState.step === 3) {
      body.innerHTML = `
        <div class="form-group">
          <label>Borda</label>
          <div class="choice-grid">
            ${PIZZA_CRUSTS.map((c) => `
              <button type="button" class="choice-card ${c.id === pizzaBuilderState.crustId ? 'selected' : ''}" data-pick-crust="${c.id}">
                <strong>${escapeHtml(c.label)}</strong>
                <span class="category-desc">${c.price > 0 ? `+ ${formatBRL(c.price)}` : 'Inclusa'}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="form-group" style="margin-top:8px;">
          <label>Ingredientes extras</label>
          <div class="choice-grid">
            ${PIZZA_EXTRAS.map((e) => {
              const checked = pizzaBuilderState.extras.includes(e.id);
              return `
                <button type="button" class="choice-card ${checked ? 'selected' : ''}" data-pick-extra="${e.id}">
                  <strong>${escapeHtml(e.label)}</strong>
                  <span class="category-desc">+ ${formatBRL(e.price)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
      body.querySelectorAll('[data-pick-crust]').forEach((btn) => {
        btn.addEventListener('click', () => {
          pizzaBuilderState.crustId = btn.dataset.pickCrust;
          renderPizzaBuilder();
        });
      });
      body.querySelectorAll('[data-pick-extra]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const eid = btn.dataset.pickExtra;
          const idx = pizzaBuilderState.extras.indexOf(eid);
          if (idx >= 0) pizzaBuilderState.extras.splice(idx, 1);
          else pizzaBuilderState.extras.push(eid);
          renderPizzaBuilder();
        });
      });
    } else {
      const flavorNames = pizzaBuilderState.flavors
        .map((id) => pizzas.find((p) => p.id === id)?.name)
        .filter(Boolean)
        .join(' / ');
      const crust = PIZZA_CRUSTS.find((c) => c.id === pizzaBuilderState.crustId) || PIZZA_CRUSTS[0];
      const extraNames = pizzaBuilderState.extras
        .map((id) => PIZZA_EXTRAS.find((e) => e.id === id)?.label)
        .filter(Boolean)
        .join(', ');

      body.innerHTML = `
        <div class="surface-card" style="box-shadow:none;">
          <strong>Pizza ${escapeHtml(size.label)}</strong>
          <p class="category-desc">Sabores: ${escapeHtml(flavorNames)}</p>
          <p class="category-desc">Borda: ${escapeHtml(crust.label)}</p>
          <p class="category-desc">Extras: ${escapeHtml(extraNames || 'Nenhum')}</p>
        </div>
      `;
    }

    const priceEl = $('#pizzaBuilderPrice');
    if (priceEl) priceEl.textContent = formatBRL(calculatePizzaPrice());

    const prevBtn = $('#btnPizzaPrev');
    const nextBtn = $('#btnPizzaNext');
    if (prevBtn) prevBtn.disabled = pizzaBuilderState.step === 1;
    if (nextBtn) nextBtn.textContent = pizzaBuilderState.step < 4 ? 'Continuar' : 'Adicionar ao carrinho';
  }

  function openCheckoutModal() {
    if (!cart.length) return;
    const cfg = getStoreConfig();
    const customer = getCurrentCustomer();
    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const fee = Number(cfg.deliveryFee) || 0;
    const total = subtotal + fee;

    const paymentOptions = [
      cfg.payments.pix && 'Pix (Simulado)',
      cfg.payments.googlePay && 'Google Pay (Simulado)',
      cfg.payments.nubank && 'Nubank (Simulado)',
      cfg.payments.creditOnline && 'Cartão Online (Simulado)',
      cfg.payments.cashDelivery && 'Dinheiro',
      cfg.payments.cardDelivery && 'Cartão'
    ].filter(Boolean);

    const body = $('#checkoutBody');
    if (!body) return;

    body.innerHTML = `
      <div class="surface-card" style="box-shadow:none;">
        <strong>Resumo do pedido</strong>
        ${cart.map((i) => `<div style="display:flex;justify-content:space-between;font-size:0.83rem;margin-top:4px;"><span>${i.qty}x ${escapeHtml(i.name)}</span><span>${formatBRL(i.price * i.qty)}</span></div>`).join('')}
        <div style="border-top:1px dashed var(--border);margin-top:8px;padding-top:6px;font-size:0.84rem;">
          <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${formatBRL(subtotal)}</span></div>
          <div style="display:flex;justify-content:space-between;"><span>Entrega</span><span>${formatBRL(fee)}</span></div>
          <div style="display:flex;justify-content:space-between;font-weight:800;margin-top:4px;"><span>Total</span><span>${formatBRL(total)}</span></div>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="chkNome">Nome *</label>
          <input type="text" id="chkNome" required value="${escapeHtml(customer?.name || '')}" placeholder="Seu nome">
        </div>
        <div class="form-group">
          <label for="chkTelefone">Telefone *</label>
          <input type="tel" id="chkTelefone" required value="${escapeHtml(customer?.phone || '')}" placeholder="(17) 99999-9999">
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="chkAtendimento">Modalidade</label>
          <select id="chkAtendimento">
            <option value="ENTREGA">Entrega</option>
            <option value="RETIRADA">Retirada no balcão</option>
            <option value="MESA">Consumo no local</option>
          </select>
        </div>
        <div class="form-group">
          <label for="chkPagamento">Forma de pagamento</label>
          <select id="chkPagamento">
            ${(paymentOptions.length ? paymentOptions : ['Dinheiro']).map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="form-group">
        <label for="chkEndereco">Endereço</label>
        <input type="text" id="chkEndereco" value="${escapeHtml(customer?.address || `${cfg.address}, ${cfg.city}`)}" placeholder="Rua, número, bairro">
      </div>

      <div class="form-group">
        <label for="chkFidelidadeCode">Código ou telefone de fidelidade (opcional)</label>
        <input type="text" id="chkFidelidadeCode" value="${escapeHtml(customer?.codigoFidelidade || '')}" placeholder="Ex: LP-8K3F-29Q">
      </div>

      <p class="category-desc">Pagamentos nesta versão são demonstrativos; nenhum dado real de cartão é solicitado ou processado.</p>
    `;

    openModal('modalCheckout');
  }

  function submitCheckout(ev) {
    ev.preventDefault();
    const cfg = getStoreConfig();
    const name = ($('#chkNome')?.value || '').trim();
    const phone = ($('#chkTelefone')?.value || '').trim();
    if (!name || !phone) {
      showToast('Preencha nome e telefone.');
      return;
    }

    const mode = $('#chkAtendimento')?.value || 'ENTREGA';
    const payment = $('#chkPagamento')?.value || 'Dinheiro';
    const address = ($('#chkEndereco')?.value || '').trim();
    const fidLookup = ($('#chkFidelidadeCode')?.value || '').trim().toUpperCase();
    const obs = ($('#cartObs')?.value || '').trim();

    const customers = getCustomers();
    const sessionCust = getCurrentCustomer();
    const matchedCustomer = sessionCust
      || customers.find((c) => c.codigoFidelidade?.toUpperCase() === fidLookup || normalizePhone(c.phone) === normalizePhone(fidLookup));

    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const fee = mode === 'ENTREGA' ? (Number(cfg.deliveryFee) || 0) : 0;
    const total = Number((subtotal + fee).toFixed(2));
    const nowIso = new Date().toISOString();
    const orderNumber = `#${String(Math.floor(1000 + Math.random() * 9000))}`;

    const newOrder = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      number: orderNumber,
      cliente: name,
      telefone: phone,
      endereco: address,
      atendimento: mode,
      origem: mode === 'MESA' ? 'MESA' : 'LINK_APP',
      pagamento: payment,
      subtotal,
      taxaEntrega: fee,
      total,
      obs,
      status: 'AGUARDANDO',
      paid: false,
      pointsAwarded: false,
      customerId: matchedCustomer ? matchedCustomer.id : null,
      loyaltyCode: matchedCustomer ? matchedCustomer.codigoFidelidade : null,
      createdAt: nowIso,
      statusHistory: { AGUARDANDO: nowIso },
      items: cart.map((i) => ({
        id: i.id,
        productId: i.productId || i.id,
        name: i.name,
        qty: i.qty,
        price: i.price,
        meta: i.meta || ''
      }))
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);

    cart = [];
    if ($('#cartObs')) $('#cartObs').value = '';
    renderCart();
    closeModal('modalCheckout');

    const successBody = $('#orderSuccessBody');
    if (successBody) {
      successBody.innerHTML = `
        <p>Pedido <strong>${escapeHtml(orderNumber)}</strong> enviado para a pizzaria.</p>
        <div style="border-top:1px dashed var(--border);margin-top:8px;padding-top:8px;font-size:0.84rem;">
          ${newOrder.items.map((i) => `<div>${i.qty}x ${escapeHtml(i.name)} — ${formatBRL(i.price * i.qty)}</div>`).join('')}
          <div style="margin-top:8px;"><strong>Total:</strong> ${formatBRL(total)}</div>
          <div><strong>Forma de pagamento:</strong> ${escapeHtml(payment)}</div>
        </div>
      `;
    }
    openModal('modalOrderSuccess');
    renderMyOrders();
    renderRanking();
  }

  function generateQrSvg(text) {
    const clean = String(text || 'LP-FIDELIDADE');
    let hash = 2166136261;
    for (let i = 0; i < clean.length; i++) {
      hash ^= clean.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 9;
    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner = (r < 2 && c < 2) || (r < 2 && c >= size - 2) || (r >= size - 2 && c < 2);
        const bit = isCorner || (((hash >>> ((r * size + c) % 28)) & 1) === 1);
        if (bit) {
          rects += `<rect x="${12 + c * 12}" y="${12 + r * 12}" width="10" height="10" rx="2" fill="currentColor"/>`;
        }
      }
    }
    return `<svg width="124" height="124" viewBox="0 0 132 132" aria-label="QR Code de fidelidade ${escapeHtml(clean)}" style="color:var(--text-main);background:var(--bg-subtle);border:1px solid var(--border);border-radius:10px;">${rects}</svg>`;
  }

  function calcItemPoints(item, rate) {
    const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 1);
    return Math.max(0, Math.round(lineTotal * rate));
  }

  function renderLoyaltyAndAccountAreas() {
    const cfg = getStoreConfig();
    const rate = Number(cfg.pointsPerReal) || 1;
    const customer = getCurrentCustomer();
    const quickCard = $('#loyaltyQuickCard');
    const fullArea = $('#loyaltyFullArea');
    const accountArea = $('#accountTabArea');

    if ($('#navContaBtn')) {
      $('#navContaBtn').textContent = customer ? `Conta (${customer.name.split(' ')[0]})` : 'Entrar / Criar conta';
    }

    if (accountArea) {
      accountArea.innerHTML = `
        <div class="surface-card" style="max-width:640px;margin:0 auto;">
          <h2 style="font-size:1.1rem;font-weight:800;margin-bottom:6px;">${customer ? `Minha Conta — ${escapeHtml(customer.name)}` : 'Entrar ou Criar Conta'}</h2>
          <p class="category-desc" style="margin-bottom:14px;">Conta tradicional ou acesso por código exclusivo compartilham o mesmo saldo e histórico.</p>

          ${customer ? `
            <div style="display:flex;flex-direction:column;gap:8px;font-size:0.86rem;">
              <div><strong>Nome:</strong> ${escapeHtml(customer.name)}</div>
              <div><strong>Telefone:</strong> ${escapeHtml(customer.phone)}</div>
              ${customer.email ? `<div><strong>E-mail:</strong> ${escapeHtml(customer.email)}</div>` : ''}
              <div><strong>Código de fidelidade:</strong> <code>${escapeHtml(customer.codigoFidelidade)}</code></div>
              <div><strong>Saldo total:</strong> <strong>${customer.points} pts</strong></div>
              <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm" id="btnGoFidelidadeTab">Ver painel de fidelidade</button>
                <button type="button" class="btn btn-sm" id="btnLogoutFromAccount">Sair da conta</button>
              </div>
            </div>
          ` : `
            <div class="tabs">
              <button type="button" class="tab-btn active" data-auth-mode="create">Criar conta</button>
              <button type="button" class="tab-btn" data-auth-mode="code">Entrar com código</button>
              <button type="button" class="tab-btn" data-auth-mode="recover">Recuperar PIN</button>
            </div>

            <form id="formCreateAccount" style="display:flex;flex-direction:column;gap:10px;">
              <div class="form-group">
                <label for="regName">Nome completo *</label>
                <input type="text" id="regName" required placeholder="Seu nome completo">
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="regPhone">Telefone *</label>
                  <input type="tel" id="regPhone" required placeholder="(17) 99999-9999">
                </div>
                <div class="form-group">
                  <label for="regEmail">E-mail (opcional)</label>
                  <input type="email" id="regEmail" placeholder="cliente@exemplo.com">
                </div>
              </div>
              <div class="form-group">
                <label for="regPin">PIN de acesso (4 dígitos) *</label>
                <input type="password" id="regPin" required minlength="4" maxlength="8" placeholder="Ex: 1234">
              </div>
              <button type="submit" class="btn btn-primary">Criar conta e gerar código</button>
            </form>

            <form id="formLoginCode" style="display:none;flex-direction:column;gap:10px;">
              <div class="form-group">
                <label for="loginCodeInput">Código de fidelidade *</label>
                <input type="text" id="loginCodeInput" required placeholder="Ex: LP-8K3F-29Q">
              </div>
              <div class="form-group">
                <label for="loginPinInput">PIN de acesso *</label>
                <input type="password" id="loginPinInput" required placeholder="Seu PIN">
              </div>
              <button type="submit" class="btn btn-primary">Acessar meu programa</button>
            </form>

            <form id="formRecoverPin" style="display:none;flex-direction:column;gap:10px;">
              <div class="form-group">
                <label for="recIdentifier">Telefone ou código de fidelidade *</label>
                <input type="text" id="recIdentifier" required placeholder="Telefone ou LP-XXXX-XXX">
              </div>
              <div class="form-group">
                <label for="recNewPin">Novo PIN de demonstração *</label>
                <input type="password" id="recNewPin" required minlength="4" maxlength="8" placeholder="Novo PIN">
              </div>
              <button type="submit" class="btn btn-primary">Redefinir PIN</button>
            </form>

            <div id="loyaltyAuthFeedback" style="margin-top:12px;"></div>
          `}
        </div>
      `;

      $('#btnGoFidelidadeTab')?.addEventListener('click', () => switchClientView('fidelidade'));
      $('#btnLogoutFromAccount')?.addEventListener('click', () => {
        setSessionCustomerId(null);
        updateHeaderBadges();
        renderLoyaltyAndAccountAreas();
        showToast('Você saiu da conta.');
      });

      const setAuthMode = (mode) => {
        accountArea.querySelectorAll('[data-auth-mode]').forEach((b) => b.classList.toggle('active', b.dataset.authMode === mode));
        if ($('#formCreateAccount')) $('#formCreateAccount').style.display = mode === 'create' ? 'flex' : 'none';
        if ($('#formLoginCode')) $('#formLoginCode').style.display = mode === 'code' ? 'flex' : 'none';
        if ($('#formRecoverPin')) $('#formRecoverPin').style.display = mode === 'recover' ? 'flex' : 'none';
      };

      accountArea.querySelectorAll('[data-auth-mode]').forEach((b) => {
        b.addEventListener('click', () => setAuthMode(b.dataset.authMode));
      });

      $('#formCreateAccount')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = ($('#regName')?.value || '').trim();
        const phone = ($('#regPhone')?.value || '').trim();
        const email = ($('#regEmail')?.value || '').trim();
        const pin = ($('#regPin')?.value || '').trim();

        const all = getCustomers();
        const dup = all.find((c) => normalizePhone(c.phone) === normalizePhone(phone));
        if (dup) {
          $('#loyaltyAuthFeedback').innerHTML = `<div class="order-obs">Este telefone já possui cadastro (${escapeHtml(dup.codigoFidelidade)}). Acesse usando seu código e PIN.</div>`;
          return;
        }

        const newCust = {
          id: `cust-${Date.now()}`,
          name,
          phone,
          email,
          pin,
          codigoFidelidade: generateUniqueCode(all),
          points: 0,
          history: [{ id: `h-${Date.now()}`, date: new Date().toISOString(), label: 'Cadastro realizado', delta: 0 }]
        };
        all.push(newCust);
        saveCustomers(all);
        setSessionCustomerId(newCust.id);
        showToast(`Cadastro criado! Código: ${newCust.codigoFidelidade}`);
        updateHeaderBadges();
        renderLoyaltyAndAccountAreas();
      });

      $('#formLoginCode')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = ($('#loginCodeInput')?.value || '').trim().toUpperCase();
        const pin = ($('#loginPinInput')?.value || '').trim();
        const found = getCustomers().find((c) => c.codigoFidelidade?.toUpperCase() === code && String(c.pin) === pin);
        if (!found) {
          $('#loyaltyAuthFeedback').innerHTML = `<div class="order-obs">Código ou PIN inválido.</div>`;
          return;
        }
        setSessionCustomerId(found.id);
        showToast(`Bem-vindo(a), ${found.name}!`);
        updateHeaderBadges();
        renderLoyaltyAndAccountAreas();
      });

      $('#formRecoverPin')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const ident = ($('#recIdentifier')?.value || '').trim().toUpperCase();
        const newPin = ($('#recNewPin')?.value || '').trim();
        const all = getCustomers();
        const idx = all.findIndex((c) => c.codigoFidelidade?.toUpperCase() === ident || normalizePhone(c.phone) === normalizePhone(ident));
        if (idx < 0) {
          $('#loyaltyAuthFeedback').innerHTML = `<div class="order-obs">Cadastro não encontrado para o identificador informado.</div>`;
          return;
        }
        all[idx].pin = newPin;
        saveCustomers(all);
        $('#loyaltyAuthFeedback').innerHTML = `<div class="surface-card" style="box-shadow:none;">PIN atualizado com sucesso. Acesse usando seu código e o novo PIN.</div>`;
      });
    }

    if (!customer) {
      if (quickCard) {
        quickCard.innerHTML = `
          <h2 style="font-size:1rem;font-weight:800;">Programa de Fidelidade</h2>
          <p class="category-desc">Acumule pontos em pedidos em casa e no local somando no mesmo saldo.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
            <button type="button" class="btn btn-primary btn-sm" id="btnQuickOpenAccount">Entrar / Criar conta</button>
            <button type="button" class="btn btn-sm" id="btnQuickOpenFidelidade">Ver fidelidade</button>
          </div>
        `;
        $('#btnQuickOpenAccount')?.addEventListener('click', () => switchClientView('conta'));
        $('#btnQuickOpenFidelidade')?.addEventListener('click', () => switchClientView('fidelidade'));
      }

      if (fullArea) {
        fullArea.innerHTML = `
          <div class="surface-card">
            <h3 style="font-size:1rem;font-weight:800;margin-bottom:6px;">Entre na sua conta para ver seus pontos detalhados</h3>
            <p class="category-desc" style="margin-bottom:10px;">Você verá quantos pontos cada pedido e cada item geraram, separados entre pedidos em casa e consumo no local.</p>
            <button type="button" class="btn btn-primary btn-sm" id="btnFidelidadeGoConta">Entrar ou criar conta</button>
          </div>
        `;
        $('#btnFidelidadeGoConta')?.addEventListener('click', () => switchClientView('conta'));
      }
      return;
    }

    const nextReward = REWARDS.find((r) => customer.points < r.points) || REWARDS[REWARDS.length - 1];
    const pct = Math.min(100, Math.round((customer.points / nextReward.points) * 100));
    const associatedOrders = getOrders().filter((o) => o.status !== 'CANCELADO' && (
      o.customerId === customer.id || (o.loyaltyCode && o.loyaltyCode === customer.codigoFidelidade)
    ));

    const homeOrders = associatedOrders.filter((o) => o.atendimento !== 'MESA' && o.origem !== 'MESA');
    const localOrders = associatedOrders.filter((o) => o.atendimento === 'MESA' || o.origem === 'MESA');

    const sumOrderPts = (ord) => {
      const items = Array.isArray(ord.items) ? ord.items : [];
      const itemPts = items.reduce((acc, it) => acc + calcItemPoints(it, rate), 0);
      return itemPts > 0 ? itemPts : Math.max(1, Math.round((Number(ord.total || 0) - Number(ord.taxaEntrega || 0)) * rate));
    };

    const homePts = homeOrders.reduce((acc, o) => acc + sumOrderPts(o), 0);
    const localPts = localOrders.reduce((acc, o) => acc + sumOrderPts(o), 0);

    const renderChannelCard = (title, list, channelPts) => `
      <div class="surface-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 style="font-size:0.95rem;font-weight:800;">${escapeHtml(title)}</h3>
          <span class="badge-discount">${channelPts} pts</span>
        </div>
        ${list.length ? list.map((o) => {
          const ordPts = sumOrderPts(o);
          const itemLines = (o.items || []).map((it) => {
            const p = calcItemPoints(it, rate);
            return `<div class="category-desc">• ${it.qty || 1}x ${escapeHtml(it.name)} — <strong>${p} pts</strong></div>`;
          }).join('');
          return `
            <div style="padding:8px 0;border-bottom:1px dashed var(--border);font-size:0.83rem;">
              <div style="display:flex;justify-content:space-between;gap:8px;">
                <strong>Pedido ${escapeHtml(o.number)} (${formatBRL(o.total)})</strong>
                <strong>Total do pedido: ${ordPts} pts</strong>
              </div>
              <div style="margin-top:4px;">${itemLines}</div>
            </div>
          `;
        }).join('') : `<p class="category-desc">Nenhum pedido concluído neste canal ainda.</p>`}
      </div>
    `;

    if (quickCard) {
      quickCard.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <strong>Olá, ${escapeHtml(customer.name)}</strong>
          <span class="badge-discount">${customer.points} pts</span>
        </div>
        <div class="code-box">
          <span>${escapeHtml(customer.codigoFidelidade)}</span>
          <button type="button" class="btn btn-sm" data-copy-code="${escapeHtml(customer.codigoFidelidade)}">Copiar</button>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <span class="category-desc">Próxima meta: ${escapeHtml(nextReward.title)} (${nextReward.points} pts)</span>
      `;
      quickCard.querySelector('[data-copy-code]')?.addEventListener('click', (ev) => copyLoyaltyCode(ev.currentTarget.dataset.copyCode));
    }

    if (fullArea) {
      fullArea.innerHTML = `
        <div class="surface-card" style="margin-bottom:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <h2 style="font-size:1.15rem;font-weight:800;">Minha Fidelidade — Olá, ${escapeHtml(customer.name)}</h2>
              <p class="category-desc">Saldo unificado somando pedidos em casa/entrega (${homePts} pts) + consumo no local (${localPts} pts).</p>
            </div>
            <button type="button" id="btnLogoutLoyalty" class="btn btn-sm">Sair da conta</button>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:14px;">
            <div style="flex:1;min-width:240px;">
              <div class="code-box">
                <span>${escapeHtml(customer.codigoFidelidade)}</span>
                <button type="button" id="btnCopyFullCode" class="btn btn-sm">Copiar código</button>
              </div>
              <div style="margin-top:12px;">
                <strong>Saldo atual: ${customer.points} pontos</strong>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
                <p class="category-desc">Progresso até "${escapeHtml(nextReward.title)}": ${customer.points}/${nextReward.points} pts</p>
              </div>
            </div>
            <div>${generateQrSvg(customer.codigoFidelidade)}</div>
          </div>
        </div>

        <div class="top-showcase">
          ${renderChannelCard('1. Fidelidade — Pedidos em casa / entrega', homeOrders, homePts)}
          ${renderChannelCard('2. Fidelidade — Consumo no local', localOrders, localPts)}
        </div>

        <div class="top-showcase">
          <div class="surface-card">
            <h3 style="font-size:0.98rem;font-weight:800;margin-bottom:10px;">Recompensas disponíveis</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${REWARDS.map((r) => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px;border:1px solid var(--border);border-radius:var(--r-sm);">
                  <div>
                    <strong>${escapeHtml(r.title)}</strong>
                    <div class="category-desc">${r.points} pontos</div>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-redeem="${r.id}" ${customer.points < r.points ? 'disabled' : ''}>Resgatar</button>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="surface-card">
            <h3 style="font-size:0.98rem;font-weight:800;margin-bottom:10px;">Histórico de pontos</h3>
            <div style="display:flex;flex-direction:column;gap:6px;max-height:240px;overflow-y:auto;">
              ${(customer.history || []).slice().reverse().map((h) => `
                <div style="display:flex;justify-content:space-between;gap:8px;font-size:0.82rem;padding:6px 0;border-bottom:1px dashed var(--border);">
                  <span>${escapeHtml(h.label)}</span>
                  <strong style="color:${h.delta >= 0 ? 'var(--success)' : 'var(--promo)'};">${h.delta > 0 ? `+${h.delta}` : h.delta} pts</strong>
                </div>
              `).join('') || '<p class="category-desc">Nenhuma movimentação ainda.</p>'}
            </div>
          </div>
        </div>
      `;

      $('#btnLogoutLoyalty')?.addEventListener('click', () => {
        setSessionCustomerId(null);
        showToast('Você saiu da sua conta de fidelidade.');
        updateHeaderBadges();
        renderLoyaltyAndAccountAreas();
      });

      $('#btnCopyFullCode')?.addEventListener('click', () => copyLoyaltyCode(customer.codigoFidelidade));

      fullArea.querySelectorAll('[data-redeem]').forEach((btn) => {
        btn.addEventListener('click', () => redeemReward(btn.dataset.redeem));
      });
    }
  }

  function copyLoyaltyCode(code) {
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Código ${code} copiado!`);
  }

  function redeemReward(rewardId) {
    const reward = REWARDS.find((r) => r.id === rewardId);
    const current = getCurrentCustomer();
    if (!reward || !current) return;
    if (current.points < reward.points) {
      showToast('Pontos insuficientes para este resgate.');
      return;
    }

    const all = getCustomers();
    const idx = all.findIndex((c) => c.id === current.id);
    if (idx < 0) return;

    const nextPoints = all[idx].points - reward.points;
    if (nextPoints < 0) return;

    all[idx].points = nextPoints;
    all[idx].history = all[idx].history || [];
    all[idx].history.push({
      id: `h-${Date.now()}`,
      date: new Date().toISOString(),
      label: `Resgate: ${reward.title}`,
      delta: -reward.points
    });
    saveCustomers(all);
    showToast(`Resgate realizado: ${reward.title}`);
    updateHeaderBadges();
    renderLoyaltyAndAccountAreas();
  }

  function getHiddenOrderIds() {
    const arr = loadJson(STORAGE_KEYS.HIDDEN_ORDERS, []);
    return Array.isArray(arr) ? arr : [];
  }

  function setHiddenOrderIds(arr) {
    saveJson(STORAGE_KEYS.HIDDEN_ORDERS, arr);
  }

  function openConfirmModal(title, message, onConfirm) {
    $('#confirmActionTitle').textContent = title;
    $('#confirmActionMessage').textContent = message;
    confirmCallback = onConfirm;
    openModal('modalConfirmAction');
  }

  function renderMyOrders() {
    const cfg = getStoreConfig();
    const activeWrap = $('#activeOrdersList');
    const finishedWrap = $('#finishedOrdersList');
    const hidden = new Set(getHiddenOrderIds());
    const visibleOrders = getOrders().filter((o) => !hidden.has(o.id));

    if ($('#myOrdersCount')) $('#myOrdersCount').textContent = String(visibleOrders.length);

    const activeOrders = visibleOrders.filter((o) => o.status !== 'ENTREGUE' && o.status !== 'CANCELADO');
    const finishedOrders = visibleOrders.filter((o) => o.status === 'ENTREGUE');

    if (activeWrap) {
      if (!activeOrders.length) {
        activeWrap.innerHTML = `<div class="surface-card"><p class="category-desc">Nenhum pedido em andamento no momento.</p></div>`;
      } else {
        activeWrap.innerHTML = activeOrders.map((o) => {
          const itemsSummary = (o.items || []).map((i) => `${i.qty || 1}x ${escapeHtml(i.name)}`).join(' + ');
          return `
            <article class="order-history-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div>
                  <strong>Pedido • ${new Date(o.createdAt || Date.now()).toLocaleString('pt-BR')}</strong>
                  <span class="category-desc"> • Estimativa de entrega: ${escapeHtml(cfg.eta || '35–50 min')}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="count-pill">${escapeHtml(o.status)}</span>
                  <button type="button" class="btn btn-primary btn-sm" data-reorder="${escapeHtml(o.id)}">Pedir novamente</button>
                  <button type="button" class="btn btn-danger btn-sm icon-btn" data-hide-order="${escapeHtml(o.id)}" aria-label="Remover pedido do histórico" title="Remover pedido">🗑</button>
                </div>
              </div>
              <div style="font-size:0.86rem;"><strong>Itens:</strong> ${itemsSummary || '—'}</div>
              <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:0.83rem;">
                <span>Pagamento: <strong>${escapeHtml(o.pagamento || '-')}</strong></span>
                <span><strong>Valor:</strong> ${formatBRL(o.total)} • <strong>Entrega:</strong> ${formatBRL(o.taxaEntrega || 0)}</span>
              </div>
            </article>
          `;
        }).join('');
      }
    }

    if (finishedWrap) {
      if (!finishedOrders.length) {
        finishedWrap.innerHTML = `<div class="surface-card"><p class="category-desc">Nenhum pedido entregue no seu histórico pessoal.</p></div>`;
      } else {
        finishedWrap.innerHTML = finishedOrders.map((o) => {
          const itemsSummary = (o.items || []).map((i) => `${i.qty || 1}x ${escapeHtml(i.name)}`).join(' + ');
          return `
            <article class="order-history-card entregue">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>Pedido • ${new Date(o.createdAt || Date.now()).toLocaleString('pt-BR')}</strong>
                  <span class="badge-discount">Entregue</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button type="button" class="btn btn-primary btn-sm" data-reorder="${escapeHtml(o.id)}">Pedir novamente</button>
                  <button type="button" class="btn btn-danger btn-sm icon-btn" data-hide-order="${escapeHtml(o.id)}" aria-label="Remover pedido do histórico" title="Remover pedido">🗑</button>
                </div>
              </div>
              <div style="font-size:0.84rem;color:var(--text-muted);">Pagamento: <strong style="color:var(--text-main);">${escapeHtml(o.pagamento || '-')}</strong></div>
              <div style="font-size:0.86rem;">${itemsSummary || '—'}</div>
              <div style="font-size:0.85rem;"><strong>Valor:</strong> ${formatBRL(o.total)} • <strong>Entrega:</strong> ${formatBRL(o.taxaEntrega || 0)}</div>
            </article>
          `;
        }).join('');
      }
    }

    document.querySelectorAll('[data-reorder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = getOrders().find((x) => x.id === btn.dataset.reorder);
        if (!ord || !Array.isArray(ord.items)) return;
        ord.items.forEach((it) => {
          addToCart({ id: it.id || it.productId || it.name, productId: it.productId || it.id, name: it.name, price: Number(it.price) || 0, qty: Number(it.qty) || 1, meta: it.meta || '' });
        });
        switchClientView('cardapio');
      });
    });

    document.querySelectorAll('[data-hide-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.hideOrder;
        openConfirmModal(
          'Remover pedido do histórico',
          'Tem certeza de que deseja remover este pedido do seu histórico?',
          () => {
            const set = new Set(getHiddenOrderIds());
            set.add(orderId);
            setHiddenOrderIds([...set]);
            renderMyOrders();
            showToast('Pedido removido do seu histórico pessoal.');
          }
        );
      });
    });
  }

  // Renderiza o resumo do painel administrativo dentro da sobreposição (sem recarregar o app do cliente)
  function renderAdminOverlaySummary() {
    const box = $('#adminOverlayContent');
    if (!box) return;
    const orders = getOrders();
    const customers = getCustomers();

    box.innerHTML = `
      <div class="admin-embed-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <h2 style="font-size:1.1rem;font-weight:800;">Resumo Rápido do Administrador (localStorage)</h2>
            <p class="category-desc">Para o painel administrativo completo com Kanban, comandas 80mm e relatórios, abra <code>index.html</code>.</p>
          </div>
          <a href="index.html" class="btn btn-primary btn-sm">Abrir index.html</a>
        </div>

        <div class="top-showcase">
          <div class="surface-card">
            <strong>Pedidos no localStorage</strong>
            <div style="font-size:1.5rem;font-weight:800;margin:6px 0;">${orders.length}</div>
            <p class="category-desc">Aguardando: ${orders.filter((o) => o.status === 'AGUARDANDO').length} • Entregues: ${orders.filter((o) => o.status === 'ENTREGUE').length}</p>
          </div>
          <div class="surface-card">
            <strong>Clientes cadastrados</strong>
            <div style="font-size:1.5rem;font-weight:800;margin:6px 0;">${customers.length}</div>
            <p class="category-desc">Total de pontos acumulados: ${customers.reduce((acc, c) => acc + (c.points || 0), 0)} pts</p>
          </div>
        </div>
      </div>
    `;
  }

  function updateHeaderBadges() {
    const cust = getCurrentCustomer();
    if ($('#headerPointsBadge')) {
      $('#headerPointsBadge').textContent = cust ? `${cust.points} pts` : '0 pts';
    }
  }

  function switchClientView(viewName) {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    const map = {
      cardapio: '#viewCardapio',
      pedidos: '#viewPedidos',
      fidelidade: '#viewFidelidade',
      'mais-info': '#viewMaisInfo',
      conta: '#viewConta'
    };
    Object.entries(map).forEach(([key, sel]) => {
      const panel = $(sel);
      if (panel) panel.classList.toggle('active', key === viewName);
    });
    if (viewName === 'pedidos') renderMyOrders();
    if (viewName === 'fidelidade' || viewName === 'conta') renderLoyaltyAndAccountAreas();
    if (viewName === 'mais-info') renderMoreInfoTab();
  }

  function openModal(id) {
    const el = $(`#${id}`);
    if (el) {
      el.classList.add('open');
      el.setAttribute('aria-hidden', 'false');
    }
  }

  function closeModal(id) {
    const el = $(`#${id}`);
    if (el) {
      el.classList.remove('open');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function bindEvents() {
    $('#btnToggleTheme')?.addEventListener('click', () => {
      const next = document.body.classList.contains('theme-dark') ? 'light' : 'dark';
      applyClientTheme(next);
    });

    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchClientView(btn.dataset.view));
    });

    document.querySelectorAll('[data-rank-period]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRankPeriod = btn.dataset.rankPeriod;
        document.querySelectorAll('[data-rank-period]').forEach((b) => b.classList.toggle('active', b === btn));
        renderRanking();
      });
    });

    $('#searchInput')?.addEventListener('input', () => renderCategoryNavigationAndMenu());

    $('#btnStartCheckout')?.addEventListener('click', openCheckoutModal);
    $('#formCheckout')?.addEventListener('submit', submitCheckout);
    $('#mobileCartBar')?.addEventListener('click', () => {
      $('#cartPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('#btnBackToTop')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#btnPizzaPrev')?.addEventListener('click', () => {
      if (pizzaBuilderState.step > 1) {
        pizzaBuilderState.step -= 1;
        renderPizzaBuilder();
      }
    });

    $('#btnPizzaNext')?.addEventListener('click', () => {
      if (pizzaBuilderState.step < 4) {
        pizzaBuilderState.step += 1;
        renderPizzaBuilder();
      } else {
        const pizzas = MENU_ITEMS.filter((m) => m.canHalf);
        const size = PIZZA_SIZES.find((s) => s.id === pizzaBuilderState.sizeId) || PIZZA_SIZES[2];
        const flavorNames = pizzaBuilderState.flavors
          .map((id) => pizzas.find((p) => p.id === id)?.name)
          .filter(Boolean)
          .join(' / ');
        const crust = PIZZA_CRUSTS.find((c) => c.id === pizzaBuilderState.crustId) || PIZZA_CRUSTS[0];
        const extraNames = pizzaBuilderState.extras
          .map((id) => PIZZA_EXTRAS.find((e) => e.id === id)?.label)
          .filter(Boolean)
          .join(', ');

        addToCart({
          id: `pizza-${Date.now()}`,
          productId: pizzaBuilderState.flavors[0] || 'pizza-custom',
          name: `Pizza ${size.label} (${flavorNames})`,
          price: calculatePizzaPrice(),
          qty: 1,
          meta: `Borda: ${crust.label}${extraNames ? ` • Extras: ${extraNames}` : ''}`
        });
        closeModal('modalPizzaBuilder');
      }
    });

    $('#btnGoToMyOrders')?.addEventListener('click', () => {
      closeModal('modalOrderSuccess');
      switchClientView('pedidos');
    });

    $('#btnAskClearHistory')?.addEventListener('click', () => {
      openConfirmModal(
        'Limpar histórico pessoal',
        'Tem certeza de que deseja limpar todo o seu histórico de pedidos? Isso ocultará apenas na visualização pessoal.',
        () => {
          const allIds = getOrders().map((o) => o.id);
          setHiddenOrderIds(allIds);
          renderMyOrders();
          showToast('Histórico pessoal limpo.');
        }
      );
    });

    $('#btnConfirmCancel')?.addEventListener('click', () => {
      confirmCallback = null;
      closeModal('modalConfirmAction');
    });

    $('#btnConfirmProceed')?.addEventListener('click', () => {
      const fn = confirmCallback;
      confirmCallback = null;
      closeModal('modalConfirmAction');
      if (typeof fn === 'function') fn();
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeModal(bd.id);
      });
    });

    $('#btnOpenAdminOverlay')?.addEventListener('click', () => {
      renderAdminOverlaySummary();
      const ov = $('#adminOverlay');
      if (ov) {
        ov.classList.add('open');
        ov.setAttribute('aria-hidden', 'false');
      }
    });

    $('#btnCloseAdminOverlay')?.addEventListener('click', () => {
      const ov = $('#adminOverlay');
      if (ov) {
        ov.classList.remove('open');
        ov.setAttribute('aria-hidden', 'true');
      }
      renderMoreInfoTab();
      renderOffersAndSeason();
      renderRanking();
      renderMyOrders();
      renderLoyaltyAndAccountAreas();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['modalPizzaBuilder', 'modalCheckout', 'modalOrderSuccess', 'modalConfirmAction'].forEach(closeModal);
      }
    });

    window.addEventListener('storage', (e) => {
      if ([STORAGE_KEYS.ORDERS, STORAGE_KEYS.CUSTOMERS, STORAGE_KEYS.STORE_CONFIG, STORAGE_KEYS.CLIENT_THEME].includes(e.key)) {
        if (e.key === STORAGE_KEYS.CLIENT_THEME) {
          applyClientTheme(localStorage.getItem(STORAGE_KEYS.CLIENT_THEME) || 'light');
        }
        renderMoreInfoTab();
        renderOffersAndSeason();
        renderRanking();
        renderCategoryNavigationAndMenu();
        renderCart();
        renderMyOrders();
        updateHeaderBadges();
        renderLoyaltyAndAccountAreas();
      }
    });
  }

  function init() {
    applyClientTheme(localStorage.getItem(STORAGE_KEYS.CLIENT_THEME) || 'light');
    getCustomers();
    renderMoreInfoTab();
    renderOffersAndSeason();
    renderRanking();
    renderCategoryNavigationAndMenu();
    renderCart();
    renderMyOrders();
    updateHeaderBadges();
    renderLoyaltyAndAccountAreas();
    bindEvents();
    setInterval(renderMoreInfoTab, 60000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();