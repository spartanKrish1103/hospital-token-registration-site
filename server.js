const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Use your actual password in place of 'hellomeow' (no < > symbols).
mongoose.connect(
  'mongodb+srv://suryanshchalak_db_user:hellomeow@cluster0.ltvsuzg.mongodb.net/hospitalTokens?retryWrites=true&w=majority',
  {
    useNewUrlParser: true,
    useUnifiedTopology: true
  }
).then(() => console.log('MongoDB connected'))
 .catch(e => console.error('MongoDB connection error:', e));

const tokenSchema = new mongoose.Schema({
  name: String,
  age: Number,
  sex: String,
  mobile: String,
  token: Number,
  date: String
});

const Token = mongoose.model('Token', tokenSchema);

// Register a patient and assign token
app.post('/register', async (req, res) => {
  try {
    const { name, age, sex, mobile } = req.body;
    if (!name || !age || !sex || !mobile) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const today = new Date().toISOString().slice(0, 10);

    const tokensToday = await Token.find({ date: today }).sort({ token: -1 });
    if (tokensToday.length >= 30) {
      return res.status(400).json({ message: 'All 30 tokens for today have been allotted' });
    }
    const nextToken = (tokensToday.length % 30) + 1;

    const newToken = new Token({
      name,
      age,
      sex,
      mobile,
      token: nextToken,
      date: today
    });

    await newToken.save();

    res.json({ message: 'Token allotted successfully', token: nextToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all tokens by date (YYYY-MM-DD)
app.get('/tokens/:date', async (req, res) => {
  try {
    const date = req.params.date;
    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' });
    }
    const tokens = await Token.find({ date });
    res.json(tokens);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
