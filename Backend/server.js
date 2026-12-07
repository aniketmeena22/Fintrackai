
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
]);

dotenv.config();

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

// Get Transaction by ID (GET)
app.get('/api/transactions/:id', (req, res) => {
  const transactionId = req.params.id;

  res.status(200).json({
    message: 'Transaction ID received',
    id: transactionId
  });
});

// Create Transaction (POST)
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

// Connect MongoDB and Start Server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
  });
