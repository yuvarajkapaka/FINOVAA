// Starts the FINOVA API server.
import { app } from './app.js';
import { getDb } from './db.js';
import { PORT } from './config.js';

getDb(); // create the database (and starting data) if needed

app.listen(PORT, () => {
  console.log(`FINOVA API running at http://localhost:${PORT}/api/health`);
});
