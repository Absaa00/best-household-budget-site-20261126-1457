// The Rivera household's budget data: the seed figures and the store that
// keeps them in the browser's local storage. Nothing here leaves the device.
//
// The seed is one household's real-looking November 2026: two salaries, rent,
// weekly groceries, bills and a savings transfer, plus a lighter October so
// the month switcher has somewhere to go. Every figure the site shows comes
// from this store, and every edit the household makes writes back to it.

import { monthOf } from './format.js';

const STORAGE_KEY = 'hearth-home-budget-v1';

export const CATEGORIES = [
  'Housing', 'Groceries', 'Dining Out', 'Transport', 'Utilities',
  'Health', 'Entertainment', 'Kids & School', 'Personal', 'Savings',
];

export const CATEGORY_COLORS = {
  Housing: '#2e6f5e',
  Groceries: '#7c9a3f',
  'Dining Out': '#dd9a2b',
  Transport: '#4f7fa8',
  Utilities: '#6a6aa8',
  Health: '#c65b7c',
  Entertainment: '#a06ab8',
  'Kids & School': '#3f8f8a',
  Personal: '#b07a4f',
  Savings: '#2e7d32',
  Income: '#2e7d32',
};

function seedTransactions() {
  // [id, date, description, category, amount, type]
  const rows = [
    ['t01', '2026-11-01', 'Maya Rivera — salary', 'Income', 3900.0, 'income'],
    ['t02', '2026-11-01', 'Rent — Maple Court Apartments', 'Housing', 1850.0, 'expense'],
    ['t03', '2026-11-02', 'Whole Foods — weekly shop', 'Groceries', 186.4, 'expense'],
    ['t04', '2026-11-03', 'Shell — gas', 'Transport', 52.3, 'expense'],
    ['t05', '2026-11-04', 'Electric bill — City Power', 'Utilities', 132.15, 'expense'],
    ['t06', '2026-11-05', 'Netflix + Spotify', 'Entertainment', 32.98, 'expense'],
    ['t07', '2026-11-06', "Trader Joe's — groceries", 'Groceries', 94.75, 'expense'],
    ['t08', '2026-11-07', 'School lunches — Leo & Mia', 'Kids & School', 48.0, 'expense'],
    ['t09', '2026-11-08', 'Etsy shop payout', 'Income', 200.0, 'income'],
    ['t10', '2026-11-08', 'Dinner — Olive Garden', 'Dining Out', 68.4, 'expense'],
    ['t11', '2026-11-09', 'Internet — Fiber 500', 'Utilities', 79.0, 'expense'],
    ['t12', '2026-11-10', 'CVS — pharmacy', 'Health', 42.6, 'expense'],
    ['t13', '2026-11-11', 'Costco — bulk groceries', 'Groceries', 212.85, 'expense'],
    ['t14', '2026-11-12', 'Bus passes — Maya & Daniel', 'Transport', 64.0, 'expense'],
    ['t15', '2026-11-13', 'Water bill — City Water', 'Utilities', 63.8, 'expense'],
    ['t16', '2026-11-14', 'Movie night — AMC', 'Entertainment', 46.5, 'expense'],
    ['t17', '2026-11-15', 'Daniel Rivera — salary', 'Income', 2750.0, 'income'],
    ['t18', '2026-11-15', 'Gym — FitLife', 'Health', 45.0, 'expense'],
    ['t19', '2026-11-16', 'Whole Foods — weekly shop', 'Groceries', 158.2, 'expense'],
    ['t20', '2026-11-17', 'Car insurance — State Farm', 'Transport', 148.0, 'expense'],
    ['t21', '2026-11-18', 'Pizza Friday', 'Dining Out', 38.75, 'expense'],
    ['t22', '2026-11-19', "Kids' shoes — Target", 'Kids & School', 86.4, 'expense'],
    ['t23', '2026-11-20', 'Haircut — Daniel', 'Personal', 35.0, 'expense'],
    ['t24', '2026-11-21', "Trader Joe's — groceries", 'Groceries', 112.55, 'expense'],
    ['t25', '2026-11-22', 'Chevron — gas', 'Transport', 47.9, 'expense'],
    ['t26', '2026-11-23', 'Phone bill — T-Mobile', 'Utilities', 112.0, 'expense'],
    ['t27', '2026-11-24', 'Doctor visit — copay', 'Health', 25.0, 'expense'],
    ['t28', '2026-11-25', 'Thanksgiving groceries', 'Groceries', 96.3, 'expense'],
    ['t29', '2026-11-26', 'Transfer to emergency fund', 'Savings', 800.0, 'expense'],
    ['t30', '2026-10-01', 'Maya Rivera — salary', 'Income', 3900.0, 'income'],
    ['t31', '2026-10-01', 'Rent — Maple Court Apartments', 'Housing', 1850.0, 'expense'],
    ['t32', '2026-10-03', 'Whole Foods — weekly shop', 'Groceries', 174.2, 'expense'],
    ['t33', '2026-10-07', 'Shell — gas', 'Transport', 49.8, 'expense'],
    ['t34', '2026-10-10', 'Electric bill — City Power', 'Utilities', 128.4, 'expense'],
    ['t35', '2026-10-14', 'Dinner — Thai Garden', 'Dining Out', 54.6, 'expense'],
    ['t36', '2026-10-18', "Trader Joe's — groceries", 'Groceries', 121.35, 'expense'],
    ['t37', '2026-10-21', 'Internet — Fiber 500', 'Utilities', 79.0, 'expense'],
    ['t38', '2026-10-25', "School supplies — Leo & Mia", 'Kids & School', 62.15, 'expense'],
    ['t39', '2026-10-26', 'Costco — bulk groceries', 'Groceries', 198.4, 'expense'],
    ['t40', '2026-10-28', 'Car insurance — State Farm', 'Transport', 148.0, 'expense'],
    ['t41', '2026-10-30', 'Phone bill — T-Mobile', 'Utilities', 112.0, 'expense'],
    ['t42', '2026-10-15', 'Daniel Rivera — salary', 'Income', 2750.0, 'income'],
  ];
  return rows.map(([id, date, desc, category, amount, type]) => ({ id, date, desc, category, amount, type }));
}

