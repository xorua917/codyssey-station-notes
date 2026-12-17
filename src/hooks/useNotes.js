import { useCallback, useEffect, useState } from "react";
import { getNote, listNotes } from "../lib/notesApi";

function useResource(key, read) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await read(controller.signal);
        if (!controller.signal.aborted)
          setResult({ key, attempt, status: "success", data });
      } catch (error) {
        if (!controller.signal.aborted)
          setResult({ key, attempt, status: "error", error: error.message });
      }
    }
    load();
    return () => controller.abort();
  }, [key, read, attempt]);
  const current = result?.key === key && result.attempt === attempt;
  return { ...(current ? result : { status: "loading" }), retry };
}

export function useNotes(ownerId) {
  const read = useCallback((signal) => listNotes(ownerId, signal), [ownerId]);
  return useResource(ownerId ?? "public-samples", read);
}

export function useNote(id, viewerId) {
  const read = useCallback((signal) => getNote(id, signal), [id]);
  return useResource((viewerId ?? "public") + "/" + id, read);
}
