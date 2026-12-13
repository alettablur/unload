import Avatar from "../shared/Avatar.jsx";
import "./HomeRow.css";

// a row on the Home week card: who, what, a grey line, and on the right
// what fits the row (a "Waiting" chip or a Thank button) as children
export default function HomeRow({ name, person, title, meta, children }) {
  return (
    <li className="home-row">
      <Avatar name={name} person={person} />
      <span className="home-row__text">
        <span className="t-task-title">{title}</span>
        <span className="t-meta">{meta}</span>
      </span>
      {children}
    </li>
  );
}
