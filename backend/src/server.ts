import dotenv from 'dotenv';
import { createDatabase } from './config/database';
import { createApp } from './app';

dotenv.config();

const PORT = process.env.PORT || 5000;
const db = createDatabase();
const app = createApp(db);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
