(() => {
  'use strict';

  const KEYS = {
    ORDERS: 'liga_pizza_orders_v1',
    CUSTOMERS: 'liga_pizza_customers_v1',
    STORE_CONFIG: 'liga_pizza_store_config_v1',
    ADMIN_THEME: 'liga_pizza_admin_theme_v1'
  };

  const STATUS_FLOW = ['AGUARDANDO', 'PREPARO', 'SAIU_ENTREGA', 'ENTREGUE'];

  const $ = (sel) => document.querySelector(sel);

  function formatBRL(v) {
    return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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
    showToast._t = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function loadJson(key, fb) {
    try {
      const r = localStorage.getItem(key);
      return r ? JSON.parse(r) : fb;
    } catch {
      return fb;
    }
  }

  function saveJson(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function getOrders() {
    const list = loadJson(KEYS.ORDERS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveOrders(list) {
    saveJson(KEYS.ORDERS, list);
  }

  function getCustomers() {
    const list = loadJson(KEYS.CUSTOMERS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveCustomers(list) {
    saveJson(KEYS.CUSTOMERS, list);
  }

  function getConfig() {
    return loadJson(KEYS.STORE_CONFIG, {});
  }

  function applyTheme(t) {
    const mode = t === 'dark' ? 'dark' : 'light';
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(`theme-${mode}`);
    localStorage.setItem(KEYS.ADMIN_THEME, mode);
    if ($('#btnAdminTheme')) $('#btnAdminTheme').textContent = mode === 'light' ? '🌙' : '☀️';
  }

  function awardPointsForOrder(order) {
    if (!order || order.pointsAwarded) return;
    const cfg = getConfig();
    const rate = Number(cfg.pointsPerReal) || 1;
    const customers = getCustomers();
    const idx = customers.findIndex((c) =>
      (order.customerId && c.id === order.customerId) ||
      (order.loyaltyCode && c.codigoFidelidade === order.loyaltyCode)
    );
    if (idx < 0) return;

    const baseAmount = Math.max(0, Number(order.total || 0) - Number(order.taxaEntrega || 0));
    const pts = Math.max(1, Math.round(baseAmount * rate));
    customers[idx].points = (Number(customers[idx].points) || 0) + pts;
    customers[idx].history = customers[idx].history || [];
    customers[idx].history.push({
      id: `h-${Date.now()}`,
      date: new Date().toISOString(),
      label: `Pedido ${order.number} (${order.atendimento === 'MESA' || order.origem === 'MESA' ? 'Consumo no local' : 'Entrega/Casa'})`,
      delta: pts
    });
    saveCustomers(customers);
    order.pointsAwarded = true;
  }

  function renderBoard() {
    const wrap = $('#adminBoardColumns');
    if (!wrap) return;

    const q = ($('#adminSearchOrder')?.value || '').trim().toLowerCase();
    const originFilter = $('#adminFilterOrigin')?.value || 'ALL';
    const allOrders = getOrders();

    const filtered = allOrders.filter((o) => {
      if (!o) return false;
      if (originFilter !== 'ALL' && o.origem !== originFilter) return false;
      if (!q) return true;
      return (
        String(o.number || '').toLowerCase().includes(q) ||
        String(o.cliente || '').toLowerCase().includes(q) ||
        String(o.telefone || '').toLowerCase().includes(q) ||
        String(o.endereco || '').toLowerCase().includes(q)
      );
    });

    const totalRevenue = allOrders
      .filter((o) => o.status !== 'CANCELADO')
      .reduce((acc, o) => acc + (Number(o.total) || 0), 0);

    if ($('#adminKpiSummary')) {
      $('#adminKpiSummary').textContent = `Total de pedidos: ${allOrders.length} • Faturamento bruto: ${formatBRL(totalRevenue)}`;
    }

    const cols = [
      { key: 'AGUARDANDO', title: 'Aguardando' },
      { key: 'PREPARO', title: 'Em preparo' },
      { key: 'SAIU_ENTREGA', title: 'Saiu para entrega' },
      { key: 'ENTREGUE', title: 'Entregue' }
    ];

    wrap.style.gridTemplateColumns = 'repeat(4, minmax(220px, 1fr))';
    wrap.innerHTML = cols.map((col) => {
      const list = filtered.filter((o) => o.status === col.key);
      return `
        <section class="info-block">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3 style="margin:0;">${escapeHtml(col.title)}</h3>
            <span class="count-pill">${list.length}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${list.length ? list.map((o) => {
              const stepIdx = STATUS_FLOW.indexOf(o.status);
              const nextStatus = stepIdx >= 0 && stepIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[stepIdx + 1] : null;
              return `
                <article class="rank-item" style="background:var(--bg-surface);">
                  <div style="display:flex;justify-content:space-between;gap:6px;">
                    <strong>${escapeHtml(o.number || '#0000')}</strong>
                    <span class="badge-discount">${escapeHtml(o.origem || 'LINK_APP')}</span>
                  </div>
                  <div style="font-size:0.86rem;font-weight:700;">${escapeHtml(o.cliente || 'Cliente')}</div>
                  <div class="category-desc">${(o.items || []).map((i) => `${i.qty || 1}x ${escapeHtml(i.name)}`).join(', ') || '—'}</div>
                  <div style="font-size:0.83rem;"><strong>${formatBRL(o.total)}</strong> • ${escapeHtml(o.pagamento || '-')}</div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
                    ${nextStatus ? `<button type="button" class="btn btn-primary btn-sm" data-adv="${escapeHtml(o.id)}" data-next="${nextStatus}">Avançar</button>` : ''}
                    <button type="button" class="btn btn-sm" data-print="${escapeHtml(o.id)}">Comanda</button>
                  </div>
                </article>
              `;
            }).join('') : `<p class="category-desc">Sem pedidos nesta etapa.</p>`}
          </div>
        </section>
      `;
    }).join('');

    wrap.querySelectorAll('[data-adv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const orders = getOrders();
        const idx = orders.findIndex((x) => x.id === btn.dataset.adv);
        if (idx < 0) return;
        const next = btn.dataset.next;
        orders[idx].status = next;
        orders[idx].statusHistory = orders[idx].statusHistory || {};
        orders[idx].statusHistory[next] = new Date().toISOString();
        if (next === 'ENTREGUE') {
          orders[idx].paid = true;
          awardPointsForOrder(orders[idx]);
        }
        saveOrders(orders);
        renderBoard();
        renderLoyaltyAdmin();
        renderReports();
        showToast(`Pedido movido para ${next}`);
      });
    });

    wrap.querySelectorAll('[data-print]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = getOrders().find((x) => x.id === btn.dataset.print);
        if (!ord) return;
        $('#comandaBody').innerHTML = `
          <div><strong>LIGA DA PIZZA — COMANDA 80mm</strong></div>
          <div>Pedido: ${escapeHtml(ord.number)} | Origem: ${escapeHtml(ord.origem)}</div>
          <div>Cliente: ${escapeHtml(ord.cliente)}</div>
          <hr style="margin:8px 0;border:none;border-top:1px dashed var(--border);">
          ${(ord.items || []).map((i) => `<div>${i.qty || 1}x ${escapeHtml(i.name)} — ${formatBRL((i.price || 0) * (i.qty || 1))}</div>`).join('')}
          <hr style="margin:8px 0;border:none;border-top:1px dashed var(--border);">
          <div><strong>TOTAL: ${formatBRL(ord.total)}</strong> (${escapeHtml(ord.pagamento || '-')})</div>
        `;
        $('#modalComanda').classList.add('open');
      });
    });
  }

  function renderLoyaltyAdmin() {
    const listEl = $('#adminCustomersList');
    if (!listEl) return;
    const custs = getCustomers();
    if (!custs.length) {
      listEl.innerHTML = `<p class="category-desc">Nenhum cliente cadastrado ainda.</p>`;
      return;
    }
    listEl.innerHTML = custs.map((c) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed var(--border);font-size:0.84rem;">
        <div>
          <strong>${escapeHtml(c.name)}</strong> <span class="category-desc">(${escapeHtml(c.phone)})</span>
          <div class="category-desc">Código: <code>${escapeHtml(c.codigoFidelidade)}</code></div>
        </div>
        <strong>${c.points || 0} pts</strong>
      </div>
    `).join('');
  }

  function renderReports() {
    const area = $('#adminReportsArea');
    if (!area) return;
    const orders = getOrders().filter((o) => o.status !== 'CANCELADO');
    const byOrigin = {};
    orders.forEach((o) => {
      const k = o.origem || 'LINK_APP';
      byOrigin[k] = (byOrigin[k] || 0) + (Number(o.total) || 0);
    });
    area.innerHTML = `
      <h2 style="font-size:1rem;font-weight:800;margin-bottom:10px;">Faturamento por Canal</h2>
      ${Object.keys(byOrigin).length
        ? Object.entries(byOrigin).map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--border);"><strong>${escapeHtml(k)}</strong><span>${formatBRL(v)}</span></div>`).join('')
        : `<p class="category-desc">Sem pedidos registrados ainda.</p>`}
    `;
  }

  function loadConfigForm() {
    const cfg = getConfig();
    if ($('#cfgDeliveryFee')) $('#cfgDeliveryFee').value = cfg.deliveryFee ?? 8;
    if ($('#cfgMinOrder')) $('#cfgMinOrder').value = cfg.minOrder ?? 0;
    if ($('#cfgEta')) $('#cfgEta').value = cfg.eta || '35–50 min';
    if ($('#cfgPointsPerReal')) $('#cfgPointsPerReal').value = cfg.pointsPerReal ?? 1;
    if ($('#cfgAddress')) $('#cfgAddress').value = cfg.address || '';
    if ($('#cfgPromoTitle')) $('#cfgPromoTitle').value = cfg.promo?.title || 'Combo Especial da Casa';
    if ($('#cfgPromoNewPrice')) $('#cfgPromoNewPrice').value = cfg.promo?.newPrice ?? 54.9;
    if ($('#cfgSeasonTitle')) $('#cfgSeasonTitle').value = cfg.season?.title || 'Destaques do fim de ano';
    if ($('#cfgSeasonActive')) $('#cfgSeasonActive').value = String(cfg.season?.active !== false);
  }

  function bindEvents() {
    $('#btnAdminTheme')?.addEventListener('click', () => {
      applyTheme(document.body.classList.contains('theme-dark') ? 'light' : 'dark');
    });

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.adminTab;
        document.querySelectorAll('[data-admin-tab]').forEach((b) => b.classList.toggle('active', b === btn));
        ['pedidos', 'fidelidade', 'relatorios', 'config'].forEach((k) => {
          const el = $(`#adminTab${k.charAt(0).toUpperCase() + k.slice(1)}`);
          if (el) el.classList.toggle('active', k === tab);
        });
      });
    });

    $('#adminSearchOrder')?.addEventListener('input', renderBoard);
    $('#adminFilterOrigin')?.addEventListener('change', renderBoard);

    $('#btnNewAdminOrder')?.addEventListener('click', () => $('#modalAdminNewOrder').classList.add('open'));
    $('#btnCloseAdminOrderModal')?.addEventListener('click', () => $('#modalAdminNewOrder').classList.remove('open'));
    $('#btnCancelAdminOrder')?.addEventListener('click', () => $('#modalAdminNewOrder').classList.remove('open'));
    $('#btnCloseComanda')?.addEventListener('click', () => $('#modalComanda').classList.remove('open'));

    $('#formAdminNewOrder')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cliente = ($('#admOrdCliente')?.value || '').trim();
      const origem = $('#admOrdOrigem')?.value || 'LINK_APP';
      const [itemName, itemPriceStr] = ($('#admOrdItem')?.value || 'Calabresa Artesanal|48').split('|');
      const qty = Math.max(1, Number($('#admOrdQtd')?.value) || 1);
      const unitPrice = Number(itemPriceStr) || 48;
      const pagamento = ($('#admOrdPagamento')?.value || 'Pix').trim();
      const fidCode = ($('#admOrdFidCode')?.value || '').trim().toUpperCase();

      const cust = fidCode ? getCustomers().find((c) => c.codigoFidelidade?.toUpperCase() === fidCode) : null;
      const subtotal = Number((unitPrice * qty).toFixed(2));
      const nowIso = new Date().toISOString();

      const orders = getOrders();
      orders.unshift({
        id: `ord-${Date.now()}`,
        number: `#${String(Math.floor(1000 + Math.random() * 9000))}`,
        cliente,
        telefone: cust?.phone || '',
        endereco: origem === 'MESA' ? cliente : 'Retirada / Balcão',
        atendimento: origem === 'MESA' ? 'MESA' : 'RETIRADA',
        origem,
        pagamento,
        subtotal,
        taxaEntrega: 0,
        total: subtotal,
        obs: '',
        status: 'AGUARDANDO',
        paid: false,
        pointsAwarded: false,
        customerId: cust?.id || null,
        loyaltyCode: cust?.codigoFidelidade || null,
        createdAt: nowIso,
        statusHistory: { AGUARDANDO: nowIso },
        items: [{ id: itemName, productId: itemName, name: itemName, qty, price: unitPrice }]
      });
      saveOrders(orders);
      $('#modalAdminNewOrder').classList.remove('open');
      e.target.reset();
      renderBoard();
      renderReports();
      showToast('Pedido criado no painel administrativo!');
    });

    $('#formAdminPoints')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const lookup = ($('#admFidLookup')?.value || '').trim().toUpperCase();
      const pts = Number($('#admFidPoints')?.value);
      const reason = ($('#admFidReason')?.value || 'Crédito manual (Admin)').trim();
      if (!Number.isFinite(pts) || pts === 0) return;

      const custs = getCustomers();
      const idx = custs.findIndex((c) => c.codigoFidelidade?.toUpperCase() === lookup || String(c.phone || '').replace(/\D/g, '') === lookup.replace(/\D/g, ''));
      if (idx < 0) {
        showToast('Cliente não encontrado.');
        return;
      }
      custs[idx].points = Math.max(0, (Number(custs[idx].points) || 0) + pts);
      custs[idx].history = custs[idx].history || [];
      custs[idx].history.push({ id: `h-${Date.now()}`, date: new Date().toISOString(), label: reason, delta: pts });
      saveCustomers(custs);
      e.target.reset();
      renderLoyaltyAdmin();
      showToast('Saldo atualizado!');
    });

    $('#formStoreConfig')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const prev = getConfig();
      const next = {
        ...prev,
        deliveryFee: Number($('#cfgDeliveryFee')?.value) || 0,
        minOrder: Number($('#cfgMinOrder')?.value) || 0,
        eta: ($('#cfgEta')?.value || '35–50 min').trim(),
        pointsPerReal: Number($('#cfgPointsPerReal')?.value) || 1,
        address: ($('#cfgAddress')?.value || '').trim(),
        promo: {
          ...(prev.promo || {}),
          title: ($('#cfgPromoTitle')?.value || '').trim(),
          newPrice: Number($('#cfgPromoNewPrice')?.value) || 54.9
        },
        season: {
          ...(prev.season || {}),
          title: ($('#cfgSeasonTitle')?.value || '').trim(),
          active: $('#cfgSeasonActive')?.value === 'true'
        }
      };
      saveJson(KEYS.STORE_CONFIG, next);
      showToast('Configurações salvas e sincronizadas!');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(localStorage.getItem(KEYS.ADMIN_THEME) || 'light');
    loadConfigForm();
    renderBoard();
    renderLoyaltyAdmin();
    renderReports();
    bindEvents();
  });
})();