/* Second version of the voting data. The first version's tables (ideas, votes, poll_rounds, poll_ballots) stay as they are. */
export const schema = [
  `CREATE TABLE IF NOT EXISTS vote_ideas(id TEXT PRIMARY KEY,status TEXT NOT NULL,title TEXT NOT NULL,note TEXT NOT NULL,reply TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,moved_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vote_rounds(id INTEGER PRIMARY KEY,question TEXT NOT NULL,max_picks INTEGER NOT NULL,opens_at INTEGER NOT NULL,closes_at INTEGER NOT NULL,shared INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vote_options(round_id INTEGER NOT NULL,idea TEXT NOT NULL,place INTEGER NOT NULL,PRIMARY KEY(round_id,idea))`,
  `CREATE TABLE IF NOT EXISTS vote_ballots(round_id INTEGER NOT NULL,voter TEXT NOT NULL,idea TEXT NOT NULL,at TEXT NOT NULL,PRIMARY KEY(round_id,voter,idea))`,
  `CREATE TABLE IF NOT EXISTS vote_limits(bucket TEXT NOT NULL,source TEXT NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(bucket,source))`,
  `CREATE TABLE IF NOT EXISTS vote_log(id INTEGER PRIMARY KEY AUTOINCREMENT,at TEXT NOT NULL,actor TEXT NOT NULL,action TEXT NOT NULL,note TEXT NOT NULL)`,
];
/** Statements that copy the first version's data. `old` = {ideas, rounds, ballots:[{round,voter,idea}]}. Safe to repeat. */
export function carryOver(old) {
  const out = [], iso = v => new Date(typeof v === 'number' ? v : v.replace(' ', 'T') + 'Z').toISOString();
  for (const i of old.ideas) out.push(['INSERT OR IGNORE INTO vote_ideas VALUES(?,?,?,?,?,?,?,?)', i.id, i.status, JSON.stringify({ zh: i.title }), JSON.stringify(i.help ? { zh: i.help } : {}), '{}', iso(i.created_at), iso(i.created_at), iso(i.created_at)]);
  for (const r of old.rounds) out.push(['INSERT OR IGNORE INTO vote_rounds VALUES(?,?,1,?,?,0,?)', r.id, '{}', Date.parse(iso(old.ideas[0]?.created_at ?? r.deadline)), r.deadline, iso(r.deadline)]);
  for (const r of old.rounds) old.ideas.filter(i => i.status === 'active' || old.ballots.some(b => b.round === r.id && b.idea === i.id)).forEach((i, n) => out.push(['INSERT OR IGNORE INTO vote_options VALUES(?,?,?)', r.id, i.id, n]));
  for (const b of old.ballots) out.push(['INSERT OR IGNORE INTO vote_ballots VALUES(?,?,?,?)', b.round, b.voter, b.idea, iso(old.rounds.find(r => r.id === b.round).deadline)]);
  return out;
}
