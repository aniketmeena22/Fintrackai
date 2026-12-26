import authRoutes from './Routes/authRoutes.js';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Transaction from './models/Transaction.js';
import dns from 'dns';

// DNS configuration
dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
]);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

// Health Check API (GET)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'FinTrack AI backend is running'
  });
});

// Get All Transactions (GET)
app.get('/api/transactions', async (req, res) => {
  try {
    const transactions = await Transaction.find();

    res.status(200).json({
      message: 'Transactions fetched successfully',
      data: transactions
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch transactions',
      error: error.message
    });
  }
});

// Get Transaction by ID (GET)
app.get('/api/transactions/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      message: 'Transaction fetched successfully',
      data: transaction
    });

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid transaction ID'
      });
    }

    res.status(500).json({
      message: 'Failed to fetch transaction',
      error: error.message
    });
  }
});

 // Update Transaction (PUT)
app.put('/api/transactions/:id', async (req, res) => {
  try {
    const updatedTransaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedTransaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      message: 'Transaction updated successfully',
      data: updatedTransaction
    });

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid transaction ID'
      });
    }

    res.status(500).json({
      message: 'Failed to update transaction',
      error: error.message
    });
  }
});


// Create Transaction (POST)
app.post('/api/transactions', async (req, res) => {
  const transaction = req.body;

  // Check required fields
  if (!transaction.title || !transaction.amount || !transaction.type || !transaction.category) {
    return res.status(400).json({
      message: 'Title, amount, type and category are required'
    });
  }

  // Check amount
  if (transaction.amount <= 0) {
    return res.status(400).json({
      message: 'Amount must be greater than 0'
    });
  }

  // Check transaction type
  if (
    transaction.type !== 'income' &&
    transaction.type !== 'expense'
  ) {
    return res.status(400).json({
      message: 'Type must be income or expense'
    });
  }

  // Save transaction in MongoDB
  try {
    const savedTransaction = await Transaction.create(transaction);

    res.status(201).json({
      message: 'Transaction saved successfully',
      data: savedTransaction
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to save transaction',
      error: error.message
    });
  }
});

// Delete Transaction (DELETE)
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const deletedTransaction = await Transaction.findByIdAndDelete(
      req.params.id
    );

    if (!deletedTransaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      message: 'Transaction deleted successfully',
      data: deletedTransaction
    });

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid transaction ID'
      });
    }

    res.status(500).json({
      message: 'Failed to delete transaction',
      error: error.message
    });
  }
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
