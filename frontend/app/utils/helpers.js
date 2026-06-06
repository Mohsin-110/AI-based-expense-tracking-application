// app/utils/helpers.js

export function formatTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateShort(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatCurrency(amount) {
  return `Rs.${Number(amount).toLocaleString('en-IN')}`;
}

export function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export const CATEGORY_EMOJI = {
  food: '🍔', groceries: '🛒', rent: '🏠', travel: '✈️',
  transport: '🚗', entertainment: '🎬', health: '💊',
  shopping: '🛍️', utilities: '💡', education: '📚', other: '📌',
};

export const CATEGORY_COLORS = {
  food: '#ff6b6b',
  groceries: '#ffd93d',
  rent: '#6c63ff',
  travel: '#4ecdc4',
  transport: '#45b7d1',
  entertainment: '#f9ca24',
  health: '#00d4aa',
  shopping: '#fd79a8',
  utilities: '#a29bfe',
  education: '#74b9ff',
  other: '#8888aa',
};

export function categoryEmoji(category = 'other') {
  return CATEGORY_EMOJI[category?.toLowerCase()] || '📌';
}

export function categoryColor(category = 'other') {
  return CATEGORY_COLORS[category?.toLowerCase()] || '#8888aa';
}

// Group expenses by category
export function groupByCategory(expenses) {
  const groups = {};
  expenses.forEach((e) => {
    const cat = e.category?.toLowerCase() || 'other';
    if (!groups[cat]) groups[cat] = 0;
    groups[cat] += Number(e.amount);
  });
  return groups;
}

// Get total amount
export function totalAmount(expenses) {
  return expenses.reduce((sum, e) => sum + Number(e.amount), 0);
}
