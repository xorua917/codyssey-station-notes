import assert from "node:assert/strict";
import test from "node:test";
import {
  filterNotes,
  formatDate,
  limits,
  newDraft,
  today,
  validate,
  valuesOf,
} from "../src/lib/visits.js";
import { isPublicConfiguration } from "../src/lib/publicConfig.js";

const entry = {
  station: " 서울역 ",
  line: " 경부선 ",
  visited_on: "2024-02-29",
  body: " KTX 창가 ",
};
test("공백을 정리하고 실제 윤일을 그대로 저장한다", () => {
  assert.deepEqual(validate(entry), {});
  assert.deepEqual(valuesOf(entry), {
    station: "서울역",
    line: "경부선",
    visited_on: "2024-02-29",
    body: "KTX 창가",
  });
});
test("빈 입력과 존재하지 않는 날짜를 각 필드에 연결한다", () => {
  assert.deepEqual(
    Object.keys(
      validate({ station: " ", line: "", visited_on: "", body: "\n" }),
    ).sort(),
    ["body", "line", "station", "visited_on"],
  );
  for (const visit of [
    "2025-02-29",
    "2024-02-30",
    "0000-01-01",
    "2024-13-01",
    "2024-2-9",
  ]) {
    assert.ok(validate({ ...entry, visited_on: visit }).visited_on);
  }
});
test("길이의 경계는 PostgreSQL char_length처럼 유니코드 문자로 센다", () => {
  for (const [field, limit] of Object.entries(limits)) {
    assert.equal(
      validate({ ...entry, [field]: "🚆".repeat(limit) })[field],
      undefined,
    );
    assert.ok(validate({ ...entry, [field]: "🚆".repeat(limit + 1) })[field]);
  }
});
test("검색어와 노선의 교집합을 구하고 원래 순서를 보존한다", () => {
  const first = valuesOf(entry);
  const second = { ...first, station: "군산역", line: "장항선", body: "산책" };
  const notes = Object.freeze([first, second]);
  assert.deepEqual(filterNotes(notes, " kTx ", "경부선"), [first]);
  assert.deepEqual(filterNotes(notes, "군산", "경부선"), []);
  assert.deepEqual(filterNotes(notes, "", ""), notes);
});
test("기본 방문일과 표시 날짜를 브라우저의 달력 날짜로 유지한다", () => {
  assert.equal(today(new Date(2026, 0, 2, 0, 5)), "2026-01-02");
  assert.equal(newDraft().visited_on, today());
  assert.equal(formatDate("2026-01-02"), "2026.01.02");
});
test("배포에는 공개 클라이언트 키만 허용한다", () => {
  const fake = (role) =>
    "test." +
    Buffer.from(JSON.stringify({ role })).toString("base64url") +
    ".test";
  assert.equal(
    isPublicConfiguration("https://project.example", "sb_publishable_fixture"),
    true,
  );
  assert.equal(
    isPublicConfiguration("https://project.example", fake("anon")),
    true,
  );
  assert.equal(
    isPublicConfiguration("https://project.example", fake("service_role")),
    false,
  );
  assert.equal(
    isPublicConfiguration("https://project.example", "sb_secret_fixture"),
    false,
  );
  assert.equal(
    isPublicConfiguration("http://project.example", "sb_publishable_fixture"),
    false,
  );
  assert.equal(isPublicConfiguration(undefined, undefined), false);
});
