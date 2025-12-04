export interface User {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Account {
  accountId: string;
  userId: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'cash';
  balance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  transactionId: string;
  userId: string;
  accountId: string;
  amount: number;
  description: string;
  category: string;
  subcategory?: string;
  date: string;
  type: 'income' | 'expense' | 'transfer';
  receiptId?: string;
  isReconciled: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  budgetId: string;
  userId: string;
  name: string;
  category: string;
  budgeted: number;
  spent: number;
  available: number;
  month: string;
  isActive: boolean;
  goal?: {
    type: 'savings' | 'debt';
    targetAmount: number;
    targetDate: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Receipt {
  receiptId: string;
  userId: string;
  s3Key: string;
  originalFilename: string;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  ocrData?: {
    merchant: string;
    amount: number;
    date: string;
    items: ReceiptItem[];
    confidence: number;
    category?: string;
  };
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReceiptItem {
  description: string;
  amount: number;
  quantity?: number;
  category?: string;
}

export interface BudgetSummary {
  month: string;
  budgets: Budget[];
  summary: {
    totalBudgeted: number;
    totalSpent: number;
    totalAvailable: number;
    income: number;
    toBeBudgeted: number;
  };
}

export interface TransactionSummary {
  transactions: Transaction[];
  summary: {
    totalTransactions: number;
    totalIncome: number;
    totalExpenses: number;
    netAmount: number;
  };
  filters: {
    startDate: string;
    endDate: string;
    category?: string;
    accountId?: string;
    limit: number;
  };
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AppState {
  auth: AuthState;
  accounts: Account[];
  currentBudget: BudgetSummary | null;
  recentTransactions: Transaction[];
  receipts: Receipt[];
  isOnline: boolean;
}

export interface CameraCapture {
  file: File;
  preview: string;
}

export interface UploadProgress {
  receiptId: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
}