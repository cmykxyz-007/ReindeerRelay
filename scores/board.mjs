// One table per game: the best run for each set of initials, so it can never pass 27 x 27 x 27 rows.
export function open(sql){
  sql.exec('CREATE TABLE IF NOT EXISTS best(initials TEXT PRIMARY KEY, points INTEGER NOT NULL, run TEXT NOT NULL, posted INTEGER NOT NULL) WITHOUT ROWID');
  sql.exec('CREATE INDEX IF NOT EXISTS ranking ON best(points DESC, posted, initials)');
}
export const top=sql=>sql.exec('SELECT initials, points FROM best ORDER BY points DESC, posted, initials LIMIT 10').toArray();
export function post(sql,initials,points,run,now){
  sql.exec('INSERT INTO best VALUES(?,?,?,?) ON CONFLICT(initials) DO UPDATE SET points=excluded.points, run=excluded.run, posted=excluded.posted WHERE excluded.points>best.points',initials,points,run,now);
  const mine=sql.exec('SELECT points, posted FROM best WHERE initials=?',initials).one();
  const ahead=sql.exec('SELECT COUNT(*) AS n FROM best WHERE points>? OR (points=? AND (posted<? OR (posted=? AND initials<?)))',mine.points,mine.points,mine.posted,mine.posted,initials).one().n;
  return {initials,points,best:mine.points,rank:ahead+1};
}
export const remove=(sql,initials)=>sql.exec('DELETE FROM best WHERE initials=? RETURNING initials',initials).toArray().length;
