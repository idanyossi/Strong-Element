// The Strong Element team, as listed in the content brief.
// Listed in display order (the site shows newest first, so they are inserted in reverse).
export const team = [
  {
    name: 'Chen Engelstein',
    title: 'נדל"ן מסחרי ושיווק פרויקטים',
    bio: 'מתמחה בנדל"ן מסחרי ושיווק פרויקטים, לרבות דירות חדשות ויד שנייה.',
    specializations: ['נדל"ן מסחרי', 'שיווק פרויקטים'],
  },
  {
    name: 'Tal Goral',
    title: 'נדל"ן מסחרי ושיווק פרויקטים',
    bio: 'מתמחה בנדל"ן מסחרי ושיווק פרויקטים, עם התמחות באזור גבעתיים ורמת גן.',
    specializations: ['נדל"ן מסחרי', 'שיווק פרויקטים', 'גבעתיים ורמת גן'],
  },
  {
    name: 'Eliav Nitzani',
    title: 'נדל"ן למגורים ושיווק פרויקטים',
    bio: 'מתמחה בנדל"ן למגורים, השכרות, דירות חדשות ויד שנייה ושיווק פרויקטים.',
    specializations: ['מגורים', 'השכרות', 'שיווק פרויקטים'],
  },
  {
    name: 'Hadar Elhadad',
    title: 'השכרות',
    bio: 'מתמחה בהשכרות למגוון קהלים, לרבות שותפים ומשפחות.',
    specializations: ['השכרות', 'משפחות ושותפים'],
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
    name: 'Guy Baruch',
    title: 'מנהל המשרד',
    // The brief asks to confirm how legal services are presented before showing
    // them as a company service, so this bio sticks to his background.
    bio: 'עורך דין בהכשרתו. עוסק בשיווק פרויקטים, מכירת דירות חדשות ויד שנייה ועסקאות מכר מורכבות.',
    specializations: ['שיווק פרויקטים', 'עסקאות מורכבות'],
  },
];

/**
 * Adds every team member whose name isn't in the agents collection yet.
 * @returns {Promise<string[]>} names that were added
 */
export async function addMissingTeam(db) {
  const agents = db.collection('agents');
  const added = [];
  const base = Date.now();
  for (const [i, member] of [...team].reverse().entries()) {
    if (await agents.findOne({ name: member.name })) continue;
    await agents.insertOne({
      ...member,
      id: `${base}${i}`,
      created_date: new Date(base + i).toISOString(),
    });
    added.push(member.name);
  }
  return added;
}

/**
 * Runs addMissingTeam once per database: a marker in the `meta` collection
 * stops it from running again, so someone deleted later from the admin panel
 * is not brought back on the next restart.
 */
export async function seedTeamOnce(db) {
  const meta = db.collection('meta');
  if (await meta.findOne({ key: 'team_seeded' })) return [];
  const added = await addMissingTeam(db);
  await meta.insertOne({ key: 'team_seeded', date: new Date().toISOString(), added });
  return added;
}

/**
 * One-time removals from the team, each run once per database (marker in `meta`).
 * Ziv Molcho is off the team page until his details are updated.
 */
const removals = [{ key: 'remove_ziv_molcho_2026_12', name: 'Ziv Molcho' }];

export async function applyTeamRemovalsOnce(db) {
  const meta = db.collection('meta');
  const removed = [];
  for (const { key, name } of removals) {
    if (await meta.findOne({ key })) continue;
    await db.collection('agents').deleteOne({ name });
    await meta.insertOne({ key, date: new Date().toISOString() });
    removed.push(name);
  }
  return removed;
}
