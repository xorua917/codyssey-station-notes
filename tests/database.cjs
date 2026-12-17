const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { PGlite } = require("@electric-sql/pglite");
const migration = fs.readFileSync(
  path.join(__dirname, "../supabase/migrations/202612170001_station_notes.sql"),
  "utf8",
);
const first = "734c0331-4bfe-492d-add3-420044575a3b";
const second = "034290dc-30dd-4603-9765-9eede4e05952";
const note = "1c54dfd9-32b0-4429-b0f8-ee4ccd40e286";
async function main() {
  const db = new PGlite();
  const ids = () =>
    db.query("select id,station,version from public.station_notes order by id");
  async function as(role, id = "") {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
      id,
    ]);
    await db.exec("set role " + role);
  }
  await db.exec(
    "create schema auth; create role anon; create role authenticated; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon,authenticated;",
  );
  await db.query("insert into auth.users(id) values ($1),($2)", [
    first,
    second,
  ]);
  await db.exec(migration);
  const add = (name) =>
    db.query(
      "insert into public.station_notes(id,station,line,visited_on,body) values ($1,$2,'영동선','2026-12-17','테스트') returning owner_id",
      [note, name],
    );
  await as("anon");
  assert.equal((await ids()).rows.length, 3);
  await assert.rejects(add("검증역"), (e) => e.code === "42501");
  await as("authenticated", first);
  await assert.rejects(add(" "), (e) => e.code === "23514");
  assert.equal((await add("검증역")).rows[0].owner_id, first);
  const update = (v) =>
    db.query(
      "update public.station_notes set station='수정역',version=version+1 where id=$1 and version=$2 returning version",
      [note, v],
    );
  assert.equal((await update(1)).rows[0].version, 2);
  assert.equal((await update(1)).rows.length, 0);
  await as("authenticated", second);
  assert.equal((await ids()).rows.length, 3);
  assert.equal((await update(2)).rows.length, 0);
  assert.equal(
    (
      await db.query(
        "delete from public.station_notes where id=$1 returning id",
        [note],
      )
    ).rows.length,
    0,
  );
  await as("authenticated", first);
  assert.equal(
    (
      await db.query(
        "delete from public.station_notes where owner_id is null returning id",
      )
    ).rows.length,
    0,
  );
  assert.equal(
    (
      await db.query(
        "delete from public.station_notes where id=$1 and version=2 returning id",
        [note],
      )
    ).rows.length,
    1,
  );
  assert.equal((await ids()).rows.length, 3);
  await db.close();
  console.log(
    "PASS · migration, 3 public seeds, read-only public, valid owner default, field constraint, version collision, private read/update/delete, protected seeds, owner delete.",
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
