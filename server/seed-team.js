// Manual fallback: adds any missing team member.
// The server already does this by itself once, on its first start after deploy.
// Run from the project folder:  node server/seed-team.js
import { MongoClient } from 'mongodb';
import { config } from 'dotenv';
import { addMissingTeam } from './team-data.js';

config();
config({ path: '.env.local' });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is missing. Add it to .env first.');
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  const added = await addMissingTeam(client.db('strong-element'));
  console.log(added.length ? `Added: ${added.join(', ')}` : 'Everyone is already there.');
} finally {
  await client.close();
}
