import dotenv from 'dotenv';
import { createDatabase } from './config/database';
import { seedInitialEvents } from './config/seed';
import { createApp } from './app';

dotenv.config();

const PORT = process.env.PORT || 5000;
const db = createDatabase();
seedInitialEvents(db);
const app = createApp(db);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
