const fs = require('fs');

const content = `const BASE_URL = 'http://192.168.1.32:5000/api';

export async function signup({ name, email, password }) {
  const res = await fetch(BASE_URL + '/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Signup failed');
  return data;
}

export async function login({ email, password }) {
  const res = await fetch(BASE_URL + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Login failed');
  return data;
}

export async function fetchExpenses(token) {
  const res = await fetch(BASE_URL + '/expenses', {
    headers: { Authorization: 'Bearer ' + token },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch expenses');
  return data;
}

export async function addExpense(token, expense) {
  const res = await fetch(BASE_URL + '/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(expense),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to add expense');
  return data;
}

export async function deleteExpense(token, id) {
  const res = await fetch(BASE_URL + '/expenses/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete expense');
  return data;
}

export async function extractExpenseFromText(token, message) {
  const res = await fetch(BASE_URL + '/ai/extract-expense', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ message }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'AI extraction failed');
  return data;
}
`;

fs.writeFileSync('app/services/apiService.js', content, 'utf8');
console.log('File written successfully!');