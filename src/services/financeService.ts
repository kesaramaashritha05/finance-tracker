import { authService } from './authService';

const API_URL = 'http://localhost:5001/api/data';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'x-auth-token': authService.getToken() || ''
});

export const financeService = {
  // Categories
  async getCategories() {
    const response = await fetch(`${API_URL}/categories`, { headers: getHeaders() });
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  },

  async addCategory(name: string, color?: string) {
    const response = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, color })
    });
    if (!response.ok) throw new Error('Failed to add category');
    return response.json();
  },

  // Transactions
  async getTransactions() {
    const response = await fetch(`${API_URL}/transactions`, { headers: getHeaders() });
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return response.json();
  },

  async addTransaction(tx: any) {
    const response = await fetch(`${API_URL}/transactions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(tx)
    });
    if (!response.ok) throw new Error('Failed to add transaction');
    return response.json();
  },

  async deleteTransaction(id: string) {
    const response = await fetch(`${API_URL}/transactions/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to delete transaction');
    return response.json();
  },

  // Budgets
  async getBudgets() {
    const response = await fetch(`${API_URL}/budgets`, { headers: getHeaders() });
    if (!response.ok) throw new Error('Failed to fetch budgets');
    return response.json();
  },

  async setBudget(monthKey: string, category: string, amount: number) {
    const response = await fetch(`${API_URL}/budgets`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ monthKey, category, amount })
    });
    if (!response.ok) throw new Error('Failed to set budget');
    return response.json();
  },

  // Goals
  async getGoals() {
    const response = await fetch(`${API_URL}/goals`, { headers: getHeaders() });
    if (!response.ok) throw new Error('Failed to fetch goals');
    return response.json();
  },

  async addGoal(goal: any) {
    const response = await fetch(`${API_URL}/goals`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(goal)
    });
    if (!response.ok) throw new Error('Failed to add goal');
    return response.json();
  },

  async addGoalFunds(id: string, amount: number) {
    const response = await fetch(`${API_URL}/goals/${id}/funds`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ amount })
    });
    if (!response.ok) throw new Error('Failed to add funds');
    return response.json();
  },

  async deleteGoal(id: string) {
    const response = await fetch(`${API_URL}/goals/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to delete goal');
    return response.json();
  }
};
