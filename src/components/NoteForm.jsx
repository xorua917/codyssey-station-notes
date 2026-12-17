import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useNotice } from "../hooks/session";
import { addNote, updateNote } from "../lib/notesApi";
import { limits, newDraft, validate, valuesOf } from "../lib/visits";
import { Action, Field } from "./ui";
import { TicketPreview } from "./TicketPreview";

export function NoteForm({ original = null }) {
  const [draft, setDraft] = useState(() =>
    original ? valuesOf(original) : newDraft(),
  );
  const [requestId] = useState(() => original?.id ?? crypto.randomUUID());
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState("");
  const busy = useRef(false);
  const errors = validate(draft);
  const navigate = useNavigate();
  const { notify } = useNotice();
  function field(name) {
    return {
      name,
      value: draft[name],
      required: true,
      error: submitted || touched[name] ? errors[name] : "",
      onBlur: () => setTouched((old) => ({ ...old, [name]: true })),
      onChange: (event) => {
        const value = event.target.value;
        setDraft((old) => ({ ...old, [name]: value }));
        setProblem("");
      },
    };
  }
  async function save(event) {
    event.preventDefault();
    if (busy.current) return;
    setSubmitted(true);
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      event.currentTarget.elements.namedItem(firstError)?.focus();
      return;
    }
    busy.current = true;
    setPending(true);
    setProblem("");
    try {
      const record = original
        ? await updateNote(original, draft)
        : await addNote(requestId, draft);
      notify(
        original ? "방문 기록을 수정했습니다." : "새 방문 기록을 저장했습니다.",
      );
      navigate("/notes/" + record.id, { replace: true });
    } catch (error) {
      setProblem(error.message);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <div className="editor-grid">
      <form
        onSubmit={save}
        noValidate
        aria-label="방문 기록"
        aria-busy={pending}
      >
        <fieldset disabled={pending}>
          <Field
            {...field("station")}
            label="역 이름"
            placeholder="예: 정동진역"
          />
          <div className="field-row">
            <Field {...field("line")} label="노선" placeholder="예: 영동선" />
            <Field {...field("visited_on")} label="방문일" type="date" />
          </div>
          <Field
            {...field("body")}
            label="방문 메모"
            as="textarea"
            rows={7}
            help={[...draft.body].length + " / " + limits.body + "자"}
            placeholder="승강장에서 본 풍경이나 다음에 기억하고 싶은 것을 적어 주세요."
          />
        </fieldset>
        {problem && (
          <div className="form-error" role="alert">
            {problem}{" "}
            {original && (
              <Link to={"/notes/" + original.id}>상세로 돌아가기</Link>
            )}
          </div>
        )}
        <div className="form-actions">
          <Action type="submit" disabled={pending}>
            {pending ? "저장 중…" : original ? "수정 저장" : "기록 저장"}
          </Action>
          {!pending && (
            <Link to={original ? "/notes/" + original.id : "/notes"}>취소</Link>
          )}
        </div>
      </form>
      <TicketPreview note={draft} />
    </div>
  );
}
