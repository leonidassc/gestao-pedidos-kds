(() => {
  'use strict';

  const STORAGE_KEYS = {
    ORDERS: 'liga_pizza_orders_v1',
    CUSTOMERS: 'liga_pizza_customers_v1',
    ADMIN_THEME: 'liga_pizza_admin_theme_v1',
    STORE_CONFIG: 'liga_pizza_store_config_v1'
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

  function saveStoreConfig(cfg) {
    saveJson(STORAGE_KEYS.STORE_CONFIG, cfg);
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
    return Array.isArray(list) ? list : [];
  }

  function saveCustomers(list) {
    saveJson(STORAGE_KEYS.CUSTOMERS, list);
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function applyAdminTheme(theme) {
    const mode = theme === 'dark' ? 'admin-dark' : 'admin-light';
    document.body.classList.remove('admin-light', 'admin-dark');
    document.body.classList.add('admin-mode', mode);
    localStorage.setItem(STORAGE_KEYS.ADMIN_THEME, theme === 'dark' ? 'dark' : 'light');
    const icon = $('#adminThemeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function formatWaitTime(createdAt) {
    const start = createdAt ? new Date(createdAt).getTime() : Date.now();
    const diffMin = Math.max(0, Math.floor((Date.now() - start) / 60000));
    const h = Math.floor(diffMin / 60);
    const m = diffMin % 60;
    const text = h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
    return { text, isLate: diffMin >= 35 };
  }

  // Crédito de fidelidade sem duplicidade apenas ao concluir/entregar
  function awardLoyaltyPointsIfEligible(order) {
    if (!order || order.pointsAwarded || order.status === 'CANCELADO') return order;
    const isCompleted = order.status === 'ENTREGUE' || (order.origem === 'MESA' && order.paid === true && order.status === 'ENTREGUE');
    if (!isCompleted) return order;

    const customers = getCustomers();
    const matchIdx = customers.findIndex((c) => {
      if (order.customerId && c.id === order.customerId) return true;
      if (order.loyaltyCode && c.codigoFidelidade?.toUpperCase() === String(order.loyaltyCode).toUpperCase()) return true;
      if (order.telefone && normalizePhone(c.phone) === normalizePhone(order.telefone)) return true;
      return false;
    });

    if (matchIdx >= 0) {
      const cfg = getStoreConfig();
      const rate = Number(cfg.pointsPerReal) || 1;
      const baseAmount = Math.max(0, Number(order.total || 0) - Number(order.taxaEntrega || 0));
      const pts = Math.max(1, Math.round(baseAmount * rate));

      customers[matchIdx].points = (Number(customers[matchIdx].points) || 0) + pts;
      customers[matchIdx].history = customers[matchIdx].history || [];
      customers[matchIdx].history.push({
        id: `pt-${order.id}`,
        date: new Date().toISOString(),
        label: `Pedido ${order.number} (${order.origem || 'APP'})`,
        delta: pts
      });
      saveCustomers(customers);
      order.pointsAwarded = true;
      order.customerId = customers[matchIdx].id;
      order.loyaltyCode = customers[matchIdx].codigoFidelidade;
      showToast(`+${pts} pontos creditados para ${customers[matchIdx].name}`);
    }
    return order;
  }

  function updateOrderStatus(orderId, nextStatus) {
    const orders = getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx < 0) return;

    const ord = { ...orders[idx] };
    ord.status = nextStatus;
    ord.statusHistory = { ...(ord.statusHistory || {}), [nextStatus]: new Date().toISOString() };
    if (nextStatus === 'ENTREGUE') {
      ord.paid = true;
      awardLoyaltyPointsIfEligible(ord);
    }
    orders[idx] = ord;
    saveOrders(orders);
    renderAllAdmin();
    showToast(`Pedido ${ord.number} atualizado para ${nextStatus}`);
  }

  function renderKanbanAndKpis() {
    const orders = getOrders();
    const cols = {
      AGUARDANDO: $('#colAguardando'),
      EM_PREPARO: $('#colPreparo'),
      PRONTO: $('#colPronto'),
      EM_ROTA: $('#colRota')
    };

    Object.values(cols).forEach((el) => {
      if (el) el.innerHTML = '';
    });

    const counts = { AGUARDANDO: 0, EM_PREPARO: 0, PRONTO: 0, EM_ROTA: 0 };

    orders.forEach((o) => {
      if (!Object.prototype.hasOwnProperty.call(counts, o.status)) return;
      counts[o.status] += 1;
      const col = cols[o.status];
      if (!col) return;

      const wait = formatWaitTime(o.createdAt);
      const itemsHtml = (Array.isArray(o.items) ? o.items : [])
        .map((it) => `<li>${it.qty || 1}x ${escapeHtml(it.name)}${it.meta ? ` <span class="category-desc">(${escapeHtml(it.meta)})</span>` : ''}</li>`)
        .join('');

      let actionButtons = '';
      if (o.status === 'AGUARDANDO') {
        actionButtons = `<button type="button" class="btn btn-info btn-sm" data-move="${escapeHtml(o.id)}" data-to="EM_PREPARO">Iniciar preparo</button>`;
      } else if (o.status === 'EM_PREPARO') {
        actionButtons = `<button type="button" class="btn btn-success btn-sm" data-move="${escapeHtml(o.id)}" data-to="PRONTO">Marcar pronto</button>`;
      } else if (o.status === 'PRONTO') {
        actionButtons = `
          <button type="button" class="btn btn-purple btn-sm" data-move="${escapeHtml(o.id)}" data-to="EM_ROTA">Enviar para rota</button>
          <button type="button" class="btn btn-success btn-sm" data-move="${escapeHtml(o.id)}" data-to="ENTREGUE">Concluir</button>
        `;
      } else if (o.status === 'EM_ROTA') {
        actionButtons = `<button type="button" class="btn btn-success btn-sm" data-move="${escapeHtml(o.id)}" data-to="ENTREGUE">Marcar entregue</button>`;
      }

      const cancelBtn = `<button type="button" class="btn btn-danger btn-sm" data-move="${escapeHtml(o.id)}" data-to="CANCELADO">Cancelar</button>`;
      const comandaBtn = `<button type="button" class="btn btn-sm" data-comanda="${escapeHtml(o.id)}">Comanda</button>`;

      const deliveryBox = o.status === 'EM_ROTA' ? `
        <div class="delivery-box">
          <label for="courier-${escapeHtml(o.id)}">Entregador</label>
          <input type="text" id="courier-${escapeHtml(o.id)}" value="${escapeHtml(o.entregador || '')}" placeholder="Nome do entregador" data-courier-id="${escapeHtml(o.id)}">
        </div>
      ` : '';

      const card = document.createElement('article');
      card.className = 'order-card';
      card.innerHTML = `
        <div class="order-top">
          <span class="order-num">${escapeHtml(o.number)}</span>
          <span class="origin-badge">${escapeHtml(o.origem || 'LINK_APP')}</span>
        </div>
        <div class="order-meta">
          <span>${escapeHtml(o.cliente || 'Cliente')}${o.mesa ? ` • ${escapeHtml(o.mesa)}` : ''}</span>
          <span class="timer-pill ${wait.isLate ? 'late' : ''}">${wait.text}</span>
        </div>
        ${o.loyaltyCode ? `<span class="loyalty-chip">Fidelidade: ${escapeHtml(o.loyaltyCode)}</span>` : ''}
        <ul class="order-items">${itemsHtml}</ul>
        ${o.obs ? `<div class="order-obs">Obs: ${escapeHtml(o.obs)}</div>` : ''}
        ${deliveryBox}
        <div class="order-footer">
          <span>${escapeHtml(o.pagamento || '-')}</span>
          <strong>${formatBRL(o.total)}</strong>
        </div>
        <div class="order-actions">
          ${actionButtons}
          ${comandaBtn}
          ${cancelBtn}
        </div>
      `;
      col.appendChild(card);
    });

    const totalActive = counts.AGUARDANDO + counts.EM_PREPARO + counts.PRONTO + counts.EM_ROTA;
    if ($('#kpiTotal')) $('#kpiTotal').textContent = String(totalActive);
    if ($('#kpiAguardando')) $('#kpiAguardando').textContent = String(counts.AGUARDANDO);
    if ($('#kpiPreparo')) $('#kpiPreparo').textContent = String(counts.EM_PREPARO);
    if ($('#kpiPronto')) $('#kpiPronto').textContent = String(counts.PRONTO);
    if ($('#kpiRota')) $('#kpiRota').textContent = String(counts.EM_ROTA);

    if ($('#cntAguardando')) $('#cntAguardando').textContent = String(counts.AGUARDANDO);
    if ($('#cntPreparo')) $('#cntPreparo').textContent = String(counts.EM_PREPARO);
    if ($('#cntPronto')) $('#cntPronto').textContent = String(counts.PRONTO);
    if ($('#cntRota')) $('#cntRota').textContent = String(counts.EM_ROTA);

    document.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => updateOrderStatus(btn.dataset.move, btn.dataset.to));
    });

    document.querySelectorAll('[data-comanda]').forEach((btn) => {
      btn.addEventListener('click', () => openComandaModal(btn.dataset.comanda));
    });

    document.querySelectorAll('[data-courier-id]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const list = getOrders();
        const i = list.findIndex((x) => x.id === inp.dataset.courierId);
        if (i >= 0) {
          list[i].entregador = inp.value.trim();
          saveOrders(list);
          showToast('Entregador atualizado');
        }
      });
    });
  }

  function renderHistoryTable() {
    const tbody = $('#historicoBody');
    if (!tbody) return;
    const finished = getOrders().filter((o) => o.status === 'ENTREGUE' || o.status === 'CANCELADO');
    if (!finished.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="category-desc">Nenhum pedido entregue ou cancelado ainda.</td></tr>`;
      return;
    }

    tbody.innerHTML = finished.map((o) => `
      <tr>
        <td><strong>${escapeHtml(o.number)}</strong></td>
        <td>${escapeHtml(o.cliente || '-')}</td>
        <td><span class="origin-badge">${escapeHtml(o.origem || 'LINK_APP')}</span></td>
        <td>${(o.items || []).map((i) => `${i.qty || 1}x ${escapeHtml(i.name)}`).join(', ')}</td>
        <td><strong>${formatBRL(o.total)}</strong></td>
        <td>${escapeHtml(o.pagamento || '-')}</td>
        <td><span class="count-pill">${escapeHtml(o.status)}</span></td>
        <td><button type="button" class="btn btn-sm" data-comanda="${escapeHtml(o.id)}">Comanda</button></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-comanda]').forEach((btn) => {
      btn.addEventListener('click', () => openComandaModal(btn.dataset.comanda));
    });
  }

  // Prévia da Comanda e Impressão Térmica 80mm
  function openComandaModal(orderId) {
    const order = getOrders().find((o) => o.id === orderId);
    if (!order) return;
    const cfg = getStoreConfig();

    const subtotal = Number(order.subtotal ?? (Number(order.total || 0) - Number(order.taxaEntrega || 0)));
    const fee = Number(order.taxaEntrega || 0);
    const total = Number(order.total || subtotal + fee);
    const dt = new Date(order.createdAt || Date.now()).toLocaleString('pt-BR');

    const itemsRows = (order.items || [])
      .map((i) => `<div class="p-row"><span>${i.qty || 1}x ${escapeHtml(i.name)}</span><span>${formatBRL((Number(i.price) || 0) * (i.qty || 1))}</span></div>`)
      .join('');

    const htmlBody = `
      <div class="p-center p-bold" style="font-size:1rem;">${escapeHtml(cfg.name || 'Liga da Pizza')}</div>
      <div class="p-center" style="font-size:0.78rem;">Pedido ${escapeHtml(order.number)} • ${escapeHtml(dt)}</div>
      <div style="border-top:1px dashed var(--border-strong);margin:8px 0;"></div>
      <div><strong>Cliente:</strong> ${escapeHtml(order.cliente || '-')}</div>
      ${order.telefone ? `<div><strong>Telefone:</strong> ${escapeHtml(order.telefone)}</div>` : ''}
      ${order.mesa ? `<div><strong>Mesa:</strong> ${escapeHtml(order.mesa)}</div>` : ''}
      <div style="border-top:1px dashed var(--border-strong);margin:8px 0;"></div>
      ${itemsRows}
      ${order.obs ? `<div style="margin-top:6px;"><strong>Obs:</strong> ${escapeHtml(order.obs)}</div>` : ''}
      <div style="border-top:1px dashed var(--border-strong);margin:8px 0;"></div>
      <div class="p-row"><span>Pagamento:</span><span>${escapeHtml(order.pagamento || '-')}</span></div>
      <div class="p-row"><span>Subtotal:</span><span>${formatBRL(subtotal)}</span></div>
      <div class="p-row"><span>Taxa de entrega:</span><span>${formatBRL(fee)}</span></div>
      <div class="p-row p-bold" style="margin-top:4px;"><span>TOTAL:</span><span>${formatBRL(total)}</span></div>
    `;

    $('#comandaPreviewBody').innerHTML = htmlBody;
    $('#printArea').innerHTML = `
      <h2>${escapeHtml(cfg.name || 'Liga da Pizza')}</h2>
      <div class="p-center">Pedido ${escapeHtml(order.number)} - ${escapeHtml(dt)}</div>
      <div class="p-line"></div>
      <div>Cliente: ${escapeHtml(order.cliente || '-')}</div>
      ${order.telefone ? `<div>Tel: ${escapeHtml(order.telefone)}</div>` : ''}
      ${order.mesa ? `<div>Mesa: ${escapeHtml(order.mesa)}</div>` : ''}
      <div class="p-line"></div>
      ${itemsRows}
      ${order.obs ? `<div style="margin-top:4px;">Obs: ${escapeHtml(order.obs)}</div>` : ''}
      <div class="p-line"></div>
      <div class="p-row"><span>Pagamento:</span><span>${escapeHtml(order.pagamento || '-')}</span></div>
      <div class="p-row"><span>Subtotal:</span><span>${formatBRL(subtotal)}</span></div>
      <div class="p-row"><span>Taxa entrega:</span><span>${formatBRL(fee)}</span></div>
      <div class="p-row p-bold"><span>TOTAL:</span><span>${formatBRL(total)}</span></div>
    `;

    openModal('modalComanda');
  }

  // Novo Pedido Manual
  function toggleNewOrderFields() {
    const origin = $('#npOrigem')?.value;
    const isMesa = origin === 'MESA';
    if ($('#npMesaRow')) $('#npMesaRow').style.display = isMesa ? 'grid' : 'none';
    if ($('#npFidelidadeDeliveryGroup')) $('#npFidelidadeDeliveryGroup').style.display = isMesa ? 'none' : 'flex';
  }

  function handleNewOrderSubmit(e) {
    e.preventDefault();
    const origin = $('#npOrigem')?.value || 'WHATSAPP';
    const payment = $('#npPagamento')?.value || 'Pix';
    const cliente = ($('#npCliente')?.value || '').trim();
    const telefone = ($('#npTelefone')?.value || '').trim();
    const mesa = origin === 'MESA' ? ($('#npMesaNumero')?.value || '').trim() : '';
    const fidQuery = (origin === 'MESA' ? $('#npFidelidadeBusca')?.value : $('#npFidelidadeDelivery')?.value || '').trim().toUpperCase();
    const rawLines = ($('#npItens')?.value || '').split('\n').map((s) => s.trim()).filter(Boolean);
    const total = Number($('#npTotal')?.value) || 0;
    const taxa = Number($('#npTaxa')?.value) || 0;
    const obs = ($('#npObs')?.value || '').trim();

    if (!cliente || !rawLines.length || total <= 0) {
      showToast('Preencha cliente, itens e valor total válido.');
      return;
    }

    const customers = getCustomers();
    const matchedCust = fidQuery
      ? customers.find((c) => c.codigoFidelidade?.toUpperCase() === fidQuery || normalizePhone(c.phone) === normalizePhone(fidQuery))
      : null;

    const items = rawLines.map((line) => {
      const m = line.match(/^(\d+)\s*x\s*(.+)$/i);
      return {
        qty: m ? Number(m[1]) : 1,
        name: m ? m[2].trim() : line,
        price: 0
      };
    });

    const nowIso = new Date().toISOString();
    const newOrder = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      number: `#${String(Math.floor(1000 + Math.random() * 9000))}`,
      cliente,
      telefone,
      mesa,
      origem: origin,
      atendimento: origin === 'MESA' ? 'MESA' : 'ENTREGA',
      pagamento: payment,
      subtotal: Math.max(0, total - taxa),
      taxaEntrega: taxa,
      total,
      obs,
      status: 'AGUARDANDO',
      paid: false,
      pointsAwarded: false,
      customerId: matchedCust ? matchedCust.id : null,
      loyaltyCode: matchedCust ? matchedCust.codigoFidelidade : null,
      createdAt: nowIso,
      statusHistory: { AGUARDANDO: nowIso },
      items
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);
    $('#formNovoPedido').reset();
    toggleNewOrderFields();
    closeModal('modalNovoPedido');
    renderAllAdmin();
    showToast(`Pedido ${newOrder.number} adicionado.`);
  }

  // Aba Clientes & Fidelidade
  function renderLoyaltyTab() {
    const wrap = $('#adminLoyaltyList');
    if (!wrap) return;
    const q = ($('#searchLoyaltyInput')?.value || '').trim().toLowerCase();
    const customers = getCustomers().filter((c) => {
      if (!q) return true;
      return (c.name || '').toLowerCase().includes(q)
        || (c.phone || '').toLowerCase().includes(q)
        || (c.codigoFidelidade || '').toLowerCase().includes(q);
    });

    if (!customers.length) {
      wrap.innerHTML = `<p class="category-desc">Nenhum cliente cadastrado encontrado.</p>`;
      return;
    }

    wrap.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Telefone</th>
              <th>Código</th>
              <th>Saldo</th>
              <th>Movimentações</th>
            </tr>
          </thead>
          <tbody>
            ${customers.map((c) => `
              <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.phone)}</td>
                <td><code>${escapeHtml(c.codigoFidelidade || '-')}</code></td>
                <td><strong>${Number(c.points || 0)} pts</strong></td>
                <td>${(c.history || []).length}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // Aba Relatórios (baseados exclusivamente nos dados reais salvos)
  function renderReportsTab() {
    const container = $('#adminReportsContent');
    if (!container) return;
    const orders = getOrders().filter((o) => o.status !== 'CANCELADO');
    const now = Date.now();
    const d7 = now - 7 * 24 * 60 * 60 * 1000;
    const d30 = now - 30 * 24 * 60 * 60 * 1000;
    const d90 = now - 90 * 24 * 60 * 60 * 1000;

    const sumPeriod = (minTs) => orders
      .filter((o) => (o.createdAt ? new Date(o.createdAt).getTime() : now) >= minTs)
      .reduce((acc, o) => ({ count: acc.count + 1, total: acc.total + Number(o.total || 0) }), { count: 0, total: 0 });

    const w = sumPeriod(d7);
    const m = sumPeriod(d30);
    const q = sumPeriod(d90);

    const byOrigin = {};
    const byMode = { ENTREGA: 0, MESA: 0, OUTROS: 0 };
    const topProducts = new Map();

    orders.forEach((o) => {
      const orig = o.origem || 'LINK_APP';
      byOrigin[orig] = (byOrigin[orig] || 0) + 1;

      if (o.atendimento === 'MESA' || orig === 'MESA') byMode.MESA += 1;
      else if (o.atendimento === 'ENTREGA') byMode.ENTREGA += 1;
      else byMode.OUTROS += 1;

      (o.items || []).forEach((it) => {
        topProducts.set(it.name, (topProducts.get(it.name) || 0) + (Number(it.qty) || 1));
      });
    });

    const topSorted = [...topProducts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="label">Últimos 7 dias</span>
          <span class="value">${w.count}</span>
          <span class="category-desc">${formatBRL(w.total)}</span>
        </div>
        <div class="kpi-card">
          <span class="label">Últimos 30 dias</span>
          <span class="value">${m.count}</span>
          <span class="category-desc">${formatBRL(m.total)}</span>
        </div>
        <div class="kpi-card">
          <span class="label">Últimos 90 dias</span>
          <span class="value">${q.count}</span>
          <span class="category-desc">${formatBRL(q.total)}</span>
        </div>
        <div class="kpi-card">
          <span class="label">Entrega vs. Mesa</span>
          <span class="value">${byMode.ENTREGA} / ${byMode.MESA}</span>
          <span class="category-desc">Outros: ${byMode.OUTROS}</span>
        </div>
      </div>

      <div class="top-showcase">
        <div class="surface-card">
          <h3 style="font-size:0.95rem;font-weight:800;margin-bottom:8px;">Pedidos por canal de origem</h3>
          ${Object.keys(byOrigin).length
            ? Object.entries(byOrigin).map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed var(--border);font-size:0.84rem;"><span>${escapeHtml(k)}</span><strong>${v}</strong></div>`).join('')
            : '<p class="category-desc">Sem pedidos registrados.</p>'}
        </div>

        <div class="surface-card">
          <h3 style="font-size:0.95rem;font-weight:800;margin-bottom:8px;">Produtos mais vendidos</h3>
          ${topSorted.length
            ? topSorted.map(([name, qty]) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed var(--border);font-size:0.84rem;"><span>${escapeHtml(name)}</span><strong>${qty} un.</strong></div>`).join('')
            : '<p class="category-desc">Sem itens vendidos registrados.</p>'}
        </div>
      </div>
    `;
  }

  // Aba Configurações da Loja
  function populateSettingsForm() {
    const cfg = getStoreConfig();
    if ($('#cfgMinOrder')) $('#cfgMinOrder').value = cfg.minOrder;
    if ($('#cfgDeliveryFee')) $('#cfgDeliveryFee').value = cfg.deliveryFee;
    if ($('#cfgEta')) $('#cfgEta').value = cfg.eta || '';
    if ($('#cfgPointsPerReal')) $('#cfgPointsPerReal').value = cfg.pointsPerReal ?? 1;
    if ($('#cfgAddress')) $('#cfgAddress').value = cfg.address || '';
    if ($('#cfgCity')) $('#cfgCity').value = cfg.city || '';
    if ($('#cfgCep')) $('#cfgCep').value = cfg.cep || '';
    if ($('#cfgSpecialDate')) $('#cfgSpecialDate').value = cfg.specialDate || '';
    if ($('#cfgSpecialHours')) $('#cfgSpecialHours').value = cfg.specialHours || '';
    if ($('#cfgPromoTitle')) $('#cfgPromoTitle').value = cfg.promo?.title || '';
    if ($('#cfgPromoCondition')) $('#cfgPromoCondition').value = cfg.promo?.condition || '';
    if ($('#cfgSeasonTitle')) $('#cfgSeasonTitle').value = cfg.season?.title || '';
    if ($('#cfgSeasonPeriod')) $('#cfgSeasonPeriod').value = cfg.season?.period || '';
    if ($('#cfgSeasonActive')) $('#cfgSeasonActive').checked = cfg.season?.active !== false;

    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const hoursGrid = $('#cfgHoursGrid');
    if (hoursGrid) {
      hoursGrid.innerHTML = days.map((d, i) => `
        <div class="form-group">
          <label for="cfgHourDay${i}">${d}</label>
          <input type="text" id="cfgHourDay${i}" value="${escapeHtml(cfg.hours[i] || '')}" placeholder="18:00-23:30">
        </div>
      `).join('');
    }

    const payDefs = [
      ['pix', 'Pix'],
      ['googlePay', 'Google Pay'],
      ['nubank', 'Nubank'],
      ['creditOnline', 'Cartão de crédito online'],
      ['cashDelivery', 'Dinheiro na entrega'],
      ['cardDelivery', 'Cartões na entrega']
    ];
    const payGrid = $('#cfgPaymentsGrid');
    if (payGrid) {
      payGrid.innerHTML = payDefs.map(([key, label]) => `
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;cursor:pointer;">
          <input type="checkbox" data-pay-key="${key}" ${cfg.payments[key] !== false ? 'checked' : ''} style="width:auto;">
          <span>${label}</span>
        </label>
      `).join('');
    }
  }

  function handleSettingsSubmit(e) {
    e.preventDefault();
    const prev = getStoreConfig();
    const hours = { ...prev.hours };
    for (let i = 0; i < 7; i++) {
      hours[i] = ($(`#cfgHourDay${i}`)?.value || '').trim();
    }

    const payments = { ...prev.payments };
    document.querySelectorAll('[data-pay-key]').forEach((chk) => {
      payments[chk.dataset.payKey] = chk.checked;
    });

    const next = {
      ...prev,
      minOrder: Math.max(0, Number($('#cfgMinOrder')?.value) || 0),
      deliveryFee: Math.max(0, Number($('#cfgDeliveryFee')?.value) || 0),
      eta: ($('#cfgEta')?.value || '').trim() || '35–50 min',
      pointsPerReal: Math.max(0, Number($('#cfgPointsPerReal')?.value) || 0),
      address: ($('#cfgAddress')?.value || '').trim(),
      city: ($('#cfgCity')?.value || '').trim(),
      cep: ($('#cfgCep')?.value || '').trim(),
      specialDate: ($('#cfgSpecialDate')?.value || '').trim(),
      specialHours: ($('#cfgSpecialHours')?.value || '').trim(),
      hours,
      payments,
      promo: {
        ...prev.promo,
        title: ($('#cfgPromoTitle')?.value || '').trim() || prev.promo.title,
        condition: ($('#cfgPromoCondition')?.value || '').trim()
      },
      season: {
        ...prev.season,
        title: ($('#cfgSeasonTitle')?.value || '').trim() || 'Destaques do fim de ano',
        period: ($('#cfgSeasonPeriod')?.value || '').trim(),
        active: !!$('#cfgSeasonActive')?.checked
      }
    };

    saveStoreConfig(next);
    showToast('Configurações da loja salvas.');
  }

  function switchAdminTab(tabName) {
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.adminTab === tabName);
    });
    const map = {
      kanban: '#adminTabKanban',
      historico: '#adminTabHistorico',
      clientes: '#adminTabClientes',
      relatorios: '#adminTabRelatorios',
      configuracoes: '#adminTabConfiguracoes'
    };
    Object.entries(map).forEach(([k, sel]) => {
      const panel = $(sel);
      if (panel) panel.classList.toggle('active', k === tabName);
    });
    if (tabName === 'clientes') renderLoyaltyTab();
    if (tabName === 'relatorios') renderReportsTab();
    if (tabName === 'configuracoes') populateSettingsForm();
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

  function renderAllAdmin() {
    renderKanbanAndKpis();
    renderHistoryTable();
    renderLoyaltyTab();
    renderReportsTab();
  }

  function bindEvents() {
    $('#btnToggleAdminTheme')?.addEventListener('click', () => {
      const next = document.body.classList.contains('admin-dark') ? 'light' : 'dark';
      applyAdminTheme(next);
    });

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchAdminTab(btn.dataset.adminTab));
    });

    $('#btnNovoPedido')?.addEventListener('click', () => {
      toggleNewOrderFields();
      openModal('modalNovoPedido');
    });

    $('#npOrigem')?.addEventListener('change', toggleNewOrderFields);
    $('#formNovoPedido')?.addEventListener('submit', handleNewOrderSubmit);
    $('#formStoreSettings')?.addEventListener('submit', handleSettingsSubmit);
    $('#searchLoyaltyInput')?.addEventListener('input', renderLoyaltyTab);

    $('#btnPrintComanda')?.addEventListener('click', () => {
      window.print();
    });

    $('#btnVisualizarLoja')?.addEventListener('click', () => {
      const frame = $('#storeOverlayFrame');
      if (frame && !frame.getAttribute('src')) {
        frame.setAttribute('src', 'cliente.html');
      }
      const ov = $('#storeOverlay');
      if (ov) {
        ov.classList.add('open');
        ov.setAttribute('aria-hidden', 'false');
      }
    });

    $('#btnCloseStoreOverlay')?.addEventListener('click', () => {
      const ov = $('#storeOverlay');
      if (ov) {
        ov.classList.remove('open');
        ov.setAttribute('aria-hidden', 'true');
      }
      renderAllAdmin();
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeModal(bd.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['modalNovoPedido', 'modalComanda'].forEach(closeModal);
      }
    });

    window.addEventListener('storage', (e) => {
      if ([STORAGE_KEYS.ORDERS, STORAGE_KEYS.CUSTOMERS, STORAGE_KEYS.STORE_CONFIG].includes(e.key)) {
        renderAllAdmin();
      }
    });
  }

  function init() {
    applyAdminTheme(localStorage.getItem(STORAGE_KEYS.ADMIN_THEME) || 'light');
    populateSettingsForm();
    renderAllAdmin();
    bindEvents();
    setInterval(renderKanbanAndKpis, 30000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();