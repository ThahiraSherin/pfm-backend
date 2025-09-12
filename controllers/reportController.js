const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const Income = require('../models/Income');

// 📌 Expenses by Category
const getExpensesByCategory = async (req, res) => {
  try {
    const expenseByCategory = await Expense.aggregate([
      { $match: { User: req.user._id } },  // capital U here
      {
        $group: {
          _id: '$category',
          items: {
            $push: {
              _id: '$_id',
              title: '$title',
              amount: '$amount',
              date: '$date',
            }
          },
          totalAmount: { $sum: '$amount' },
        }
      },
      {
        $project: {
          category: '$_id',
          items: 1,
          totalAmount: 1,
          _id: 0
        }
      },
      { $sort: { category: 1 } }
    ]);

    res.status(200).json({ success: true, data: expenseByCategory });
  } catch (error) {
    console.error('Error fetching expenses by category:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 📌 Budget Reports
const budgetReport = async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user._id }); // Budget uses lowercase user
    const expenses = await Expense.aggregate([
      { $match: { User: req.user._id } },  // Expense uses capital U
      { $group: { _id: '$category', spent: { $sum: '$amount' } } }
    ]);

    const expenseMap = {};
    expenses.forEach((e) => (expenseMap[e._id] = e.spent));

    const report = budgets.map((b) => {
      const spent = expenseMap[b.category] || 0;
      return {
        category: b.category,
        budgeted: b.limit, // use limit from schema
        spent,
        variance: b.limit - spent,
        status: spent > b.limit ? 'Over Budget' : 'Within Budget'
      };
    });

    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error generating budget report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 📌 Income vs Expense Summary
const incomeVsExpense = async (req, res) => {
  try {
    const incomes = await Income.aggregate([
      { $match: { user: req.user._id } },   // lowercase u
      { $group: { _id: null, totalIncome: { $sum: '$amount' } } }
    ]);

    const expenses = await Expense.aggregate([
      { $match: { User: req.user._id } },   // capital U
      { $group: { _id: null, totalExpense: { $sum: '$amount' } } }
    ]);

    const totalIncome = incomes[0]?.totalIncome || 0;
    const totalExpense = expenses[0]?.totalExpense || 0;

    res.json({
      success: true,
      totalIncome,
      totalExpense,
      savings: totalIncome - totalExpense
    });
  } catch (error) {
    console.error('Error generating income vs expense report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 📌 Monthly Income vs Expense
const monthlyReport = async (req, res) => {
  try {
    const expenses = await Expense.aggregate([
      { $match: { User: req.user._id } },   // capital U
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          totalExpense: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const incomes = await Income.aggregate([
      { $match: { user: req.user._id } },   // lowercase u
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          totalIncome: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const allMonths = new Set([
      ...incomes.map((i) => i._id),
      ...expenses.map((e) => e._id)
    ]);

    const report = Array.from(allMonths).sort().map((month) => {
      const income = incomes.find((i) => i._id === month)?.totalIncome || 0;
      const expense = expenses.find((e) => e._id === month)?.totalExpense || 0;
      return {
        month,
        income,
        expense,
        savings: income - expense
      };
    });

    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error generating monthly report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 📌 Generate PDF Report
const generatePDFReport = async (req, res) => {
  try {
    // Get all report data
    const expenses = await Expense.find({ User: req.user._id })
      .sort({ date: -1 })
      .populate('category');
    
    const budgetData = await Budget.find({ user: req.user._id });
    
    // Generate HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .header { text-align: center; color: #333; margin-bottom: 30px; }
            .section { margin-bottom: 30px; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .table th, .table td { 
              border: 1px solid #ddd; 
              padding: 8px; 
              text-align: left; 
            }
            .table th { background-color: #f5f5f5; }
            .summary-box {
              background: #f9f9f9;
              padding: 15px;
              border-radius: 5px;
              margin-bottom: 20px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Financial Report</h1>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="section">
            <h2>Expense Summary</h2>
            <div class="summary-box">
              <p>Total Expenses: ${expenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2)} ${req.user.currency}</p>
              <p>Number of Transactions: ${expenses.length}</p>
            </div>
            
            <table class="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${expenses.map(exp => `
                  <tr>
                    <td>${new Date(exp.date).toLocaleDateString()}</td>
                    <td>${exp.category}</td>
                    <td>${exp.title}</td>
                    <td>${exp.amount.toFixed(2)} ${req.user.currency}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="section">
            <h2>Budget Overview</h2>
            <table class="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Budget Limit</th>
                  <th>Spent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${budgetData.map(budget => {
                  const spent = expenses
                    .filter(exp => exp.category === budget.category)
                    .reduce((sum, exp) => sum + exp.amount, 0);
                  return `
                    <tr>
                      <td>${budget.category}</td>
                      <td>${budget.limit.toFixed(2)} ${req.user.currency}</td>
                      <td>${spent.toFixed(2)} ${req.user.currency}</td>
                      <td>${spent > budget.limit ? '⚠️ Over Budget' : '✅ Within Budget'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </body>
      </html>
    `;

    // Send the HTML content to the frontend
    res.status(200).json({
      success: true,
      data: {
        htmlContent,
        fileName: `financial-report-${new Date().toISOString().split('T')[0]}.pdf`
      }
    });
  } catch (error) {
    console.error('Error generating PDF report:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error generating PDF report',
      error: error.message 
    });
  }
};

module.exports = {
  getExpensesByCategory,
  budgetReport,
  incomeVsExpense,
  monthlyReport,
  generatePDFReport
};
