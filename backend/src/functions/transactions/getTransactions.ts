import { LambdaEvent, LambdaResponse } from '../../types';
import { DatabaseService, getTables } from '../../shared/database';
import { AuthService } from '../../shared/auth';
import { successResponse, errorResponse, unauthorizedResponse } from '../../shared/response';
import moment from 'moment';

export const handler = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    const user = AuthService.getUserFromEvent(event);
    if (!user) {
      return unauthorizedResponse();
    }

    const params = event.queryStringParameters || {};
    const {
      startDate = moment().startOf('month').format('YYYY-MM-DD'),
      endDate = moment().endOf('month').format('YYYY-MM-DD'),
      category,
      accountId,
      limit = '50'
    } = params;

    const tables = getTables();

    // Build query based on filters
    let transactions;
    
    if (accountId) {
      // Query by account and date range
      transactions = await DatabaseService.query(
        tables.transactions,
        'AccountDateIndex',
        'accountId = :accountId AND #date BETWEEN :startDate AND :endDate',
        {
          ':accountId': accountId,
          ':startDate': startDate,
          ':endDate': endDate
        },
        {
          '#date': 'date'
        }
      );
      
      // Filter by userId (since account index doesn't include userId)
      transactions = transactions.filter(t => t.userId === user.userId);
    } else {
      // Query by user and date range
      transactions = await DatabaseService.query(
        tables.transactions,
        'UserDateIndex',
        'userId = :userId AND #date BETWEEN :startDate AND :endDate',
        {
          ':userId': user.userId,
          ':startDate': startDate,
          ':endDate': endDate
        },
        {
          '#date': 'date'
        }
      );
    }

    // Apply category filter if specified
    if (category) {
      transactions = transactions.filter(t => t.category === category);
    }

    // Sort by date descending
    transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Apply limit
    const limitNum = parseInt(limit);
    if (limitNum > 0) {
      transactions = transactions.slice(0, limitNum);
    }

    // Calculate summary statistics
    const summary = {
      totalTransactions: transactions.length,
      totalIncome: transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
      totalExpenses: Math.abs(transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)),
      netAmount: transactions.reduce((sum, t) => sum + t.amount, 0)
    };

    return successResponse({
      transactions,
      summary,
      filters: {
        startDate,
        endDate,
        category,
        accountId,
        limit: limitNum
      }
    });

  } catch (error) {
    console.error('Get transactions error:', error);
    return errorResponse('Internal server error', 500);
  }
};