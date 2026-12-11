'use strict';

/* ==========================================================================
   Finanças BI Dashboard — Application Logic
   Storage, Filters, KPIs, Chart.js Visuals, CSV ETL & Smart BI Insights
   ========================================================================== */

const STORAGE_KEYS = {
  transactions: 'financas_bi_transactions_v2',
  theme: 'financas_bi_theme_v4',
  geminiKey: 'financas_bi_gemini_key_session',
};

const CATEGORIES = {
  Receita: ['Salário / Estágio', 'Freelance', 'Rendimentos', 'Outros'],
  Despesa: [
    'Moradia',
    'Alimentação',
    'Transporte',
    'Estudos',
    'Lazer',
    'Assinaturas',
    'Saúde',
    'Outros',
  ],
};

const CATEGORY_COLORS_LIGHT = {
  Moradia: '#1D4ED8',
  Alimentação: '#0F766E',
  Transporte: '#B45309',
  Estudos: '#4338CA',
  Lazer: '#9D174D',
  Assinaturas: '#0369A1',
  Saúde: '#047857',
  'Salário / Estágio': '#047857',
  Freelance: '#1D4ED8',
  Rendimentos: '#0F766E',
  Outros: '#6B7280',
};

const CATEGORY_COLORS_DARK = {
  Moradia: '#4B83F2',
  Alimentação: '#2FA69B',
  Transporte: '#D4943A',
  Estudos: '#7C7AE6',
  Lazer: '#C96389',
  Assinaturas: '#4A9FD4',
  Saúde: '#34B37E',
  'Salário / Estágio': '#34B37E',
  Freelance: '#4B83F2',
  Rendimentos: '#2FA69B',
  Outros: '#9CA3AF',
};

const ESSENTIAL_CATEGORIES = new Set([
  'Moradia',
  'Alimentação',
  'Transporte',
  'Estudos',
  'Saúde',
]);

const MONTH_NAMES_PT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

/**
 * Dataset realista brasileiro (6 meses: Jul/2026 a Dez/2026)
 * Inclui Salário/Estágio, Freelance, Rendimentos e despesas variadas com 1 outlier claro.
 */
