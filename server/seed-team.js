// One-time script: adds the Strong Element team to the database.
// Run from the project folder:  node server/seed-team.js
// Safe to run more than once: anyone whose name already exists is skipped.
// Photos are not included; add them afterwards from the admin panel (edit button).
import { MongoClient } from 'mongodb';
import { config } from 'dotenv';

config();
config({ path: '.env.local' });

const team = [
  {
    name: 'Chen Engelstein',
    title: 'נדל"ן מסחרי, שיווק פרויקטים וקפריסין',
    bio: 'מתמחה בנדל"ן מסחרי, שיווק פרויקטים ופעילות נדל"ן בקפריסין, לרבות דירות חדשות ויד שנייה.',
    specializations: ['נדל"ן מסחרי', 'שיווק פרויקטים', 'קפריסין'],
  },
  {
    name: 'Tal Goral',
    title: 'נדל"ן מסחרי, שיווק פרויקטים וקפריסין',
    bio: 'מתמחה בנדל"ן מסחרי, שיווק פרויקטים ופעילות בקפריסין, עם התמחות באזור גבעתיים ורמת גן.',
    specializations: ['נדל"ן מסחרי', 'גבעתיים ורמת גן', 'קפריסין'],
  },
  {
    name: 'Eliav Nitzani',
    title: 'נדל"ן למגורים ושיווק פרויקטים',
    bio: 'מתמחה בנדל"ן למגורים, השכרות, דירות חדשות ויד שנייה ושיווק פרויקטים.',
    specializations: ['מגורים', 'השכרות', 'שיווק פרויקטים'],
  },
  {
    name: 'Hadar Elhadad',
    title: 'השכרות וקפריסין',
    bio: 'מתמחה בהשכרות למגוון קהלים, לרבות שותפים ומשפחות, וכן במכירת דירות בקפריסין.',
    specializations: ['השכרות', 'קפריסין'],
  },
  {
    name: 'Shaked Baruch',
    title: 'השכרות ודירות יד שנייה',
    bio: 'מתמחה בהשכרות ברחבי תל אביב והסביבה, השכרות בפרויקטים חדשים ומכירת דירות יד שנייה.',
    specializations: ['השכרות', 'תל אביב', 'יד שנייה'],
  },
  {
    name: 'Ron Dahan',
    title: 'השכרות בפרויקטים חדשים ויד שנייה',
    bio: 'מתמחה בהשכרות בפרויקטים חדשים ובדירות יד שנייה, לרבות התאמת נכסים למשפחות ולשותפים.',
    specializations: ['השכרות', 'פרויקטים חדשים'],
  },
  {
    name: 'Ziv Molcho',
    title: 'מנהל תפעול המשרד',
    bio: 'עוסק בנדל"ן למגורים, נכסי יוקרה, נדל"ן מסחרי למכירה ולהשכרה ושיווק פרויקטים חדשים בתל אביב והסביבה.',
    specializations: ['מגורים ויוקרה', 'נדל"ן מסחרי', 'שיווק פרויקטים'],
  },
  {
    name: 'Guy Baruch',
    title: 'מנהל המשרד',
    // The content brief asks to confirm how legal services are presented before
    // publishing them as a company service, so this bio sticks to his background.
    bio: 'עורך דין בהכשרתו. עוסק בשיווק פרויקטים, מכירת דירות חדשות ויד שנייה ועסקאות מכר מורכבות.',
    specializations: ['שיווק פרויקטים', 'עסקאות מורכבות'],
  },
];

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is missing. Add it to .env first.');
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  const agents = client.db('strong-element').collection('agents');
  // Oldest first in the list = shown in this order (the site sorts newest first).
  let added = 0;
  for (const [i, member] of [...team].reverse().entries()) {
    if (await agents.findOne({ name: member.name })) {
      console.log(`skip  ${member.name} (already exists)`);
      continue;
    }
    await agents.insertOne({
      ...member,
      id: `${Date.now()}${i}`,
      created_date: new Date(Date.now() + i).toISOString(),
    });
    added += 1;
    console.log(`added ${member.name}`);
  }
  console.log(`Done. ${added} added.`);
} finally {
  await client.close();
}
