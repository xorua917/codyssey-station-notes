export const limits = { station: 50, line: 60, body: 1200 };
export const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function today(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
}

export function newDraft() {
  return { station: "", line: "", visited_on: today(), body: "" };
}

export function valuesOf(note) {
  return {
    station: note.station.trim(),
    line: note.line.trim(),
    visited_on: note.visited_on,
    body: note.body.trim(),
  };
}

export function validate(note) {
  const data = valuesOf(note);
  const errors = {};
  const labels = { station: "역 이름", line: "노선", body: "방문 메모" };
  for (const [field, max] of Object.entries(limits)) {
    if (!data[field]) errors[field] = labels[field] + " 항목을 입력해 주세요.";
    else if ([...data[field]].length > max)
      errors[field] = max + "자 이내로 입력해 주세요.";
  }
  const date = new Date(data.visited_on + "T12:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data.visited_on) ||
    data.visited_on.startsWith("0000") ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== data.visited_on
  )
    errors.visited_on = "올바른 방문일을 선택해 주세요.";
  return errors;
}

export function filterNotes(notes, query, line) {
  const needle = query.trim().toLocaleLowerCase("ko");
  return notes.filter(
    (note) =>
      (!line || line === note.line) &&
      (!needle ||
        [note.station, note.line, note.body].some((value) =>
          value.toLocaleLowerCase("ko").includes(needle),
        )),
  );
}

export function formatDate(date) {
  if (!date) return "방문일";
  return date.split("-").join(".");
}
