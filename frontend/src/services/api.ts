import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { APIResponse, User, Account, Transaction, Budget, Receipt, BudgetSummary, TransactionSummary } from '../types';

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'https://api.budgetmaster.com';
    
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<{ user: User; token: string }> {
    const response: AxiosResponse<APIResponse<{ user: User; token: string }>> = 
      await this.api.post('/auth/register', userData);
    return response.data.data!;
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<{ user: User; token: string }> {
    const response: AxiosResponse<APIResponse<{ user: User; token: string }>> = 
      await this.api.post('/auth/login', credentials);
    return response.data.data!;
  }

  // Accounts
  async getAccounts(): Promise<Account[]> {
    const response: AxiosResponse<APIResponse<Account[]>> = 
      await this.api.get('/accounts');
    return response.data.data!;
  }

  async createAccount(accountData: {
    name: string;
    type: 'checking' | 'savings' | 'credit' | 'cash';
    balance: number;
  }): Promise<Account> {
    const response: AxiosResponse<APIResponse<Account>> = 
      await this.api.post('/accounts', accountData);
    return response.data.data!;
  }

  // Transactions
  async getTransactions(params?: {
    startDate?: string;
    endDate?: string;
    category?: string;
    accountId?: string;
    limit?: number;
  }): Promise<TransactionSummary> {
    const response: AxiosResponse<APIResponse<TransactionSummary>> = 
      await this.api.get('/transactions', { params });
    return response.data.data!;
  }

  async createTransaction(transactionData: {
    accountId: string;
    amount: number;
    description: string;
    category: string;
    date: string;
    type: 'income' | 'expense' | 'transfer';
  }): Promise<Transaction> {
    const response: AxiosResponse<APIResponse<Transaction>> = 
      await this.api.post('/transactions', transactionData);
    return response.data.data!;
  }

  async updateTransaction(transactionId: string, updates: Partial<Transaction>): Promise<Transaction> {
    const response: AxiosResponse<APIResponse<Transaction>> = 
      await this.api.put(`/transactions/${transactionId}`, updates);
    return response.data.data!;
  }

  // Budgets
  async getBudgets(month?: string): Promise<BudgetSummary> {
    const response: AxiosResponse<APIResponse<BudgetSummary>> = 
      await this.api.get('/budgets', { params: { month } });
    return response.data.data!;
  }

  async createBudget(budgetData: {
    name: string;
    category: string;
    budgeted: number;
    month: string;
  }): Promise<Budget> {
    const response: AxiosResponse<APIResponse<Budget>> = 
      await this.api.post('/budgets', budgetData);
    return response.data.data!;
  }

  async updateBudget(budgetId: string, updates: Partial<Budget>): Promise<Budget> {
    const response: AxiosResponse<APIResponse<Budget>> = 
      await this.api.put(`/budgets/${budgetId}`, updates);
    return response.data.data!;
  }

  // Receipts
  async uploadReceipt(file: File): Promise<{ receiptId: string; uploadUrl: string; receipt: Receipt }> {
    // First, get the upload URL
    const uploadResponse: AxiosResponse<APIResponse<{ receiptId: string; uploadUrl: string; receipt: Receipt }>> = 
      await this.api.post('/receipts/upload', {
        filename: file.name,
        contentType: file.type
      });

    const { uploadUrl, receiptId, receipt } = uploadResponse.data.data!;

    // Upload file directly to S3
    await axios.put(uploadUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
    });

    return { receiptId, uploadUrl, receipt };
  }

  async getReceipts(): Promise<Receipt[]> {
    const response: AxiosResponse<APIResponse<Receipt[]>> = 
      await this.api.get('/receipts');
    return response.data.data!;
  }

  async getReceipt(receiptId: string): Promise<Receipt> {
    const response: AxiosResponse<APIResponse<Receipt>> = 
      await this.api.get(`/receipts/${receiptId}`);
    return response.data.data!;
  }

  // Analytics
  async getInsights(): Promise<any> {
    const response: AxiosResponse<APIResponse<any>> = 
      await this.api.get('/analytics/insights');
    return response.data.data!;
  }

  // Utility methods
  setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  removeAuthToken(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }
}

export const apiService = new ApiService();
export default apiService;