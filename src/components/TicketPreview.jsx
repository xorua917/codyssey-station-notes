import { formatDate } from "../lib/visits";

export function TicketPreview({ note }) {
  return (
    <aside className="ticket-preview" aria-label="기록 미리보기">
      <div className="ticket-label">
        <span>기록 미리보기</span>
        <span lang="en">STATION NOTES</span>
      </div>
      <div className="preview-station">{note.station.trim() || "도착역"}</div>
      <div className="route-line" aria-hidden="true">
        <i />
        <b />
        <i />
      </div>
      <dl>
        <div>
          <dt>노선</dt>
          <dd>{note.line.trim() || "노선 이름"}</dd>
        </div>
        <div>
          <dt>방문일</dt>
          <dd>{formatDate(note.visited_on)}</dd>
        </div>
      </dl>
      {note.body.trim() && <p className="preview-body">{note.body}</p>}
    </aside>
  );
}
