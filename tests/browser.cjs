const assert = require("node:assert/strict");
const path = require("node:path");

const { chromium } = require("playwright");

const { install } = require("./browser-fixture.cjs");
const root = path.join(__dirname, "..");

const endpoint = "http://127.0.0.1:18755";
const pass = (name) => console.log("PASS", name);
async function scenario(page, base, fixture) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const link = (name) => page.getByRole("link", { name, exact: true });
  const waitFor = (name, level = 1) =>
    page.getByRole("heading", { name, level, exact: true }).waitFor();
  const go = async (route) => {
    await page.goto(base + "/#" + route);
  };
  await go("/");
  await page.getByRole("heading", { name: "정동진역" }).waitFor();
  assert.equal(await page.locator(".note-card").count(), 3);
  await page.locator(".hero-photo img").evaluate((img) => img.decode());
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  pass("공개 견본 3건과 데스크톱·모바일 레이아웃");
  await link("기록 목록").click();
  await page.getByLabel("노선", { exact: true }).selectOption("영동선");
  assert.equal(await page.locator(".note-card").count(), 1);
  await page.getByRole("searchbox").fill("없는역");
  await button("필터 초기화").click();
  assert.equal(await page.locator(".note-card").count(), 3);
  await page.locator(".note-card a").first().click();
  await waitFor("정동진역");
  assert.equal(await link("기록 수정").count(), 0);
  pass("목록 필터·검색·초기화와 읽기 전용 견본 상세");
  if (fixture) {
    fixture.readFailure = true;
    await go("/notes");
    await button("다시 시도").waitFor();
    let open;
    fixture.readFailure = false;
    fixture.gate = new Promise((r) => {
      open = r;
    });
    await button("다시 시도").click();
    await page.getByText("기록을 불러오는 중입니다…").waitFor();
    open();
    fixture.gate = null;
    await page.locator(".note-card").first().waitFor();
    pass("조회 실패 → 로딩 재시도 → 성공");
  }
  await go("/profile");
  await waitFor("기록장 로그인");
  await go("/notes/new");
  await waitFor("기록장 로그인");
  await button("게스트로 시작").click();
  await waitFor("새 방문 기록");
  pass("보호 경로 로그인과 원래 작성 화면 복귀");
  await button("기록 저장").click();
  assert.equal(
    await page
      .locator("#station")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await page.getByLabel("역 이름", { exact: true }).fill("검증역");
  await page.getByLabel("노선", { exact: true }).fill("실습선");
  await page.getByLabel("방문일", { exact: true }).fill("2026-12-17");
  await page.getByLabel("방문 메모", { exact: true }).fill("창가에서 본 풍경");
  await page
    .getByRole("complementary")
    .getByText("검증역", { exact: true })
    .waitFor();
  pass("필수값 오류, 첫 오류 포커스, 입력 즉시 승차권 미리보기");
  if (fixture) {
    let open;
    fixture.writeFailure = true;
    fixture.gate = new Promise((r) => {
      open = r;
    });
    await button("기록 저장").click();
    await button("저장 중…").waitFor();
    assert.equal(await button("저장 중…").isDisabled(), true);
    open();
    fixture.gate = null;
    await page.locator(".form-error[role=alert]").waitFor();
    assert.equal(await page.locator("#body").inputValue(), "창가에서 본 풍경");
    fixture.writeFailure = false;
    pass("저장 중 중복 제출 차단과 저장 실패 후 입력 보존");
  }
  await button("기록 저장").click();
  await waitFor("검증역");
  const detail = page.url();
  assert.match(detail, /#\/notes\/[a-f0-9-]{36}$/);
  await page.reload();
  await waitFor("검증역");
  await link("기록 수정").click();
  await waitFor("방문 기록 수정");
  await page.getByLabel("역 이름", { exact: true }).fill("수정검증역");
  await button("수정 저장").click();
  await waitFor("수정검증역");
  await link("기록 목록").last().click();
  await page.getByRole("heading", { name: "수정검증역" }).waitFor();
  await page.goto(detail);
  await waitFor("수정검증역");
  await button("기록 삭제").click();
  await button("취소").click();
  assert.equal(await button("삭제 확인").count(), 0);
  await button("기록 삭제").click();
  await button("삭제 확인").click();
  await waitFor("내 방문 기록");
  await page
    .getByText("등록된 방문 기록이 없습니다", { exact: true })
    .waitFor();
  await page.goto(detail);
  await page
    .getByText("방문 기록을 찾을 수 없습니다", { exact: true })
    .waitFor();
  pass(
    "등록 → 새로고침 → 수정 → 목록 반영 → 삭제 취소·확인 → 빈 목록·없는 상세",
  );
  await go("/profile");
  await waitFor("내 계정");
  await button("로그아웃").click();
  await page.locator(".hero-ticket").waitFor();
  await go("/zzz");
  await waitFor("페이지를 찾을 수 없습니다");
  pass("로그아웃과 미등록 주소 안내");
}
async function main() {
  let server, browser;
  try {
    Object.assign(process.env, {
      VITE_SUPABASE_URL: endpoint,
      VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_browser_fixture",
      VITE_ENABLE_GUEST: "true",
    });
    const vite = await import("vite");
    server = await vite.createServer({
      root,
      server: { host: "127.0.0.1", port: 0 },
      logLevel: "error",
    });
    await server.listen();
    const base = "http://127.0.0.1:" + server.httpServer.address().port;
    browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || undefined,
      headless: true,
    });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      locale: "ko-KR",
      reducedMotion: "reduce",
    });
    const fixture = await install(context, endpoint);
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await scenario(page, base, fixture);
    assert.deepEqual(errors, []);
    pass("브라우저 JavaScript 오류 0건");
  } finally {
    await browser?.close();
    await server?.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
