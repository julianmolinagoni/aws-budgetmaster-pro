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

    const month = event.queryStringParameters?.month || moment().format('YYYY-MM');
    const tables = getTables();

    // Get budgets for the specified month
    const budgets = await DatabaseService.query(
      tables.budgets,
      'UserMonthIndex',
      'userId = :userId AND #month = :month',
      {
        ':userId': user.userId,
        ':month': month
      },
      {
        '#month': 'month'
      }
    );

    // Get transactions for the month to calculate spent amounts
    const startDate = `${month}-01`;
    const endDate = moment(startDate).endOf('month').format('YYYY-MM-DD');

    const transactions = await DatabaseService.query(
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

    // Calculate spent amounts by category
    const spentByCategory: { [key: string]: number } = {};
    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        const category = transaction.category || 'uncategorized';
        spentByCategory[category] = (spentByCategory[category] || 0) + Math.abs(transaction.amount);
      }
    });

    // Update budget spent amounts and calculate available
    const updatedBudgets = budgets.map(budget => {
      const spent = spentByCategory[budget.category] || 0;
      const available = budget.budgeted - spent;
      
      return {
        ...budget,
        spent,
        available
      };
    });

    // Calculate totals
    const totalBudgeted = updatedBudgets.reduce((sum, budget) => sum + budget.budgeted, 0);
    const totalSpent = updatedBudgets.reduce((sum, budget) => sum + budget.spent, 0);
    const totalAvailable = totalBudgeted - totalSpent;

    // Get income for the month
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    return successResponse({
      month,
      budgets: updatedBudgets,
      summary: {
        totalBudgeted,
        totalSpent,
        totalAvailable,
        income,
        toBeBudgeted: income - totalBudgeted
      }
    });

  } catch (error) {
    console.error('Get budgets error:', error);
    return errorResponse('Internal server error', 500);
  }
};