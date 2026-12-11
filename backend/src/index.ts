import { createDatabase } from './config/database';
import { seedInitialEvents } from './config/seed';
import { createApp } from './app';

const db = createDatabase();
seedInitialEvents(db);
const app = createApp(db);

export default app;
