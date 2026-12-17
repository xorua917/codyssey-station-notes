import { memo } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "../lib/visits";
import { LineTag } from "./ui";

export const NoteCard = memo(function NoteCard({ note }) {
  return (
    <article className="note-card">
      <Link to={"/notes/" + note.id}>
        <div className="card-top">
          <LineTag line={note.line} />
          <time dateTime={note.visited_on}>{formatDate(note.visited_on)}</time>
        </div>
        <h3>{note.station}</h3>
        <p>{note.body}</p>
        <div className="card-foot">
          <span>{note.owner_id ? "나의 방문 기록" : "견본 기록"}</span>
          <span aria-hidden="true">↗</span>
        </div>
      </Link>
    </article>
  );
});

export function NoteGrid({ notes }) {
  return (
    <div className="note-grid">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}
