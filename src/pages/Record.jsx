import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession, useNotice } from "../hooks/session";
import { useNote } from "../hooks/useNotes";
import { formatDate } from "../lib/visits";
import { removeNote } from "../lib/notesApi";
import {
  Action,
  AsyncContent,
  BackLink,
  LineTag,
  PageTitle,
  StatusPanel,
} from "../components/ui";
import { NoteForm } from "../components/NoteForm";

function Entry({ note, user }) {
  const own = Boolean(user && note.owner_id === user.id);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const trigger = useRef(null);
  const navigate = useNavigate();
  const { notify } = useNotice();
  async function erase() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      await removeNote(note);
      notify("방문 기록을 삭제했습니다.");
      navigate("/notes", { replace: true });
    } catch (reason) {
      setError(reason.message);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <article className="entry">
      <div className="entry-head">
        <LineTag line={note.line} />
        <span>{note.owner_id ? "나의 방문 기록" : "공개 견본"}</span>
      </div>
      <h1>{note.station}</h1>
      <div className="date-row">
        방문일{" "}
        <time dateTime={note.visited_on}>{formatDate(note.visited_on)}</time>
      </div>
      <div className="entry-body">
        <h2>방문 메모</h2>
        <p>{note.body}</p>
      </div>
      {own ? (
        <div className="entry-actions">
          <Action to={"/notes/" + note.id + "/edit"}>기록 수정</Action>
          <button
            type="button"
            className="link-danger"
            ref={trigger}
            onClick={() => setConfirm(true)}
            aria-expanded={confirm}
          >
            기록 삭제
          </button>
        </div>
      ) : (
        <Action to="/notes/new">나의 기록 쓰기</Action>
      )}
      {confirm && (
        <div className="delete-panel" role="group" aria-label="삭제 확인">
          <strong>이 방문 기록을 삭제할까요?</strong>
          <p>삭제한 기록은 복구할 수 없습니다.</p>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="form-actions">
            <Action
              autoFocus
              kind="outline"
              disabled={pending}
              onClick={() => {
                setConfirm(false);
                setError("");
                trigger.current?.focus();
              }}
            >
              취소
            </Action>
            <Action kind="danger" disabled={pending} onClick={erase}>
              {pending ? "삭제 중…" : "삭제 확인"}
            </Action>
          </div>
        </div>
      )}
    </article>
  );
}

function LoadedRecord({ id, user, edit }) {
  const resource = useNote(id, user?.id);
  return (
    <div className="wrap section narrow">
      <BackLink />
      <AsyncContent
        resource={resource}
        empty={(note) => !note}
        emptyTitle="방문 기록을 찾을 수 없습니다"
        emptyText="기록이 삭제됐거나 현재 계정에서 볼 수 없는 주소입니다."
        emptyAction={<Action to="/notes">목록으로</Action>}
      >
        {(note) =>
          edit ? (
            note.owner_id === user?.id && user ? (
              <>
                <PageTitle title="방문 기록 수정" />
                <NoteForm key={note.id + ":" + note.version} original={note} />
              </>
            ) : (
              <StatusPanel
                kind="error"
                title="작성자만 수정할 수 있습니다"
                action={<Action to={"/notes/" + note.id}>기록 보기</Action>}
              />
            )
          ) : (
            <Entry key={note.id} note={note} user={user} />
          )
        }
      </AsyncContent>
    </div>
  );
}

export function Record({ edit = false }) {
  const { id } = useParams();
  const { user, ready } = useSession();
  return ready ? (
    <LoadedRecord id={id} user={user} edit={edit} />
  ) : (
    <div className="wrap section">
      <StatusPanel kind="loading" title="기록을 여는 중입니다…" />
    </div>
  );
}

export function NewRecord() {
  return (
    <div className="wrap section">
      <BackLink />
      <PageTitle
        title="새 방문 기록"
        subtitle="어느 역에 다녀왔나요? 그날의 풍경을 함께 남겨 주세요."
      />
      <NoteForm />
    </div>
  );
}