function seedState() {
  return {
    version: 1,
    transactions: seedTransactions(),
    budgets: {
      Housing: 1850, Groceries: 820, 'Dining Out': 220, Transport: 360,
      Utilities: 380, Health: 180, Entertainment: 150,
      'Kids & School': 300, Personal: 200, Savings: 800,
    },
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4350 },
      { id: 'g2', name: 'Family vacation — Oregon coast', target: 2400, saved: 1150 },
      { id: 'g3', name: 'New car down payment', target: 5000, saved: 2050 },
      { id: 'g4', name: 'Holiday gifts', target: 600, saved: 420 },
    ],
    bills: [
      { id: 'b1', name: 'Rent — Maple Court Apartments', amount: 1850, dueDay: 1, category: 'Housing', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b2', name: 'Streaming — Netflix + Spotify', amount: 32.98, dueDay: 5, category: 'Entertainment', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b3', name: 'Gym — FitLife', amount: 45, dueDay: 8, category: 'Health', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b4', name: 'Electric — City Power', amount: 132.15, dueDay: 12, category: 'Utilities', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b5', name: 'Internet — Fiber 500', amount: 79, dueDay: 15, category: 'Utilities', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b6', name: 'Water — City Water', amount: 63.8, dueDay: 18, category: 'Utilities', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b7', name: 'Phone — T-Mobile', amount: 112, dueDay: 20, category: 'Utilities', paidMonths: ['2026-10', '2026-11'] },
      { id: 'b8', name: 'Car insurance — State Farm', amount: 148, dueDay: 25, category: 'Transport', paidMonths: ['2026-10'] },
    ],
    // Monthly totals for the months before the transaction history starts.
    history: [
      { month: '2026-06', income: 6650, spent: 4120 },
      { month: '2026-07', income: 6850, spent: 4540 },
      { month: '2026-08', income: 6650, spent: 3980 },
      { month: '2026-09', income: 6850, spent: 4310 },
    ],
  };
}

let memoryState = null;

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // Storage unavailable (private mode, file:// quirks): fall through to memory.
  }
  if (!memoryState) memoryState = seedState();
  return memoryState;
}

export function saveState(state) {
  memoryState = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep the in-memory copy; the site still works for this visit.
  }
}

export function resetState() {
  memoryState = seedState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
  } catch {
    // In-memory copy is enough for this visit.
  }
  return memoryState;
}

// --- Reads ---------------------------------------------------------------

export function transactionsFor(state, month) {
  return state.transactions
    .filter((t) => monthOf(t.date) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// Income, spending (excluding the Savings transfer) and money set aside.
export function monthTotals(state, month) {
  let income = 0;
  let spent = 0;
  let saved = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== month) continue;
    if (t.type === 'income') income += t.amount;
    else if (t.category === 'Savings') saved += t.amount;
    else spent += t.amount;
  }
  return { income, spent, saved, left: income - spent - saved };
}

export function categoryTotals(state, month) {
  const totals = {};
  for (const t of state.transactions) {
    if (monthOf(t.date) !== month || t.type !== 'expense') continue;
    totals[t.category] = (totals[t.category] ?? 0) + t.amount;
  }
  return totals;
}

// Six months ending at `month`: stored history plus the live months.
export function sixMonthSeries(state, month) {
  const keys = [];
  const [year, m] = month.split('-').map(Number);
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(year, m - 1 - i, 1);
    keys.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
  }
  return keys.map((key) => {
    const stored = state.history.find((h) => h.month === key);
    if (stored) return { month: key, income: stored.income, spent: stored.spent };
    const totals = monthTotals(state, key);
    return { month: key, income: totals.income, spent: totals.spent + totals.saved };
  });
}

// --- Writes --------------------------------------------------------------

export function addTransaction(state, fields) {
  const tx = { id: 't' + Date.now().toString(36), ...fields };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function updateTransaction(state, id, fields) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  Object.assign(tx, fields);
  saveState(state);
  return true;
}

export function deleteTransaction(state, id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  state.transactions.splice(index, 1);
  saveState(state);
  return true;
}

export function setBudget(state, category, amount) {
  state.budgets[category] = Math.max(0, Math.round(amount * 100) / 100);
  saveState(state);
}

export function addFunds(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState(state);
  return true;
}

export function addGoal(state, name, target) {
  const goal = { id: 'g' + Date.now().toString(36), name, target, saved: 0 };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

export function toggleBillPaid(state, billId, month) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return false;
  const at = bill.paidMonths.indexOf(month);
  if (at === -1) bill.paidMonths.push(month);
  else bill.paidMonths.splice(at, 1);
  saveState(state);
  return true;
}

export function addBill(state, fields) {
  const bill = { id: 'b' + Date.now().toString(36), paidMonths: [], ...fields };
  state.bills.push(bill);
  saveState(state);
  return bill;
}