function createDemoTransactions() {
  return [
    // Julho 2026
    { id: 'TRX-001', data: '2026-07-05', descricao: 'Bolsa Estágio Dados & BI', tipo: 'Receita', categoria: 'Salário / Estágio', valor: 2400.00, metodo_pagamento: 'Transferência' },
    { id: 'TRX-002', data: '2026-07-06', descricao: 'Aluguel + Condomínio', tipo: 'Despesa', categoria: 'Moradia', valor: 1050.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-003', data: '2026-07-10', descricao: 'Supermercado Assaí', tipo: 'Despesa', categoria: 'Alimentação', valor: 435.50, metodo_pagamento: 'Cartão de Débito' },
    { id: 'TRX-004', data: '2026-07-12', descricao: 'Recarga Bilhete Único', tipo: 'Despesa', categoria: 'Transporte', valor: 190.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-005', data: '2026-07-15', descricao: 'Freelance Dashboard Power BI', tipo: 'Receita', categoria: 'Freelance', valor: 950.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-006', data: '2026-07-18', descricao: 'Curso SQL & Modelagem Dimensional', tipo: 'Despesa', categoria: 'Estudos', valor: 149.90, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-007', data: '2026-07-19', descricao: 'Cinema + Pipoca Shopping', tipo: 'Despesa', categoria: 'Lazer', valor: 85.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-008', data: '2026-07-24', descricao: 'Spotify + Cloud + Streaming', tipo: 'Despesa', categoria: 'Assinaturas', valor: 74.90, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-009', data: '2026-07-28', descricao: 'Rendimentos CDB Liquidez Diária', tipo: 'Receita', categoria: 'Rendimentos', valor: 92.40, metodo_pagamento: 'Transferência' },

    // Agosto 2026
    { id: 'TRX-010', data: '2026-08-05', descricao: 'Bolsa Estágio Dados & BI', tipo: 'Receita', categoria: 'Salário / Estágio', valor: 2400.00, metodo_pagamento: 'Transferência' },
    { id: 'TRX-011', data: '2026-08-06', descricao: 'Aluguel + Condomínio', tipo: 'Despesa', categoria: 'Moradia', valor: 1050.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-012', data: '2026-08-09', descricao: 'Energia Elétrica + Fibra Ótica', tipo: 'Despesa', categoria: 'Moradia', valor: 188.40, metodo_pagamento: 'Boleto' },
    { id: 'TRX-013', data: '2026-08-12', descricao: 'Supermercado Atacadão', tipo: 'Despesa', categoria: 'Alimentação', valor: 462.80, metodo_pagamento: 'Cartão de Débito' },
    { id: 'TRX-014', data: '2026-08-14', descricao: 'Bilhete Único + Corridas App', tipo: 'Despesa', categoria: 'Transporte', valor: 215.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-015', data: '2026-08-18', descricao: 'Freelance Automação Planilha Python', tipo: 'Receita', categoria: 'Freelance', valor: 1150.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-016', data: '2026-08-22', descricao: 'Show Sesc + Jantar', tipo: 'Despesa', categoria: 'Lazer', valor: 110.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-017', data: '2026-08-24', descricao: 'Spotify + Cloud + Academia', tipo: 'Despesa', categoria: 'Assinaturas', valor: 149.90, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-018', data: '2026-08-29', descricao: 'Rendimentos Tesouro Selic', tipo: 'Receita', categoria: 'Rendimentos', valor: 104.20, metodo_pagamento: 'Transferência' },

    // Setembro 2026
    { id: 'TRX-019', data: '2026-09-05', descricao: 'Bolsa Estágio Dados & BI', tipo: 'Receita', categoria: 'Salário / Estágio', valor: 2400.00, metodo_pagamento: 'Transferência' },
    { id: 'TRX-020', data: '2026-09-06', descricao: 'Aluguel + Condomínio', tipo: 'Despesa', categoria: 'Moradia', valor: 1050.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-021', data: '2026-09-10', descricao: 'Supermercado + Hortifrúti', tipo: 'Despesa', categoria: 'Alimentação', valor: 448.20, metodo_pagamento: 'Cartão de Débito' },
    { id: 'TRX-022', data: '2026-09-12', descricao: 'Parque + Cafeteria Especial', tipo: 'Despesa', categoria: 'Lazer', valor: 95.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-023', data: '2026-09-15', descricao: 'Transporte Mensal Metrô', tipo: 'Despesa', categoria: 'Transporte', valor: 185.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-024', data: '2026-09-19', descricao: 'Livros Engenharia de Dados', tipo: 'Despesa', categoria: 'Estudos', valor: 168.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-025', data: '2026-09-21', descricao: 'Consultoria Relatório Excel', tipo: 'Receita', categoria: 'Freelance', valor: 780.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-026', data: '2026-09-24', descricao: 'Spotify + Cloud + Academia', tipo: 'Despesa', categoria: 'Assinaturas', valor: 149.90, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-027', data: '2026-09-29', descricao: 'Rendimentos CDB Liquidez Diária', tipo: 'Receita', categoria: 'Rendimentos', valor: 112.80, metodo_pagamento: 'Transferência' },

    // Outubro 2026
    { id: 'TRX-028', data: '2026-10-05', descricao: 'Bolsa Estágio Dados & BI', tipo: 'Receita', categoria: 'Salário / Estágio', valor: 2550.00, metodo_pagamento: 'Transferência' },
    { id: 'TRX-029', data: '2026-10-06', descricao: 'Aluguel + Condomínio', tipo: 'Despesa', categoria: 'Moradia', valor: 1050.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-030', data: '2026-10-08', descricao: 'Energia + Internet Residencial', tipo: 'Despesa', categoria: 'Moradia', valor: 194.50, metodo_pagamento: 'Boleto' },
    { id: 'TRX-031', data: '2026-10-11', descricao: 'Supermercado + Açougue', tipo: 'Despesa', categoria: 'Alimentação', valor: 489.90, metodo_pagamento: 'Cartão de Débito' },
    { id: 'TRX-032', data: '2026-10-14', descricao: 'Bilhete Único + Uber Chuva', tipo: 'Despesa', categoria: 'Transporte', valor: 230.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-033', data: '2026-10-18', descricao: 'Hamburgueria + Jogos com Amigos', tipo: 'Despesa', categoria: 'Lazer', valor: 120.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-034', data: '2026-10-20', descricao: 'Farmácia & Consulta Preventiva', tipo: 'Despesa', categoria: 'Saúde', valor: 165.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-035', data: '2026-10-24', descricao: 'Spotify + Cloud + Academia', tipo: 'Despesa', categoria: 'Assinaturas', valor: 149.90, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-036', data: '2026-10-28', descricao: 'Rendimentos Tesouro Selic', tipo: 'Receita', categoria: 'Rendimentos', valor: 121.50, metodo_pagamento: 'Transferência' },

    // Novembro 2026 (inclui outlier realista em Lazer para demonstrar detecção de anomalias)
    { id: 'TRX-037', data: '2026-11-05', descricao: 'Bolsa Estágio Dados & BI', tipo: 'Receita', categoria: 'Salário / Estágio', valor: 2550.00, metodo_pagamento: 'Transferência' },
    { id: 'TRX-038', data: '2026-11-06', descricao: 'Aluguel + Condomínio', tipo: 'Despesa', categoria: 'Moradia', valor: 1050.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-039', data: '2026-11-10', descricao: 'Supermercado Mensal', tipo: 'Despesa', categoria: 'Alimentação', valor: 455.00, metodo_pagamento: 'Cartão de Débito' },
    { id: 'TRX-040', data: '2026-11-13', descricao: 'Freelance Painel KPI Comercial', tipo: 'Receita', categoria: 'Freelance', valor: 1350.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-041', data: '2026-11-15', descricao: 'Viagem Feriado Litoral (Outlier)', tipo: 'Despesa', categoria: 'Lazer', valor: 690.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-042', data: '2026-11-18', descricao: 'Recarga Transporte Público', tipo: 'Despesa', categoria: 'Transporte', valor: 195.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-043', data: '2026-11-24', descricao: 'Spotify + Cloud + Academia', tipo: 'Despesa', categoria: 'Assinaturas', valor: 149.90, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-044', data: '2026-11-29', descricao: 'Rendimentos CDB Liquidez Diária', tipo: 'Receita', categoria: 'Rendimentos', valor: 131.00, metodo_pagamento: 'Transferência' },

    // Dezembro 2026
    { id: 'TRX-045', data: '2026-12-04', descricao: 'Bolsa Estágio Dados & BI', tipo: 'Receita', categoria: 'Salário / Estágio', valor: 2550.00, metodo_pagamento: 'Transferência' },
    { id: 'TRX-046', data: '2026-12-05', descricao: 'Aluguel + Condomínio', tipo: 'Despesa', categoria: 'Moradia', valor: 1050.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-047', data: '2026-12-08', descricao: 'Energia + Internet Residencial', tipo: 'Despesa', categoria: 'Moradia', valor: 196.00, metodo_pagamento: 'Boleto' },
    { id: 'TRX-048', data: '2026-12-09', descricao: 'Supermercado + Ceia', tipo: 'Despesa', categoria: 'Alimentação', valor: 510.40, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-049', data: '2026-12-10', descricao: 'Freelance Landing Page & Analytics', tipo: 'Receita', categoria: 'Freelance', valor: 1100.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-050', data: '2026-12-10', descricao: 'Certificação Power BI & Dados', tipo: 'Despesa', categoria: 'Estudos', valor: 245.00, metodo_pagamento: 'Cartão de Crédito' },
    { id: 'TRX-051', data: '2026-12-10', descricao: 'Bilhete Único Dezembro', tipo: 'Despesa', categoria: 'Transporte', valor: 190.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-052', data: '2026-12-10', descricao: 'Amigo Secreto & Confraternização', tipo: 'Despesa', categoria: 'Lazer', valor: 130.00, metodo_pagamento: 'Pix' },
    { id: 'TRX-053', data: '2026-12-10', descricao: 'Spotify + Cloud + Academia', tipo: 'Despesa', categoria: 'Assinaturas', valor: 149.90, metodo_pagamento: 'Cartão de Crédito' },
  ];
}

/* ==========================================================================
   Application State
   ========================================================================== */
const state = {
  transactions: [],
  filters: {
    month: 'all',
    type: 'all',
    category: 'all',
    search: '',
    sort: 'date-desc',
  },
  chartModes: {
    category: 'doughnut',
    evolution: 'bar',
  },
  charts: {
    category: null,
    evolution: null,
  },
  pendingImportFile: null,
  lastAnalytics: null,
};

/* ==========================================================================
   Formatting & Utility Helpers
   ========================================================================== */
const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const pctFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function formatBRL(value) {
  return brlFormatter.format(Number.isFinite(value) ? value : 0);
}

function formatPct(value) {
  return `${pctFormatter.format(Number.isFinite(value) ? value : 0)}%`;
}

function formatDateBR(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '—';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

function formatMonthLabel(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '—';
  const [year, month] = ym.split('-');
  const idx = parseInt(month, 10) - 1;
  return `${MONTH_NAMES_PT[idx] || month}/${year}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeText(str) {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function generateId() {
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TRX-${Date.now().toString(36).toUpperCase()}-${randomPart}`;
}

/**
 * Parses Brazilian (1.250,50 or 250,90) and US (1,250.50 or 250.90) numbers
 */
function parseFlexibleNumber(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
  let s = String(raw ?? '').trim();
  if (!s) return NaN;
  s = s.replace(/R\$/gi, '').replace(/\s+/g, '');

  const hasComma = s.includes(',');
  const hasDot = s.includes('.');

  if (hasComma && hasDot) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      // Brazilian format: 1.250,50
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      // US format: 1,250.50
      s = s.replace(/,/g, '');
    }
  } else if (hasComma) {
    s = s.replace(',', '.');
  }

  const parsed = Number(s);
  return Number.isFinite(parsed) ? Math.abs(parsed) : NaN;
}

function parseFlexibleDate(raw) {
  const s = String(raw ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const brMatch = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  }
  const isoAlt = s.match(/^(\d{4})\/(\d{2})\/(\d{2})$/);
  if (isoAlt) {
    return `${isoAlt[1]}-${isoAlt[2]}-${isoAlt[3]}`;
  }
  return null;
}

function getCategoryColor(cat) {
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const palette = isDark ? CATEGORY_COLORS_DARK : CATEGORY_COLORS_LIGHT;
  return palette[cat] || (isDark ? '#9CA3AF' : '#6B7280');
}

/* ==========================================================================
   Toast Notifications
   ========================================================================== */
function showToast(message, variant = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${variant === 'error' ? 'toast-error' : variant === 'info' ? 'toast-info' : ''}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(12px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    setTimeout(() => toast.remove(), 200);
  }, 3400);
}

/* ==========================================================================
   Persistence & Theme Management
   ========================================================================== */
function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) {
      const demo = createDemoTransactions();
      saveTransactions(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Invalid storage format');
    return parsed.filter(
      (t) =>
        t &&
        typeof t.descricao === 'string' &&
        (t.tipo === 'Receita' || t.tipo === 'Despesa') &&
        Number.isFinite(Number(t.valor)) &&
        typeof t.data === 'string'
    );
  } catch {
    const demo = createDemoTransactions();
    saveTransactions(demo);
    return demo;
  }
}

function saveTransactions(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(list));
  } catch {
    showToast('Não foi possível salvar no armazenamento local.', 'error');
  }
}

function applyTheme(theme) {
  const valid = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', valid);
  try {
    localStorage.setItem(STORAGE_KEYS.theme, valid);
  } catch {
    // Ignore storage quota errors
  }

  const sun = document.getElementById('icon-sun');
  const moon = document.getElementById('icon-moon');
  if (sun && moon) {
    sun.classList.toggle('hidden', valid === 'light');
    moon.classList.toggle('hidden', valid === 'dark');
  }

  // Re-render charts and table dots so colors match the active theme
  if (state.transactions.length > 0 || state.charts.category || state.charts.evolution) {
    const filtered = getFilteredTransactions();
    renderCharts(filtered);
    renderTable(filtered);
  }
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEYS.theme);
  } catch {
    // Ignore storage access errors
  }
  applyTheme(saved === 'light' ? 'light' : 'dark');
}

/* ==========================================================================
   Filtering & Sorting
   ========================================================================== */
function populateFilterSelects() {
  const monthSelect = document.getElementById('filter-month');
  const catSelect = document.getElementById('filter-category');

  const months = Array.from(
    new Set(state.transactions.map((t) => t.data.slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))
  ).sort((a, b) => b.localeCompare(a));

  const currentMonth = state.filters.month;
  monthSelect.innerHTML = '<option value="all">Todos os meses</option>';
  months.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = formatMonthLabel(m);
    monthSelect.appendChild(opt);
  });
  monthSelect.value = months.includes(currentMonth) ? currentMonth : 'all';
  state.filters.month = monthSelect.value;

  const categories = Array.from(
    new Set([
      ...CATEGORIES.Despesa,
      ...CATEGORIES.Receita,
      ...state.transactions.map((t) => t.categoria),
    ])
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const currentCat = state.filters.category;
  catSelect.innerHTML = '<option value="all">Todas as categorias</option>';
  categories.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    catSelect.appendChild(opt);
  });
  catSelect.value = categories.includes(currentCat) ? currentCat : 'all';
  state.filters.category = catSelect.value;
}

