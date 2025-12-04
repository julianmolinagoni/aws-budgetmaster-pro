# API Documentation

Base URL: `https://api.budgetmaster.com` (or your deployed API Gateway URL)

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "userId": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST /auth/login
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

### Receipts

#### POST /receipts/upload
Get presigned URL for receipt upload.

**Request Body:**
```json
{
  "filename": "receipt.jpg",
  "contentType": "image/jpeg"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "receiptId": "uuid",
    "uploadUrl": "https://s3.amazonaws.com/presigned-url",
    "receipt": {
      "receiptId": "uuid",
      "processingStatus": "pending"
    }
  }
}
```

#### GET /receipts
List user's receipts.

**Query Parameters:**
- `limit` (optional): Number of receipts to return (default: 50)
- `status` (optional): Filter by processing status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "receiptId": "uuid",
      "originalFilename": "receipt.jpg",
      "processingStatus": "completed",
      "ocrData": {
        "merchant": "Walmart",
        "amount": 45.67,
        "date": "2024-01-15",
        "confidence": 0.95
      }
    }
  ]
}
```

### Budgets

#### GET /budgets
Get budget data for specified month.

**Query Parameters:**
- `month` (optional): YYYY-MM format (default: current month)

**Response:**
```json
{
  "success": true,
  "data": {
    "month": "2024-01",
    "budgets": [
      {
        "budgetId": "uuid",
        "name": "Groceries",
        "category": "groceries",
        "budgeted": 400.00,
        "spent": 250.00,
        "available": 150.00
      }
    ],
    "summary": {
      "totalBudgeted": 2000.00,
      "totalSpent": 1200.00,
      "totalAvailable": 800.00,
      "income": 3000.00,
      "toBeBudgeted": 1000.00
    }
  }
}
```

#### POST /budgets
Create new budget category.

**Request Body:**
```json
{
  "name": "Groceries",
  "category": "groceries",
  "budgeted": 400.00,
  "month": "2024-01"
}
```

### Transactions

#### GET /transactions
List transactions with filtering.

**Query Parameters:**
- `startDate` (optional): YYYY-MM-DD format
- `endDate` (optional): YYYY-MM-DD format
- `category` (optional): Filter by category
- `accountId` (optional): Filter by account
- `limit` (optional): Number of transactions (default: 50)

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "transactionId": "uuid",
        "amount": -45.67,
        "description": "Walmart - Groceries",
        "category": "groceries",
        "date": "2024-01-15",
        "type": "expense",
        "receiptId": "uuid"
      }
    ],
    "summary": {
      "totalTransactions": 25,
      "totalIncome": 3000.00,
      "totalExpenses": 1200.00,
      "netAmount": 1800.00
    }
  }
}
```

#### POST /transactions
Create new transaction.

**Request Body:**
```json
{
  "accountId": "uuid",
  "amount": -45.67,
  "description": "Walmart - Groceries",
  "category": "groceries",
  "date": "2024-01-15",
  "type": "expense"
}
```

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message description"
}
```

### Common HTTP Status Codes

- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## Rate Limiting

- **100 requests per minute** per user
- **1000 requests per hour** per user
- Rate limit headers included in responses:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`