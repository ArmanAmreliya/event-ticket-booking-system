import { createDatabase } from '../backend/src/config/database';
import { seedInitialEvents } from '../backend/src/config/seed';
import { createApp } from '../backend/src/app';

const db = createDatabase();
seedInitialEvents(db);
const app = createApp(db);

export default app;
