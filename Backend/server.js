import express from 'express';
import cors from 'cors';

const app = express();

const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health Check API (GET)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'FinTrack AI backend is running'
  });
});

app.post('/api/transactions', (req, res) => {
  const transaction = req.body;

  // Check required fields
  if (!transaction.title || !transaction.amount || !transaction.type) {
    return res.status(400).json({
      message: 'Title, amount and type are required'
    });
  }

  // Check amount
  if (transaction.amount <= 0) {
    return res.status(400).json({
      message: 'Amount must be greater than 0'
    });
  }

  // Check transaction type
  if (transaction.type !== 'income' && transaction.type !== 'expense') {
    return res.status(400).json({
      message: 'Type must be income or expense'
    });
  }

  console.log('Received transaction:', transaction);

  res.status(201).json({
    message: 'Transaction received successfully',
    data: transaction
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});