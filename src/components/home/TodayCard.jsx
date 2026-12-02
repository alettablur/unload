import { Check, Hand } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../shared/Button.jsx";
import { formatTime, formatWeekday, partOfDay } from "../../utilities/dates.js";
import "./TodayCard.css";

// the grey line under a task of today
function metaOf(task) {
  if (task.done) return `Done at ${formatTime(task.doneAt)}`;
  if (!task.time) return "Any time today";
  // "18:00" → 18 → "Planned for this evening"
  return `Planned for this ${partOfDay(Number(task.time.slice(0, 2)))}`;
}

// Home: my tasks of today with a bar of how many are done, then the tasks
// nobody has taken yet. person: "a" or "b", my colour.
export default function TodayCard({
  tasks,
  upForGrabs,
  person,
  onTick,
  onTakeOne,
}) {
  const doneCount = tasks.filter((task) => task.done).length;

  // the closest deadline of the open tasks, if any of them has one
  const deadlines = upForGrabs
    .filter((task) => task.day)
    .map((task) => task.day)
    .sort((a, b) => a - b);
  const grabsTitles = upForGrabs.map((task) => task.title).join(" · ");
  // the deadline first: long titles are cut with "…" at the end
  const grabsMeta =
    deadlines.length > 0
      ? `By ${formatWeekday(deadlines[0])} · ${grabsTitles}`
      : grabsTitles;

  return (
    <div className={`today-card today-card--${person} card`}>
      {tasks.length > 0 ? (
        <>
          <progress
            className="today-card__progress"
            value={doneCount}
            max={tasks.length}
            aria-label={`${doneCount} of ${tasks.length} done`}
          />
          <ul className="today-card__list">
            {tasks.map(function renderTask(task) {
              function tick() {
                onTick(task);
              }

              return (
                <li key={task.id} className="today-card__row">
                  {task.done ? (
                    <span className="today-card__check">
                      <span className="today-card__circle today-card__circle--done">
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="today-card__check"
                      aria-pressed="false"
                      aria-label={`Mark "${task.title}" as done`}
                      onClick={tick}
                    >
                      <span className="today-card__circle" />
                    </button>
                  )}

                  <Link className="today-card__link" to={`/tasks/${task.id}`}>
                    <span
                      className={`t-task-title ${task.done ? "today-card__title--done" : ""}`}
                    >
                      {task.title}
                    </span>
                    <span className="t-meta">{metaOf(task)}</span>
                  </Link>

                  {!task.done && task.time && (
                    <span className="today-card__time t-body-strong">
                      {task.time}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="today-card__empty t-body">
          Nothing planned for you today.
        </p>
      )}

      {upForGrabs.length > 0 && (
        <div className="today-card__grabs">
          <span className="today-card__check">
            <span className="today-card__grabs-icon">
              <Hand size={18} aria-hidden="true" />
            </span>
          </span>
          <span className="today-card__grabs-text">
            <span className="t-task-title">
              {upForGrabs.length} up for grabs
            </span>
            <span className="today-card__grabs-titles t-meta">{grabsMeta}</span>
          </span>
          <Button variant="soft" small onClick={onTakeOne}>
            Take one
          </Button>
        </div>
      )}
    </div>
  );
}
