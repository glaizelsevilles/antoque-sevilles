import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import routes from './routes';

const app = express();
const PORT = process.env.PORT || 3000;

interface AppError extends Error {
  code?: string;
  status?: number;
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/api', routes);


app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'API route not found.' });
});


app.use((err: AppError, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  if (err.status === 413) {
    res.status(413).json({ message: 'Uploaded image is too large.' });
    return;
  }
  if (err.status === 400) {
    res.status(400).json({ message: 'Invalid JSON request body.' });
    return;
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    res.status(400).json({ message: 'Selected vehicle or item does not exist.' });
    return;
  }
  if (err.code === 'ER_DATA_TOO_LONG') {
    res.status(400).json({ message: 'One of the values is too long.' });
    return;
  }
  if (err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD') {
    res.status(400).json({ message: 'One of the values has an invalid format.' });
    return;
  }

  res.status(500).json({ message: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});