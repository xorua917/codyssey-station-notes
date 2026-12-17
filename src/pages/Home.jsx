import { Link } from "react-router-dom";
import photo from "../assets/platform.webp";
import { useSession } from "../hooks/session";
import { useNotes } from "../hooks/useNotes";
import {
  Action,
  AsyncContent,
  SectionTitle,
  StatusPanel,
} from "../components/ui";
import { NoteGrid } from "../components/NoteCard";

function Recent({ user }) {
  const query = useNotes(user?.id);
  return (
    <section className="recent">
      <SectionTitle title={user ? "최근 방문 기록" : "공개 견본 기록"}>
        <Link to="/notes">
          전체 보기 <span aria-hidden="true">→</span>
        </Link>
      </SectionTitle>
      <AsyncContent
        resource={query}
        empty={(notes) => notes.length === 0}
        emptyTitle="아직 방문 기록이 없습니다"
        emptyText="다녀온 역과 그날의 풍경을 한 장에 담아 보세요."
        emptyAction={<Action to="/notes/new">첫 기록 쓰기</Action>}
      >
        {(notes) => <NoteGrid notes={notes.slice(0, 3)} />}
      </AsyncContent>
    </section>
  );
}

export function Home() {
  const { user, ready } = useSession();
  return (
    <div className="wrap home">
      <section className="hero-ticket" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span aria-hidden="true" /> 철도 여행 기록장
          </p>
          <h1 id="hero-title">
            다녀온 역을
            <br />
            <em>기록하세요.</em>
          </h1>
          <p className="hero-intro">
            역 이름과 노선, 그날 보았던 풍경을
            <br className="desktop-break" /> 나만의 승차권에 담아 두세요.
          </p>
          <div className="hero-actions">
            <Action to="/notes/new">
              기록 쓰기 <span aria-hidden="true">↗</span>
            </Action>
            <Link to="/notes">
              기록 둘러보기 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="hero-photo">
          <img
            src={photo}
            alt="아침 햇살이 드는 한적한 철도 승강장에 녹색 열차가 서 있다."
            width="1400"
            height="933"
            fetchPriority="high"
          />
        </div>
      </section>
      {ready ? (
        <Recent user={user} />
      ) : (
        <StatusPanel kind="loading" title="기록장을 준비하는 중입니다…" />
      )}
    </div>
  );
}