function getFilteredTransactions() {
  const { month, type, category, search, sort } = state.filters;
  const query = normalizeText(search);

  const filtered = state.transactions.filter((t) => {
    if (month !== 'all' && !t.data.startsWith(month)) return false;
    if (type !== 'all' && t.tipo !== type) return false;
    if (category !== 'all' && t.categoria !== category) return false;
    if (query) {
      const hay = normalizeText(`${t.descricao} ${t.categoria} ${t.metodo_pagamento || ''} ${t.tipo}`);
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    switch (sort) {
      case 'date-asc':
        return a.data.localeCompare(b.data) || a.id.localeCompare(b.id);
      case 'value-desc':
        return b.valor - a.valor;
      case 'value-asc':
        return a.valor - b.valor;
      case 'date-desc':
      default:
        return b.data.localeCompare(a.data) || b.id.localeCompare(a.id);
    }
  });

  return filtered;
}

/* ==========================================================================
   Analytics Engine (KPIs + BI Insights)
   ========================================================================== */
function computeAnalytics(filtered) {
  let income = 0;
  let expense = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  const expenseByCategory = {};
  const expenseItemsByCategory = {};
  const monthlyMap = {};
  const activeMonths = new Set();

  let essentialsTotal = 0;
  let wantsTotal = 0;

  filtered.forEach((t) => {
    const ym = t.data.slice(0, 7);
    activeMonths.add(ym);
    if (!monthlyMap[ym]) {
      monthlyMap[ym] = { income: 0, expense: 0 };
    }

    if (t.tipo === 'Receita') {
      income += t.valor;
      incomeCount += 1;
      monthlyMap[ym].income += t.valor;
    } else {
      expense += t.valor;
      expenseCount += 1;
      monthlyMap[ym].expense += t.valor;
      expenseByCategory[t.categoria] = (expenseByCategory[t.categoria] || 0) + t.valor;
      if (!expenseItemsByCategory[t.categoria]) expenseItemsByCategory[t.categoria] = [];
      expenseItemsByCategory[t.categoria].push(t);

      if (ESSENTIAL_CATEGORIES.has(t.categoria)) {
        essentialsTotal += t.valor;
      } else {
        wantsTotal += t.valor;
      }
    }
  });

  const monthCount = Math.max(activeMonths.size, 1);
  const balance = income - expense;
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;

  // Sorted category breakdown
  const categoryBreakdown = Object.entries(expenseByCategory)
    .map(([categoria, total]) => ({
      categoria,
      total,
      share: expense > 0 ? (total / expense) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Monthly chronological series
  const sortedMonths = Object.keys(monthlyMap).sort();
  const monthlySeries = sortedMonths.map((ym) => ({
    ym,
    label: formatMonthLabel(ym),
    income: monthlyMap[ym].income,
    expense: monthlyMap[ym].expense,
    balance: monthlyMap[ym].income - monthlyMap[ym].expense,
  }));

  // Anomaly / Outlier detection: individual expense > 2x category average (min 3 entries in category)
  // Uses full dataset if current filter is single month so baseline average is reliable
  const outlierSource = state.filters.month === 'all' ? filtered : state.transactions;
  const catBaseline = {};
  outlierSource
    .filter((t) => t.tipo === 'Despesa')
    .forEach((t) => {
      if (!catBaseline[t.categoria]) catBaseline[t.categoria] = [];
      catBaseline[t.categoria].push(t.valor);
    });

  const outliers = [];
  filtered
    .filter((t) => t.tipo === 'Despesa')
    .forEach((t) => {
      const values = catBaseline[t.categoria] || [];
      if (values.length < 3) return;
      const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
      if (avg > 0 && t.valor > avg * 2) {
        outliers.push({
          transaction: t,
          categoryAvg: avg,
          ratio: t.valor / avg,
        });
      }
    });
  outliers.sort((a, b) => b.ratio - a.ratio);

  // 50-30-20 proportions relative to income
  const essentialsPct = income > 0 ? (essentialsTotal / income) * 100 : 0;
  const wantsPct = income > 0 ? (wantsTotal / income) * 100 : 0;
  const savingsPct = income > 0 ? Math.max(0, (balance / income) * 100) : 0;

  // 6-month and 12-month savings projection based on monthly average net surplus
  const avgMonthlyNet = balance / monthCount;
  const projection6m = avgMonthlyNet * 6;
  const projection12m = avgMonthlyNet * 12;

  return {
    income,
    expense,
    balance,
    incomeCount,
    expenseCount,
    totalCount: filtered.length,
    monthCount,
    avgMonthlyIncome: income / monthCount,
    avgMonthlyExpense: expense / monthCount,
    avgMonthlyNet,
    savingsRate,
    categoryBreakdown,
    monthlySeries,
    outliers,
    rule503020: {
      essentialsTotal,
      wantsTotal,
      essentialsPct,
      wantsPct,
      savingsPct,
    },
    projection6m,
    projection12m,
  };
}

/* ==========================================================================
   Rendering: KPI Cards
   ========================================================================== */
function renderKPIs(analytics) {
  const elBalance = document.getElementById('kpi-balance');
  const elBalanceBadge = document.getElementById('kpi-balance-badge');
  const elBalanceMeta = document.getElementById('kpi-balance-meta');

  elBalance.textContent = formatBRL(analytics.balance);
  elBalance.classList.remove('text-income', 'text-expense');
  elBalanceBadge.classList.remove('pill-positive', 'pill-negative', 'pill-warning');

  if (analytics.balance > 0) {
    elBalance.classList.add('text-income');
    elBalanceBadge.classList.add('pill-positive');
    elBalanceBadge.textContent = 'Superávit';
  } else if (analytics.balance < 0) {
    elBalance.classList.add('text-expense');
    elBalanceBadge.classList.add('pill-negative');
    elBalanceBadge.textContent = 'Déficit';
  } else {
    elBalanceBadge.classList.add('pill-warning');
    elBalanceBadge.textContent = 'Equilibrado';
  }
  elBalanceMeta.textContent = `${analytics.totalCount} lançamento${analytics.totalCount === 1 ? '' : 's'} no período`;

  document.getElementById('kpi-income').textContent = formatBRL(analytics.income);
  document.getElementById('kpi-income-count').textContent = `${analytics.incomeCount} entrada${analytics.incomeCount === 1 ? '' : 's'}`;
  document.getElementById('kpi-income-avg').textContent = `Média: ${formatBRL(analytics.avgMonthlyIncome)}/mês`;

  document.getElementById('kpi-expense').textContent = formatBRL(analytics.expense);
  document.getElementById('kpi-expense-count').textContent = `${analytics.expenseCount} saída${analytics.expenseCount === 1 ? '' : 's'}`;
  document.getElementById('kpi-expense-avg').textContent = `Média: ${formatBRL(analytics.avgMonthlyExpense)}/mês`;

  const elSavings = document.getElementById('kpi-savings-rate');
  const elSavingsBar = document.getElementById('kpi-savings-bar');
  const elSavingsStatus = document.getElementById('kpi-savings-status');

  elSavings.textContent = formatPct(analytics.savingsRate);
  elSavings.classList.remove('text-income', 'text-expense', 'text-warning');
  elSavingsStatus.classList.remove('pill-positive', 'pill-warning', 'pill-negative');

  const clampedBar = Math.max(0, Math.min(100, analytics.savingsRate));
  elSavingsBar.style.width = `${clampedBar}%`;

  if (analytics.income === 0) {
    elSavingsStatus.classList.add('pill-warning');
    elSavingsStatus.textContent = 'Sem receitas';
    elSavingsBar.style.backgroundColor = 'var(--text-muted)';
  } else if (analytics.savingsRate >= 20) {
    elSavings.classList.add('text-income');
    elSavingsStatus.classList.add('pill-positive');
    elSavingsStatus.textContent = 'Saudável (≥ 20%)';
    elSavingsBar.style.backgroundColor = 'var(--color-income)';
  } else if (analytics.savingsRate >= 10) {
    elSavings.classList.add('text-warning');
    elSavingsStatus.classList.add('pill-warning');
    elSavingsStatus.textContent = 'Atenção (10–19%)';
    elSavingsBar.style.backgroundColor = 'var(--color-warning)';
  } else {
    elSavings.classList.add('text-expense');
    elSavingsStatus.classList.add('pill-negative');
    elSavingsStatus.textContent = 'Crítico (< 10%)';
    elSavingsBar.style.backgroundColor = 'var(--color-expense)';
  }
}

/* ==========================================================================
   Rendering: Chart.js Visuals
   ========================================================================== */
function getThemeChartPalette() {
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  return {
    text: isDark ? '#D1D5DB' : '#374151',
    muted: isDark ? '#9CA3AF' : '#6B7280',
    grid: isDark ? '#2B3036' : '#E5E7EB',
    tooltipBg: isDark ? '#111315' : '#111827',
    tooltipBorder: isDark ? '#3A414A' : '#374151',
    sliceBorder: isDark ? '#1A1D21' : '#FFFFFF',
    income: isDark ? '#34B37E' : '#047857',
    incomeFill: isDark ? 'rgba(52, 179, 126, 0.14)' : 'rgba(4, 120, 87, 0.09)',
    expense: isDark ? '#DC5A5A' : '#B91C1C',
    expenseFill: isDark ? 'rgba(220, 90, 90, 0.14)' : 'rgba(185, 28, 28, 0.08)',
    balance: isDark ? '#4B83F2' : '#1D4ED8',
  };
}

function renderCharts(filtered) {
  if (typeof Chart === 'undefined') return;
  const analytics = computeAnalytics(filtered);
  const palette = getThemeChartPalette();

  renderCategoryChart(analytics, palette);
  renderEvolutionChart(analytics, palette);
}

function renderCategoryChart(analytics, palette) {
  const canvas = document.getElementById('category-chart');
  const emptyEl = document.getElementById('category-chart-empty');
  if (!canvas || !emptyEl) return;

  if (state.charts.category) {
    state.charts.category.destroy();
    state.charts.category = null;
  }

  const breakdown = analytics.categoryBreakdown;
  if (breakdown.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  const labels = breakdown.map((b) => b.categoria);
  const values = breakdown.map((b) => Number(b.total.toFixed(2)));
  const colors = breakdown.map((b) => getCategoryColor(b.categoria));
  const mode = state.chartModes.category;

  const isDoughnut = mode === 'doughnut';

  state.charts.category = new Chart(canvas, {
    type: isDoughnut ? 'doughnut' : 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Despesas (R$)',
          data: values,
          backgroundColor: colors,
          borderColor: isDoughnut ? palette.sliceBorder : colors,
          borderWidth: isDoughnut ? 2 : 0,
          borderRadius: isDoughnut ? 0 : 4,
          hoverOffset: isDoughnut ? 4 : 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: isDoughnut ? 'x' : 'y',
      cutout: isDoughnut ? '62%' : undefined,
      plugins: {
        legend: {
          display: isDoughnut,
          position: 'right',
          labels: {
            color: palette.text,
            boxWidth: 10,
            boxHeight: 10,
            padding: 12,
            font: { family: "'Inter', sans-serif", size: 12, weight: '500' },
          },
        },
        tooltip: {
          backgroundColor: palette.tooltipBg,
          borderColor: palette.tooltipBorder,
          borderWidth: 1,
          titleColor: '#F9FAFB',
          bodyColor: '#E5E7EB',
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (ctx) => {
              const val = Number(ctx.raw) || 0;
              const share = analytics.expense > 0 ? (val / analytics.expense) * 100 : 0;
              return ` ${formatBRL(val)} (${formatPct(share)})`;
            },
          },
        },
      },
      scales: isDoughnut
        ? {}
        : {
            x: {
              border: { color: palette.grid },
              grid: { color: palette.grid },
              ticks: {
                color: palette.muted,
                font: { family: "'IBM Plex Mono', monospace", size: 11 },
                callback: (v) => `R$ ${Number(v).toLocaleString('pt-BR')}`,
              },
            },
            y: {
              border: { color: palette.grid },
              grid: { display: false },
              ticks: {
                color: palette.text,
                font: { family: "'Inter', sans-serif", size: 12 },
              },
            },
          },
    },
  });
}

function renderEvolutionChart(analytics, palette) {
  const canvas = document.getElementById('evolution-chart');
  const emptyEl = document.getElementById('evolution-chart-empty');
  if (!canvas || !emptyEl) return;

  if (state.charts.evolution) {
    state.charts.evolution.destroy();
    state.charts.evolution = null;
  }

  const series = analytics.monthlySeries;
  if (series.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  const labels = series.map((s) => s.label);
  const incomeData = series.map((s) => Number(s.income.toFixed(2)));
  const expenseData = series.map((s) => Number(s.expense.toFixed(2)));
  const balanceData = series.map((s) => Number(s.balance.toFixed(2)));
  const mode = state.chartModes.evolution;
  const isLine = mode === 'line';

  const datasets = [
    {
      label: 'Receitas',
      data: incomeData,
      backgroundColor: isLine ? palette.incomeFill : palette.income,
      borderColor: palette.income,
      borderWidth: isLine ? 2 : 0,
      borderRadius: isLine ? 0 : 3,
      tension: 0.2,
      fill: isLine,
      pointRadius: isLine ? 3.5 : 0,
      pointHoverRadius: 5,
    },
    {
      label: 'Despesas',
      data: expenseData,
      backgroundColor: isLine ? palette.expenseFill : palette.expense,
      borderColor: palette.expense,
      borderWidth: isLine ? 2 : 0,
      borderRadius: isLine ? 0 : 3,
      tension: 0.2,
      fill: isLine,
      pointRadius: isLine ? 3.5 : 0,
      pointHoverRadius: 5,
    },
    {
      type: 'line',
      label: 'Saldo líquido',
      data: balanceData,
      borderColor: palette.balance,
      backgroundColor: palette.balance,
      borderWidth: 2,
      borderDash: [5, 4],
      tension: 0.2,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: false,
    },
  ];

  state.charts.evolution = new Chart(canvas, {
    type: isLine ? 'line' : 'bar',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: palette.text,
            usePointStyle: true,
            boxWidth: 8,
            padding: 14,
            font: { family: "'Inter', sans-serif", size: 12, weight: '500' },
          },
        },
        tooltip: {
          backgroundColor: palette.tooltipBg,
          borderColor: palette.tooltipBorder,
          borderWidth: 1,
          titleColor: '#F9FAFB',
          bodyColor: '#E5E7EB',
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatBRL(Number(ctx.raw) || 0)}`,
          },
        },
      },
      scales: {
        x: {
          border: { color: palette.grid },
          grid: { display: false },
          ticks: {
            color: palette.text,
            font: { family: "'Inter', sans-serif", size: 12 },
          },
        },
        y: {
          border: { color: palette.grid },
          grid: { color: palette.grid },
          ticks: {
            color: palette.muted,
            font: { family: "'IBM Plex Mono', monospace", size: 11 },
            callback: (v) => `R$ ${Number(v).toLocaleString('pt-BR')}`,
          },
        },
      },
    },
  });
}

/* ==========================================================================
   Rendering: Smart BI Insights Panel
   ========================================================================== */
function renderInsights(analytics) {
  const container = document.getElementById('insights-cards');
  const scopeTag = document.getElementById('insights-scope-tag');
  if (!container) return;

  scopeTag.textContent =
    state.filters.month === 'all'
      ? `Analisando ${analytics.monthCount} ${analytics.monthCount === 1 ? 'mês' : 'meses'} (${analytics.totalCount} lançamentos)`
      : `Escopo: ${formatMonthLabel(state.filters.month)} (${analytics.totalCount} lançamentos)`;

  // 1. Spending Concentration Insight
  let concCard = '';
  const topCat = analytics.categoryBreakdown[0];
  if (!topCat) {
    concCard = `
      <article class="insight-item status-info">
        <div class="insight-top">
          <span class="insight-title">1. Concentração de Gastos</span>
          <span class="kpi-pill pill-info">Sem despesas</span>
        </div>
        <p class="insight-body">Nenhuma despesa registrada no filtro atual para calcular concentração por categoria.</p>
      </article>
    `;
  } else {
    const highConc = topCat.share > 35;
    concCard = `
      <article class="insight-item ${highConc ? 'status-warn' : 'status-good'}">
        <div class="insight-top">
          <span class="insight-title">1. Concentração de Gastos</span>
          <span class="kpi-pill ${highConc ? 'pill-warning' : 'pill-positive'}">
            ${highConc ? 'Alerta > 35%' : 'Distribuído'}
          </span>
        </div>
        <p class="insight-body">
          <strong>${escapeHtml(topCat.categoria)}</strong> concentra <strong class="mono">${formatPct(topCat.share)}</strong>
          (<span class="mono">${formatBRL(topCat.total)}</span>) das despesas totais.
          ${
            highConc
              ? 'Acima do limite recomendado de 35% em uma única categoria — avalie renegociar custos fixos ou ampliar fontes de receita.'
              : 'Boa diversificação de gastos, sem dependência excessiva de uma única categoria.'
          }
        </p>
      </article>
    `;
  }

  // 2. 50-30-20 Financial Health Rule
  const r = analytics.rule503020;
  const healthStatus =
    analytics.income === 0
      ? { cls: 'status-info', pill: 'pill-info', label: 'Sem receitas' }
      : analytics.savingsRate >= 20 && r.essentialsPct <= 55
        ? { cls: 'status-good', pill: 'pill-positive', label: 'Aderente' }
        : analytics.savingsRate >= 10
          ? { cls: 'status-warn', pill: 'pill-warning', label: 'Ajuste leve' }
          : { cls: 'status-alert', pill: 'pill-negative', label: 'Atenção' };

  const ruleCard = `
    <article class="insight-item ${healthStatus.cls}">
      <div class="insight-top">
        <span class="insight-title">2. Saúde Financeira (Regra 50-30-20)</span>
        <span class="kpi-pill ${healthStatus.pill}">${healthStatus.label}</span>
      </div>
      <div class="rule-bars">
        <div class="rule-row">
          <span>Essenciais (≤50%)</span>
          <div class="rule-track"><div class="rule-fill" style="width:${Math.min(100, r.essentialsPct)}%; background: var(--accent-primary);"></div></div>
          <span class="mono text-right">${formatPct(r.essentialsPct)}</span>
        </div>
        <div class="rule-row">
          <span>Desejos (≤30%)</span>
          <div class="rule-track"><div class="rule-fill" style="width:${Math.min(100, r.wantsPct)}%; background: var(--color-warning);"></div></div>
          <span class="mono text-right">${formatPct(r.wantsPct)}</span>
        </div>
        <div class="rule-row">
          <span>Poupança (≥20%)</span>
          <div class="rule-track"><div class="rule-fill" style="width:${Math.min(100, r.savingsPct)}%; background: var(--color-income);"></div></div>
          <span class="mono text-right">${formatPct(r.savingsPct)}</span>
        </div>
      </div>
    </article>
  `;

  // 3. Anomaly / Outlier Detection (> 2x category average)
  let outlierCard = '';
  if (analytics.outliers.length === 0) {
    outlierCard = `
      <article class="insight-item status-good">
        <div class="insight-top">
          <span class="insight-title">3. Detecção de Anomalias (Outliers)</span>
          <span class="kpi-pill pill-positive">Normal</span>
        </div>
        <p class="insight-body">
          Nenhum gasto pontual superou <strong>2× a média histórica</strong> da própria categoria. Seu padrão de consumo está consistente.
        </p>
      </article>
    `;
  } else {
    const itemsHtml = analytics.outliers
      .slice(0, 3)
      .map(
        (o) => `
          <li>
            <strong>${escapeHtml(o.transaction.descricao)}</strong> (${escapeHtml(o.transaction.categoria)}):
            <span class="mono">${formatBRL(o.transaction.valor)}</span> —
            <strong class="mono">${o.ratio.toFixed(1)}×</strong> acima da média (${formatBRL(o.categoryAvg)}).
          </li>
        `
      )
      .join('');
    outlierCard = `
      <article class="insight-item status-alert">
        <div class="insight-top">
          <span class="insight-title">3. Detecção de Anomalias (Outliers)</span>
          <span class="kpi-pill pill-negative">${analytics.outliers.length} alerta${analytics.outliers.length > 1 ? 's' : ''}</span>
        </div>
        <p class="insight-body">Despesas individuais acima de <strong>2× a média</strong> da categoria:</p>
        <ul class="outlier-list">${itemsHtml}</ul>
      </article>
    `;
  }

  // 4. 6-Month & 12-Month Savings Projection
  const projPositive = analytics.avgMonthlyNet > 0;
  const projCard = `
    <article class="insight-item ${projPositive ? 'status-good' : 'status-alert'}">
      <div class="insight-top">
        <span class="insight-title">4. Projeção de Reserva Acumulada</span>
        <span class="kpi-pill ${projPositive ? 'pill-positive' : 'pill-negative'}">
          ${projPositive ? 'Ritmo positivo' : 'Ritmo negativo'}
        </span>
      </div>
      <p class="insight-body">
        Mantendo a média líquida de <strong class="mono">${formatBRL(analytics.avgMonthlyNet)}/mês</strong>, sua projeção linear sem juros compostos é:
      </p>
      <div class="projection-metrics">
        <div class="proj-box">
          <span class="proj-label">Em 6 meses</span>
          <span class="proj-val mono ${projPositive ? 'text-income' : 'text-expense'}">${formatBRL(analytics.projection6m)}</span>
        </div>
        <div class="proj-box">
          <span class="proj-label">Em 12 meses</span>
          <span class="proj-val mono ${projPositive ? 'text-income' : 'text-expense'}">${formatBRL(analytics.projection12m)}</span>
        </div>
      </div>
    </article>
  `;

  container.innerHTML = `${concCard}${ruleCard}${outlierCard}${projCard}`;
}

/* ==========================================================================
   Rendering: Transactions Table
   ========================================================================== */
function renderTable(filtered) {
  const tbody = document.getElementById('transactions-tbody');
  const emptyState = document.getElementById('table-empty-state');
  const summaryText = document.getElementById('table-summary-text');
  if (!tbody || !emptyState || !summaryText) return;

  const netSum = filtered.reduce((acc, t) => acc + (t.tipo === 'Receita' ? t.valor : -t.valor), 0);
  summaryText.textContent = `Exibindo ${filtered.length} ${filtered.length === 1 ? 'transação' : 'transações'} · Saldo líquido filtrado: ${formatBRL(netSum)}`;

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  const rowsHtml = filtered
    .map((t) => {
      const isIncome = t.tipo === 'Receita';
      const sign = isIncome ? '+' : '-';
      const color = getCategoryColor(t.categoria);

      return `
        <tr>
          <td class="mono">${formatDateBR(t.data)}</td>
          <td><strong>${escapeHtml(t.descricao)}</strong></td>
          <td>
            <span class="cat-badge">
              <span class="cat-dot" style="background:${color}"></span>
              ${escapeHtml(t.categoria)}
            </span>
          </td>
          <td>${escapeHtml(t.metodo_pagamento || 'Pix')}</td>
          <td>
            <span class="type-badge ${isIncome ? 'type-badge-income' : 'type-badge-expense'}">
              ${escapeHtml(t.tipo)}
            </span>
          </td>
          <td class="text-right mono amount-cell ${isIncome ? 'text-income' : 'text-expense'}">
            ${sign} ${formatBRL(t.valor)}
          </td>
          <td class="text-center">
            <button
              type="button"
              class="btn-danger-icon"
              data-delete-id="${escapeHtml(t.id)}"
              title="Excluir transação"
              aria-label="Excluir ${escapeHtml(t.descricao)}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 6H21M8 6V4A1 1 0 0 1 9 3H15A1 1 0 0 1 16 4V6M19 6L18.1 19.1A2 2 0 0 1 16.1 21H7.9A2 2 0 0 1 5.9 19.1L5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.innerHTML = rowsHtml;
}

/* ==========================================================================
   Main Render Coordinator
   ========================================================================== */
function renderApp() {
  populateFilterSelects();
  const filtered = getFilteredTransactions();
  const analytics = computeAnalytics(filtered);
  state.lastAnalytics = analytics;

  renderKPIs(analytics);
  renderCharts(filtered);
  renderInsights(analytics);
  renderTable(filtered);
}

/* ==========================================================================
   CSV Export & Smart Auto-Detect Import (Excel & Power BI Ready)
   ========================================================================== */
function csvEscape(value, delimiter) {
  const str = String(value ?? '');
  if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportTransactionsCSV() {
  const list = getFilteredTransactions();
  if (list.length === 0) {
    showToast('Não há transações no filtro atual para exportar.', 'error');
    return;
  }

  const delimiter = ';';
  const headers = ['id', 'data', 'descricao', 'tipo', 'categoria', 'valor', 'metodo_pagamento'];
  const lines = [headers.join(delimiter)];

  list.forEach((t) => {
    const valorPtBr = t.valor.toFixed(2).replace('.', ',');
    const row = [
      t.id,
      t.data,
      t.descricao,
      t.tipo,
      t.categoria,
      valorPtBr,
      t.metodo_pagamento || 'Pix',
    ].map((cell) => csvEscape(cell, delimiter));
    lines.push(row.join(delimiter));
  });

  // UTF-8 with BOM (\uFEFF) ensures Excel PT-BR opens accents and ';' columns cleanly
  const csvContent = `\uFEFF${lines.join('\r\n')}\r\n`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  const suffix = state.filters.month === 'all' ? 'completo' : state.filters.month;
  link.href = url;
  link.download = `financas_bi_${suffix}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast(`CSV exportado (${list.length} registros · UTF-8 BOM para Excel/Power BI).`);
}

function detectDelimiter(headerLine) {
  const semicolons = (headerLine.match(/;/g) || []).length;
  const commas = (headerLine.match(/,/g) || []).length;
  return semicolons >= commas ? ';' : ',';
}

function parseCSVLine(line, delimiter) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCSVText(rawText) {
  const cleaned = rawText.replace(/^\uFEFF/, '');
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('O arquivo CSV precisa conter cabeçalho e pelo menos uma linha de dados.');
  }

  const delimiter = detectDelimiter(lines[0]);
  const rawHeaders = parseCSVLine(lines[0], delimiter).map((h) => normalizeText(h));

  const findCol = (aliases) => rawHeaders.findIndex((h) => aliases.includes(h));

  const idxId = findCol(['id', 'codigo', 'cod']);
  const idxData = findCol(['data', 'date', 'dt', 'dia']);
  const idxDesc = findCol(['descricao', 'description', 'desc', 'titulo', 'historico', 'lancamento']);
  const idxTipo = findCol(['tipo', 'type', 'natureza']);
  const idxCat = findCol(['categoria', 'category', 'grupo']);
  const idxValor = findCol(['valor', 'value', 'amount', 'quantia', 'preco']);
  const idxMetodo = findCol(['metodo_pagamento', 'pagamento', 'metodo', 'forma_pagamento', 'payment']);

  if (idxData === -1 || idxDesc === -1 || idxValor === -1) {
    throw new Error(
      'Colunas obrigatórias não encontradas. Use cabeçalhos como: data;descricao;tipo;categoria;valor'
    );
  }

  const imported = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCSVLine(lines[i], delimiter);
    const isoDate = parseFlexibleDate(cols[idxData]);
    const descricao = (cols[idxDesc] || '').trim();
    const rawValue = cols[idxValor];
    const valor = parseFlexibleNumber(rawValue);

    if (!isoDate || !descricao || !Number.isFinite(valor) || valor <= 0) {
      skipped += 1;
      continue;
    }

    let tipo = 'Despesa';
    if (idxTipo !== -1 && cols[idxTipo]) {
      const tNorm = normalizeText(cols[idxTipo]);
      if (['receita', 'entrada', 'income', 'credito', 'ganho'].includes(tNorm)) {
        tipo = 'Receita';
      } else {
        tipo = 'Despesa';
      }
    } else if (String(rawValue).trim().startsWith('+')) {
      tipo = 'Receita';
    }

    const categoria = (idxCat !== -1 && cols[idxCat] ? cols[idxCat].trim() : 'Outros') || 'Outros';
    const metodo = (idxMetodo !== -1 && cols[idxMetodo] ? cols[idxMetodo].trim() : 'Pix') || 'Pix';
    const id = (idxId !== -1 && cols[idxId] ? cols[idxId].trim() : '') || generateId();

    imported.push({
      id,
      data: isoDate,
      descricao,
      tipo,
      categoria,
      valor: Number(valor.toFixed(2)),
      metodo_pagamento: metodo,
    });
  }

  if (imported.length === 0) {
    throw new Error('Nenhuma linha válida foi encontrada no arquivo CSV.');
  }

  return { imported, skipped, delimiter };
}

/* ==========================================================================
   Optional Gemini API Commentary Integration
   ========================================================================== */
async function runGeminiDiagnosis() {
  const keyInput = document.getElementById('gemini-api-key');
  const outputEl = document.getElementById('ai-output');
  const runBtn = document.getElementById('btn-run-gemini');
  const apiKey = keyInput.value.trim();

  if (!apiKey) {
    showToast('Informe uma chave da API do Google Gemini para continuar.', 'error');
    keyInput.focus();
    return;
  }

  try {
    sessionStorage.setItem(STORAGE_KEYS.geminiKey, apiKey);
  } catch {
    // Ignore storage error
  }

  const a = state.lastAnalytics;
  if (!a || a.totalCount === 0) {
    showToast('Adicione ou filtre transações antes de solicitar o diagnóstico.', 'error');
    return;
  }

  const topCategoriesText = a.categoryBreakdown
    .slice(0, 5)
    .map((c) => `${c.categoria}: ${formatBRL(c.total)} (${formatPct(c.share)})`)
    .join('; ');

  const outliersText =
    a.outliers.length > 0
      ? a.outliers
          .slice(0, 3)
          .map((o) => `${o.transaction.descricao} (${formatBRL(o.transaction.valor)}, ${o.ratio.toFixed(1)}x a média de ${o.transaction.categoria})`)
          .join('; ')
      : 'Nenhum outlier acima de 2x a média';

  const prompt = [
    'Atue como um analista de BI e planejador financeiro pessoal brasileiro.',
    'Com base exclusivamente nos indicadores abaixo, escreva um parecer executivo objetivo em português do Brasil (máximo 4 tópicos curtos com ações práticas):',
    `- Período analisado: ${state.filters.month === 'all' ? `${a.monthCount} meses` : formatMonthLabel(state.filters.month)}`,
    `- Receitas totais: ${formatBRL(a.income)} (média ${formatBRL(a.avgMonthlyIncome)}/mês)`,
    `- Despesas totais: ${formatBRL(a.expense)} (média ${formatBRL(a.avgMonthlyExpense)}/mês)`,
    `- Saldo líquido: ${formatBRL(a.balance)} | Taxa de economia: ${formatPct(a.savingsRate)}`,
    `- Regra 50-30-20: Essenciais ${formatPct(a.rule503020.essentialsPct)}, Desejos ${formatPct(a.rule503020.wantsPct)}, Poupança ${formatPct(a.rule503020.savingsPct)}`,
    `- Principais categorias de despesa: ${topCategoriesText || 'Nenhuma'}`,
    `- Anomalias detectadas: ${outliersText}`,
    `- Projeção linear de reserva em 6 meses: ${formatBRL(a.projection6m)}`,
  ].join('\n');

  runBtn.disabled = true;
  runBtn.textContent = 'Processando...';
  outputEl.classList.remove('hidden');
  outputEl.textContent = 'Consultando API Gemini (gemini-2.5-flash)...';

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 512,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      const errMsg = data?.error?.message || `Erro HTTP ${response.status}`;
      throw new Error(errMsg);
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      throw new Error('A API retornou uma resposta vazia.');
    }

    outputEl.textContent = reply.trim();
    showToast('Resumo analítico gerado via Gemini API.');
  } catch (err) {
    outputEl.textContent = `Não foi possível gerar o resumo: ${err.message}`;
    showToast('Erro ao consultar a Gemini API. Verifique a chave informada.', 'error');
  } finally {
    runBtn.disabled = false;
    runBtn.innerHTML = '<span>Gerar resumo</span>';
  }
}

/* ==========================================================================
   Modal & Form Handlers
   ========================================================================== */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('hidden');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('hidden');
}

function populateTransactionCategories(tipo) {
  const select = document.getElementById('trx-category');
  const list = CATEGORIES[tipo] || CATEGORIES.Despesa;
  select.innerHTML = '';
  list.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
}

function resetTransactionForm() {
  const form = document.getElementById('transaction-form');
  form.reset();
  form.querySelector('input[name="tipo"][value="Despesa"]').checked = true;
  populateTransactionCategories('Despesa');

  const today = new Date();
  const isoToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  document.getElementById('trx-date').value = isoToday;

  ['err-description', 'err-value', 'err-date', 'err-category'].forEach((id) => {
    document.getElementById(id).textContent = '';
  });
}

function handleTransactionSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;

  const tipo = form.querySelector('input[name="tipo"]:checked')?.value || 'Despesa';
  const descricao = document.getElementById('trx-description').value.trim();
  const valorRaw = document.getElementById('trx-value').value.trim();
  const data = document.getElementById('trx-date').value.trim();
  const categoria = document.getElementById('trx-category').value.trim();
  const metodo = document.getElementById('trx-payment').value.trim() || 'Pix';

  let valid = true;
  const setErr = (id, msg) => {
    document.getElementById(id).textContent = msg;
    if (msg) valid = false;
  };

  setErr('err-description', descricao.length < 2 ? 'Informe uma descrição com pelo menos 2 caracteres.' : '');

  const valor = parseFlexibleNumber(valorRaw);
  setErr('err-value', !Number.isFinite(valor) || valor <= 0 ? 'Informe um valor positivo válido (ex.: 150,90).' : '');

  setErr('err-date', !/^\d{4}-\d{2}-\d{2}$/.test(data) ? 'Selecione uma data válida.' : '');
  setErr('err-category', !categoria ? 'Selecione uma categoria.' : '');

  if (!valid) return;

  const newTrx = {
    id: generateId(),
    data,
    descricao,
    tipo,
    categoria,
    valor: Number(valor.toFixed(2)),
    metodo_pagamento: metodo,
  };

  state.transactions.unshift(newTrx);
  saveTransactions(state.transactions);
  closeModal('modal-transaction');
  renderApp();
  showToast(`${tipo} "${descricao}" adicionada (${formatBRL(newTrx.valor)}).`);
}

function deleteTransactionById(id) {
  const target = state.transactions.find((t) => t.id === id);
  if (!target) return;

  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveTransactions(state.transactions);
  renderApp();
  showToast(`Transação "${target.descricao}" removida.`, 'info');
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */
function bindEvents() {
  // Theme toggle
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Filters
  document.getElementById('filter-month').addEventListener('change', (e) => {
    state.filters.month = e.target.value;
    renderApp();
  });

  document.getElementById('filter-type').addEventListener('change', (e) => {
    state.filters.type = e.target.value;
    renderApp();
  });

  document.getElementById('filter-category').addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    renderApp();
  });

  document.getElementById('filter-search').addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    renderApp();
  });

  document.getElementById('sort-transactions').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    renderApp();
  });

  const clearFilters = () => {
    state.filters.month = 'all';
    state.filters.type = 'all';
    state.filters.category = 'all';
    state.filters.search = '';
    document.getElementById('filter-month').value = 'all';
    document.getElementById('filter-type').value = 'all';
    document.getElementById('filter-category').value = 'all';
    document.getElementById('filter-search').value = '';
    renderApp();
  };

  document.getElementById('btn-clear-filters').addEventListener('click', clearFilters);
  document.getElementById('btn-empty-clear').addEventListener('click', clearFilters);

  // Chart type segmented controls
  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chartKey = btn.dataset.chart;
      const chartType = btn.dataset.type;
      if (!chartKey || !chartType) return;

      state.chartModes[chartKey] = chartType;
      btn.parentElement.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderCharts(getFilteredTransactions());
    });
  });

  // Open new transaction modal
  const openNewTrx = () => {
    resetTransactionForm();
    openModal('modal-transaction');
    setTimeout(() => document.getElementById('trx-description').focus(), 40);
  };
  document.getElementById('btn-new-transaction').addEventListener('click', openNewTrx);
  document.getElementById('btn-empty-add').addEventListener('click', openNewTrx);

  // Switch categories when radio tipo changes
  document.querySelectorAll('#transaction-form input[name="tipo"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      populateTransactionCategories(e.target.value);
    });
  });

  document.getElementById('transaction-form').addEventListener('submit', handleTransactionSubmit);

  // Delete transaction via event delegation
  document.getElementById('transactions-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-id]');
    if (!btn) return;
    deleteTransactionById(btn.dataset.deleteId);
  });

  // Reset Demo Data
  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    const demo = createDemoTransactions();
    state.transactions = demo;
    saveTransactions(demo);
    clearFilters();
    showToast(`Dados demonstrativos restaurados (${demo.length} transações brasileiras).`);
  });

  // Export CSV
  document.getElementById('btn-export-csv').addEventListener('click', exportTransactionsCSV);

  // Import CSV Modal & Dropzone
  const fileInput = document.getElementById('csv-file-input');
  const dropzone = document.getElementById('csv-dropzone');
  const fileNameLabel = document.getElementById('csv-file-name');
  const confirmImportBtn = document.getElementById('btn-confirm-import');

  const setPendingFile = (file) => {
    if (!file) return;
    state.pendingImportFile = file;
    fileNameLabel.textContent = `Arquivo selecionado: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    confirmImportBtn.disabled = false;
  };

  document.getElementById('btn-open-import').addEventListener('click', () => {
    state.pendingImportFile = null;
    fileInput.value = '';
    fileNameLabel.textContent = '';
    confirmImportBtn.disabled = true;
    openModal('modal-import');
  });

  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      setPendingFile(e.target.files[0]);
    }
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setPendingFile(e.dataTransfer.files[0]);
    }
  });

  confirmImportBtn.addEventListener('click', async () => {
    if (!state.pendingImportFile) return;
    try {
      const text = await state.pendingImportFile.text();
      const { imported, skipped, delimiter } = parseCSVText(text);
      const mode = document.querySelector('input[name="import-mode"]:checked')?.value || 'merge';

      if (mode === 'replace') {
        state.transactions = imported;
      } else {
        const existingIds = new Set(state.transactions.map((t) => t.id));
        const normalized = imported.map((t) =>
          existingIds.has(t.id) ? { ...t, id: generateId() } : t
        );
        state.transactions = [...normalized, ...state.transactions];
      }

      saveTransactions(state.transactions);
      closeModal('modal-import');
      renderApp();
      const skipMsg = skipped > 0 ? ` (${skipped} linha(s) ignorada(s))` : '';
      showToast(
        `${imported.length} transações importadas (separador "${delimiter}")${skipMsg}.`
      );
    } catch (err) {
      showToast(err.message || 'Erro ao importar o arquivo CSV.', 'error');
    }
  });

  // Close modals
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal('modal-transaction');
      closeModal('modal-import');
    }
  });

  // Optional Gemini Advisor Controls
  const aiPanel = document.getElementById('ai-advisor-panel');
  const toggleAiBtn = document.getElementById('btn-toggle-ai');
  const keyInput = document.getElementById('gemini-api-key');

  const savedKey = sessionStorage.getItem(STORAGE_KEYS.geminiKey);
  if (savedKey) keyInput.value = savedKey;

  toggleAiBtn.addEventListener('click', () => {
    const isHidden = aiPanel.classList.toggle('hidden');
    toggleAiBtn.textContent = isHidden ? 'Configurar API' : 'Ocultar API';
  });

  document.getElementById('btn-run-gemini').addEventListener('click', runGeminiDiagnosis);

  document.getElementById('btn-clear-gemini').addEventListener('click', () => {
    keyInput.value = '';
    sessionStorage.removeItem(STORAGE_KEYS.geminiKey);
    const out = document.getElementById('ai-output');
    out.textContent = '';
    out.classList.add('hidden');
    showToast('Chave Gemini removida da sessão.', 'info');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  state.transactions = loadTransactions();
  bindEvents();
  renderApp();
});
