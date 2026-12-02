// Local PostgreSQL-engine checks with a minimal Supabase Auth fixture.
// Install @electric-sql/pglite in an isolated directory, then run:
// node schema.test.cjs <absolute-path-to-that-directory>
// This does not replace a multi-session concurrency test against Supabase.
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { createRequire } = require('node:module');
const runtimeRequire = process.argv[2]
  ? createRequire(resolve(process.argv[2], 'package.json'))
  : require;
const { PGlite } = runtimeRequire('@electric-sql/pglite');
const { btree_gist } = runtimeRequire('@electric-sql/pglite/contrib/btree_gist');

async function main() {
  const db = new PGlite({ extensions: { btree_gist } });
  let passed = 0;
  const q = (sql, args = []) => db.query(sql, args);
  const check = (name, condition) => {
    assert.ok(condition, name);
    console.log(`PASS ${++passed}: ${name}`);
  };
  const fails = async (name, sql, args, code, message) => {
    let error;
    try { await q(sql, args); } catch (e) { error = e; }
    assert.ok(error, name);
    assert.equal(error.code, code, name);
    if (message) assert.equal(error.message, message, name);
    check(name, true);
  };
  const alice = '00000000-0000-0000-0000-000000000001';
  const bob = '00000000-0000-0000-0000-000000000002';
  const teacher = '00000000-0000-0000-0000-000000000003';
  const identity = async (id, role = 'authenticated') => {
    await db.exec('reset role');
    await q("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    assert.ok(['anon', 'authenticated'].includes(role));
    await db.exec(`set role ${role}`);
  };
  const book = 'select * from public.create_reservation($1, $2, $3)';
  const start = '2099-01-12T09:00:00+08:00';
  const end = '2099-01-12T10:00:00+08:00';
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key, email text);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema public, auth to anon, authenticated;
    `);
    const migrationDir = resolve(__dirname, '../migrations');
    for (const file of readdirSync(migrationDir).filter(file => file.endsWith('.sql')).sort()) {
      await db.exec(readFileSync(resolve(migrationDir, file), 'utf8'));
    }
    check('migration executes and seeds exactly 13 rooms',
      (await q('select count(*)::int as n from public.rooms')).rows[0].n === 13);
    for (const id of [alice, bob, teacher]) {
      await q('insert into auth.users (id) values ($1)', [id]);
    }
    await q('insert into campusbook_private.teachers values ($1)', [teacher]);
    const rooms = (await q('select id from public.rooms order by name')).rows;
    const room = rooms[0].id;
    const otherRoom = rooms[1].id;

    await identity('', 'anon');
    check('anonymous visitors can read rooms',
      (await q('select * from public.rooms')).rows.length === 13);
    await fails('anonymous visitors cannot read reservations',
      'select * from public.reservations', [], '42501');
    await fails('anonymous visitors cannot book', book, [room, start, end], '42501');

    await identity(alice);
    const booking = (await q(book, [room, start, end])).rows[0];
    check('student request is stored as pending with JWT user ID',
      booking.status === 'pending' && booking.user_id === alice);
    check('student can read their own booking',
      (await q('select * from public.reservations')).rows.length === 1);
    await fails('student cannot insert a confirmed booking',
      `insert into public.reservations
        (room_id, user_id, start_time, end_time, status)
        values ($1, $2, $3, $4, 'confirmed')`,
      [otherRoom, alice, start, end], '42501');
    await fails('student cannot impersonate another user',
      `insert into public.reservations (room_id, user_id, start_time, end_time)
        values ($1, $2, $3, $4)`, [otherRoom, bob, start, end], '42501');
    await fails('student cannot use approval RPC',
      'select * from public.approve_reservation($1)', [booking.id], '42501');
    check('student direct approval changes zero rows',
      (await q("update public.reservations set status = 'confirmed' returning id"))
        .rows.length === 0);
    await fails('student cannot delete bookings',
      'delete from public.reservations', [], '42501');
    await fails('student cannot assign teacher access',
      'insert into campusbook_private.teachers values ($1)', [alice], '42501');

    await identity(bob);
    check('another student cannot read Alice booking',
      (await q('select * from public.reservations')).rows.length === 0);
    const conflict = 'This room is already booked or pending for this time.';
    for (const [label, a, b] of [
      ['identical', start, end],
      ['partial', '2099-01-12T09:30:00+08:00', '2099-01-12T10:30:00+08:00'],
      ['contained', '2099-01-12T09:15:00+08:00', '2099-01-12T09:45:00+08:00'],
      ['enclosing', '2099-01-12T08:00:00+08:00', '2099-01-12T11:00:00+08:00'],
    ]) {
      await fails(`${label} pending overlap rejected`, book,
        [room, a, b], '23P01', conflict);
    }
    check('back-to-back booking allowed',
      (await q(book, [room, end, '2099-01-12T11:00:00+08:00']))
        .rows[0].status === 'pending');
    check('same time in another room allowed',
      (await q(book, [otherRoom, start, end])).rows[0].status === 'pending');
    await fails('invalid interval rejected', book, [room, end, start], '23514');
    await fails('past start time rejected', book,
      [otherRoom, '2000-01-01T00:00:00Z', '2000-01-01T01:00:00Z'], '23514');
    await fails('overnight request rejected at database boundary', book,
      [otherRoom, '2099-01-13T23:00:00+08:00', '2099-01-14T01:00:00+08:00'], '23514');
    await fails('infinite timestamp rejected at database boundary', book,
      [otherRoom, '2099-01-13T09:00:00+08:00', 'infinity'], '23514');
    await fails('zero duration rejected at database boundary', book,
      [otherRoom, start, start], '23514');
    await fails('student cannot change another student status by ID',
      'select * from public.approve_reservation($1)', [booking.id], '42501');
    const available = (await q('select * from public.available_rooms($1, $2)',
      [start, end])).rows;
    check('availability checks all bookings despite student RLS',
      available.length === 11 && !available.some(r => r.id === room));
    await fails('availability rejects invalid time interval',
      'select * from public.available_rooms($1, $2)', [end, start], '22023');

    await identity(teacher);
    check('teacher can see all three bookings',
      (await q('select * from public.reservations')).rows.length === 3);
    await fails('teacher cannot change room or owner',
      'update public.reservations set room_id = $1 where id = $2',
      [otherRoom, booking.id], '42501');
    check('teacher approval returns a stored confirmed row',
      (await q('select * from public.approve_reservation($1)', [booking.id]))
        .rows[0].status === 'confirmed');
    await fails('repeat approval reports stale request',
      'select * from public.approve_reservation($1)', [booking.id], 'P0002');

    await identity(bob);
    await fails('confirmed overlap rejected', book,
      [room, start, end], '23P01', conflict);
    await identity(alice);
    check('owner sees confirmed only after teacher database update',
      (await q('select status from public.reservations where id = $1', [booking.id]))
        .rows[0].status === 'confirmed');
    await identity('', 'anon');
    check('anonymous availability returns rooms without reservation identities',
      (await q('select * from public.available_rooms($1, $2)', [start, end]))
        .rows.every(r => !('user_id' in r) && !('status' in r)));
    console.log(`All ${passed} checks passed.`);
  } finally {
    await db.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
