import express from 'express';
import cors from 'cors';
import positionRouter from './routes/position.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
  });
});

app.use('/api/position', positionRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});