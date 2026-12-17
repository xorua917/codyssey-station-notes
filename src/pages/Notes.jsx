import { useMemo, useState } from "react";
import { useSession } from "../hooks/session";
import { useNotes } from "../hooks/useNotes";
import { filterNotes } from "../lib/visits";
import { Action, AsyncContent, PageTitle, StatusPanel } from "../components/ui";
import { NoteGrid } from "../components/NoteCard";

function FilteredList({ notes }) {
  const [query, setQuery] = useState("");
  const [line, setLine] = useState("");
  const lines = useMemo(
    () =>
      [...new Set(notes.map((note) => note.line))].sort((a, b) =>
        a.localeCompare(b, "ko"),
      ),
    [notes],
  );
  const shown = useMemo(
    () => filterNotes(notes, query, line),
    [notes, query, line],
  );
  return (
    <>
      <div className="filters">
        <label>
          기록 검색
          <input
            type="search"
            value={query}
            placeholder="역 이름·노선·메모 검색"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          <span id="line-filter-label">노선</span>
          <select
            aria-labelledby="line-filter-label"
            value={line}
            onChange={(e) => setLine(e.target.value)}
          >
            <option value="">전체 노선</option>
            {lines.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="list-meta">
        <span role="status">기록 {shown.length}건</span>
        <span>최근 방문일순</span>
      </div>
      {shown.length ? (
        <NoteGrid notes={shown} />
      ) : (
        <StatusPanel
          kind="empty"
          title="검색 결과가 없습니다"
          action={
            <Action
              kind="outline"
              onClick={() => {
                setLine("");
                setQuery("");
              }}
            >
              필터 초기화
            </Action>
          }
        >
          다른 역 이름이나 노선으로 찾아보세요.
        </StatusPanel>
      )}
    </>
  );
}

function Journal({ user }) {
  const resource = useNotes(user?.id);
  return (
    <div className="wrap section">
      <PageTitle
        title={user ? "내 방문 기록" : "공개 견본 기록"}
        subtitle={
          user
            ? "역과 노선, 그날의 메모를 다시 찾아보세요."
            : "기록 방식을 살펴보고 로그인해 나만의 기록을 시작하세요."
        }
        action={<Action to="/notes/new">＋ 기록 쓰기</Action>}
      />
      <AsyncContent
        resource={resource}
        empty={(notes) => notes.length === 0}
        emptyTitle="등록된 방문 기록이 없습니다"
        emptyText="방문한 역 한 곳부터 시작해 보세요."
        emptyAction={<Action to="/notes/new">첫 기록 쓰기</Action>}
      >
        {(notes) => <FilteredList notes={notes} />}
      </AsyncContent>
    </div>
  );
}

export function Notes() {
  const { ready, user } = useSession();
  return ready ? (
    <Journal key={user?.id ?? "samples"} user={user} />
  ) : (
    <div className="wrap section">
      <StatusPanel kind="loading" title="기록장을 여는 중입니다…" />
    </div>
  );
}
