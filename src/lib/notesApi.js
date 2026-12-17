import { getClient } from "./config";
import { uuidPattern, valuesOf } from "./visits";

const fields = "id,owner_id,station,line,visited_on,body,version,created_at";
const conflict = () =>
  new Error(
    "다른 화면에서 이 기록이 바뀌었습니다. 최신 기록을 다시 열어 주세요.",
  );

function handle(error) {
  if (error.code === "42501" || error.code === "PGRST301")
    return new Error("세션이나 작성 권한을 확인한 뒤 다시 시도해 주세요.");
  if (error.code === "23514")
    return new Error("입력 길이와 필수 항목을 확인해 주세요.");
  return new Error(
    "저장소에 요청하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.",
  );
}

export async function listNotes(ownerId, signal) {
  const notes = [];
  const size = 100;
  for (let offset = 0; ; offset += size) {
    let q = getClient().from("station_notes").select(fields);
    q = ownerId ? q.eq("owner_id", ownerId) : q.is("owner_id", null);
    const { data, error } = await q
      .order("visited_on", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + size - 1)
      .abortSignal(signal);
    if (error) throw handle(error);
    notes.push(...data);
    if (data.length < size) return notes;
  }
}

export async function getNote(id, signal) {
  if (!uuidPattern.test(id)) return null;
  let query = getClient().from("station_notes").select(fields).eq("id", id);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw handle(error);
  return data;
}

export async function addNote(id, draft) {
  const values = valuesOf(draft);
  const { data, error } = await getClient()
    .from("station_notes")
    .insert({ id, ...values })
    .select(fields)
    .single();
  if (!error) return data;
  if (error.code === "23505") {
    const existing = await getNote(id);
    if (
      existing &&
      Object.keys(values).every((key) => existing[key] === values[key])
    )
      return existing;
    throw conflict();
  }
  throw handle(error);
}

export async function updateNote(original, draft) {
  const { data, error } = await getClient()
    .from("station_notes")
    .update({ ...valuesOf(draft), version: original.version + 1 })
    .eq("id", original.id)
    .eq("version", original.version)
    .select(fields)
    .maybeSingle();
  if (error) throw handle(error);
  if (!data) throw conflict();
  return data;
}

export async function removeNote(note) {
  const { data, error } = await getClient()
    .from("station_notes")
    .delete()
    .eq("id", note.id)
    .eq("version", note.version)
    .select("id")
    .maybeSingle();
  if (error) throw handle(error);
  if (!data && (await getNote(note.id))) throw conflict();
}
