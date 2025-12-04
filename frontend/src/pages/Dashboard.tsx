import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Fab,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton
} from '@mui/material';
import {
  CameraAlt,
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Receipt,
  Add,
  Edit
} from '@mui/icons-material';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { BudgetSummary, TransactionSummary, Account } from '../types';
import { apiService } from '../services/api';
import CameraCapture from '../components/CameraCapture';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [budgetData, setBudgetData] = useState<BudgetSummary | null>(null);
  const [transactions, setTransactions] = useState<TransactionSummary | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [cameraOpen, setCameraOpen] = useState(false);

  const currentMonth = format(new Date(), 'yyyy-MM');

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [budgetResponse, transactionResponse, accountsResponse] = await Promise.all([
        apiService.getBudgets(currentMonth),
        apiService.getTransactions({
          startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
          endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
          limit: 10
        }),
        apiService.getAccounts()
      ]);

      setBudgetData(budgetResponse);
      setTransactions(transactionResponse);
      setAccounts(accountsResponse);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleReceiptUpload = (receiptId: string) => {
    toast.success('Receipt uploaded! Processing with AI...');
    // Refresh transactions after a delay to show new transaction
    setTimeout(() => {
      loadDashboardData();
    }, 5000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getProgressColor = (available: number, budgeted: number) => {
    const percentage = (budgeted - available) / budgeted * 100;
    if (percentage > 100) return 'error';
    if (percentage > 80) return 'warning';
    return 'success';
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {format(new Date(), 'MMMM yyyy')}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Budget Summary Cards */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Income
                  </Typography>
                  <Typography variant="h5" color="success.main">
                    {formatCurrency(budgetData?.summary.income || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Budgeted
                  </Typography>
                  <Typography variant="h5">
                    {formatCurrency(budgetData?.summary.totalBudgeted || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Spent
                  </Typography>
                  <Typography variant="h5" color="error.main">
                    {formatCurrency(budgetData?.summary.totalSpent || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    To Budget
                  </Typography>
                  <Typography 
                    variant="h5" 
                    color={budgetData?.summary.toBeBudgeted || 0 >= 0 ? 'success.main' : 'error.main'}
                  >
                    {formatCurrency(budgetData?.summary.toBeBudgeted || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Budget Categories */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Budget Categories</Typography>
                <Button startIcon={<Add />} size="small">
                  Add Category
                </Button>
              </Box>
              
              {budgetData?.budgets.map((budget) => (
                <Box key={budget.budgetId} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body1">{budget.name}</Typography>
                    <Box display="flex" gap={1} alignItems="center">
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(budget.available)} left
                      </Typography>
                      <IconButton size="small">
                        <Edit fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  
                  <LinearProgress
                    variant="determinate"
                    value={Math.min((budget.spent / budget.budgeted) * 100, 100)}
                    color={getProgressColor(budget.available, budget.budgeted)}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                  
                  <Box display="flex" justifyContent="space-between" mt={1}>
                    <Typography variant="caption" color="text.secondary">
                      {formatCurrency(budget.spent)} of {formatCurrency(budget.budgeted)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {((budget.spent / budget.budgeted) * 100).toFixed(0)}%
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Transactions & Accounts */}
        <Grid item xs={12} md={4}>
          {/* Accounts */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Accounts
              </Typography>
              {accounts.map((account) => (
                <Box key={account.accountId} display="flex" justifyContent="space-between" alignItems="center" py={1}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <AccountBalance fontSize="small" color="primary" />
                    <Typography variant="body2">{account.name}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    {formatCurrency(account.balance)}
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Transactions
              </Typography>
              <List dense>
                {transactions?.transactions.slice(0, 5).map((transaction) => (
                  <ListItem key={transaction.transactionId} divider>
                    <ListItemText
                      primary={transaction.description}
                      secondary={
                        <Box display="flex" gap={1} alignItems="center">
                          <Chip 
                            label={transaction.category} 
                            size="small" 
                            variant="outlined"
                          />
                          <Typography variant="caption">
                            {format(new Date(transaction.date), 'MMM dd')}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Box display="flex" alignItems="center" gap={1}>
                        {transaction.receiptId && <Receipt fontSize="small" color="primary" />}
                        <Typography 
                          variant="body2" 
                          color={transaction.amount > 0 ? 'success.main' : 'error.main'}
                          fontWeight="bold"
                        >
                          {transaction.amount > 0 ? '+' : ''}{formatCurrency(transaction.amount)}
                        </Typography>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Floating Action Button for Camera */}
      <Fab
        color="primary"
        aria-label="scan receipt"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
        }}
        onClick={() => setCameraOpen(true)}
      >
        <CameraAlt />
      </Fab>

      {/* Camera Capture Dialog */}
      <CameraCapture
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onUploadComplete={handleReceiptUpload}
      />
    </Box>
  );
};

export default Dashboard;