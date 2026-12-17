const { randomUUID } = require("node:crypto");
const sample = (id, station, line, visited_on, body) => ({
  id,
  station,
  line,
  visited_on,
  body,
  version: 1,
  owner_id: null,
  created_at: visited_on + "T08:30:00Z",
});
const seeds = [
  sample(
    "c9e18612-f684-4c5b-9678-593b006efcc4",
    "정동진역",
    "영동선",
    "2026-03-14",
    "플랫폼 끝에서 바다가 보였다. 다음에는 아침 기차를 타고 창가 자리에 앉아 보고 싶다.",
  ),
  sample(
    "e2f0975b-1edd-4253-b1c9-b145c97b06fb",
    "군산역",
    "장항선",
    "2026-03-08",
    "개찰구를 지나자 여행이 시작된 기분이었다. 돌아오는 길에 기억할 수 있도록 노선과 방문일을 적었다.",
  ),
  sample(
    "8b6b9352-5ba2-41b4-9367-4290df2db172",
    "서울역",
    "경부선",
    "2026-03-01",
    "출발 안내판 아래에서 첫 기록을 남겼다. 붉은 벽돌 역사와 지금의 승강장을 차례로 걸었다.",
  ),
];
exports.install = async (context, endpoint) => {
  const rows = seeds.map((row) => ({ ...row }));
  const user = {
    id: randomUUID(),
    aud: "authenticated",
    role: "authenticated",
    email: "",
    created_at: new Date().toISOString(),
    app_metadata: { provider: "anonymous", providers: ["anonymous"] },
    user_metadata: {},
    identities: [],
    is_anonymous: true,
  };
  const base = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const token =
    base({ alg: "HS256", typ: "JWT" }) +
    "." +
    base({
      sub: user.id,
      role: "authenticated",
      aud: "authenticated",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }) +
    ".dGVzdA";
  const fixture = {
    readFailure: false,
    writeFailure: false,
    gate: null,
    reads: 0,
    rows,
  };
  await context.route(endpoint + "/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      method = req.method();
    const reply = (json, status = 200) =>
      route.fulfill({
        status,
        contentType: "application/json",
        body: JSON.stringify(json),
      });
    if (method === "OPTIONS") return route.fulfill({ status: 204 });
    if (url.pathname.endsWith("/signup") || url.pathname.endsWith("/token"))
      return reply({
        access_token: token,
        refresh_token: randomUUID(),
        token_type: "bearer",
        expires_in: 3600,
        user,
      });
    if (url.pathname.endsWith("/user")) return reply(user);
    if (url.pathname.endsWith("/logout")) return reply({});
    if (!url.pathname.endsWith("/station_notes"))
      return reply({ message: "unknown test endpoint" }, 404);
    if (fixture.gate) await fixture.gate;
    if (method === "GET") fixture.reads++;
    if (method === "GET" ? fixture.readFailure : fixture.writeFailure)
      return reply({ code: "fixture_unavailable", message: "offline" }, 403);
    let matching = rows.filter((row) =>
      ["id", "owner_id", "version"].every((field) => {
        const condition = url.searchParams.get(field);
        if (!condition) return true;
        return condition === "is.null"
          ? row[field] == null
          : String(row[field]) === condition.slice(3);
      }),
    );
    if (method === "POST") {
      const row = {
        ...req.postDataJSON(),
        owner_id: user.id,
        version: 1,
        created_at: new Date().toISOString(),
      };
      rows.push(row);
      matching = [row];
    } else if (method === "PATCH") {
      matching.forEach((row) => Object.assign(row, req.postDataJSON()));
    } else if (method === "DELETE") {
      matching.forEach((row) => rows.splice(rows.indexOf(row), 1));
    }
    const single = req.headers().accept?.includes("pgrst.object");
    if (single && !matching.length)
      return reply(
        {
          code: "PGRST116",
          details: "The result contains 0 rows",
          message: "No rows",
        },
        406,
      );
    return reply(
      single ? matching[0] : matching,
      method === "POST" ? 201 : 200,
    );
  });
  return fixture;
};
