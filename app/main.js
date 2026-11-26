// Hearth & Home Budget — the router. One job: read the hash, render the
// matching page into #app, and keep the month switcher, navigation and the
// footer's reset button working. Every page is a hash route, so each section
// of the site is reached by a link and the back button works.

import { loadState, resetState } from './data.js';
import { renderDashboard } from './views.js';
import { bindTransactions, renderTransactions } from './transactions.js';
import { bindBudget, renderBudget } from './budget.js';
import { bindGoals, renderGoals } from './goals.js';
import { bindBills, renderBills } from './bills.js';
import { renderReports } from './reports.js';
import { addMonths, monthLabel, todayKey } from './format.js';

const state = loadState();
let month = todayKey();
const query = { search: '', category: '', type: '' };

const app = document.querySelector('#app');
const monthLabelEl = document.querySelector('#month-label');

const ROUTES = {
  '': { render: () => renderDashboard(state, month), nav: 'dashboard' },
  transactions: {
    render: () => renderTransactions(state, month, query),
    bind: (root, ctx) => bindTransactions(root, ctx),
    nav: 'transactions',
  },
  budget: {
    render: () => renderBudget(state, month),
    bind: (root, ctx) => bindBudget(root, ctx),
    nav: 'budget',
  },
  goals: { render: () => renderGoals(state), nav: 'goals', bind: (root, ctx) => bindGoals(root, ctx) },
  bills: {
    render: () => renderBills(state, month),
    bind: (root, ctx) => bindBills(root, ctx),
    nav: 'bills',
  },
  reports: { render: () => renderReports(state, month), nav: 'reports' },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const name = hash.split('/')[0].split('?')[0];
  return ROUTES[name] ?? ROUTES[''];
}

function refresh() {
  const route = currentRoute();
  app.innerHTML = route.render();
  if (route.bind) route.bind(app, { state, month, query, refresh });
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('data-nav') === route.nav);
  });
  monthLabelEl.textContent = monthLabel(month);
  window.scrollTo(0, 0);
}

document.querySelector('#month-prev').addEventListener('click', () => {
  month = addMonths(month, -1);
  refresh();
});
document.querySelector('#month-next').addEventListener('click', () => {
  month = addMonths(month, 1);
  refresh();
});

document.querySelector('#reset-data').addEventListener('click', () => {
  if (window.confirm('Reset all budget data back to the starting figures? Your edits will be lost.')) {
    resetState();
    month = todayKey();
    refresh();
  }
});

window.addEventListener('hashchange', refresh);

// Keyboard shortcut: press "n" anywhere to jump to the new-transaction form.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'n' || event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) return;
  if (window.location.hash.replace(/^#\/?/, '').split('/')[0] !== 'transactions') {
    window.location.hash = '#/transactions';
  }
  const desc = document.querySelector('#tx-form input[name="desc"]');
  if (desc) { desc.focus(); event.preventDefault(); }
});

refresh();
