export interface User {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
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
  month: string; // YYYY-MM format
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

export interface MLPrediction {
  category: string;
  subcategory?: string;
  confidence: number;
  reasoning: string;
}

export interface BudgetInsight {
  type: 'overspending' | 'savings_opportunity' | 'trend_alert' | 'goal_progress';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  actionable: boolean;
  data: any;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthToken {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export interface LambdaEvent {
  httpMethod: string;
  path: string;
  pathParameters?: { [key: string]: string };
  queryStringParameters?: { [key: string]: string };
  headers: { [key: string]: string };
  body?: string;
  requestContext: {
    authorizer?: {
      userId: string;
      email: string;
    };
  };
}

export interface LambdaResponse {
  statusCode: number;
  headers: {
    'Content-Type': string;
    'Access-Control-Allow-Origin': string;
    'Access-Control-Allow-Headers': string;
    'Access-Control-Allow-Methods': string;
  };
  body: string;
}