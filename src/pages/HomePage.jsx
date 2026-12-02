import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Heart, ListChecks } from "lucide-react";
import AvatarPair from "../components/shared/AvatarPair.jsx";
import SectionHeader from "../components/shared/SectionHeader.jsx";
import Toast from "../components/shared/Toast.jsx";
import TaskCard from "../components/tasks/TaskCard.jsx";
import TodayCard from "../components/home/TodayCard.jsx";
import useTickWithUndo from "../hooks/useTickWithUndo.js";
import { loadTasks } from "../services/taskService.js";
import { loadRequests } from "../services/requestService.js";
import { loadThanks } from "../services/thanksService.js";
import { loadGroceries } from "../services/groceryService.js";
import {
  otherPerson,
  personName,
  personSlot,
} from "../services/householdService.js";
import {
  formatDay,
  formatFullDate,
  formatTime,
  partOfDay,
  startOfToday,
} from "../utilities/dates.js";
import "./HomePage.css";

// when a task of today happens: when it was done, or its planned time;
// "any time" goes last
function timeOf(task) {
  if (task.done && task.doneAt) return formatTime(task.doneAt);
  return task.time || "24:00";
}

// the start of the day: what is mine today, what waits for an answer, our week
export default function HomePage({ household, userId }) {
  // everything the page shows, loaded together; null until it is here
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");

  // Layout raises this number when the + form has added a task or a grocery
  const listVersion = useOutletContext();
  const navigate = useNavigate();

  // after a tick or an Undo only the tasks have changed
  async function reloadTasks() {
    const tasks = await loadTasks(household);
    setData((oldData) => ({ ...oldData, tasks }));
  }

  // the same tick with its 5-second Undo as on the Tasks page
  const { toast, tickError, tick, undo } = useTickWithUndo(
    household,
    reloadTasks,
  );

  useEffect(() => {
    async function load() {
      try {
        // four independent queries, one per class, sent at the same time
        const [tasks, requests, thanks, groceries] = await Promise.all([
          loadTasks(household),
          loadRequests(household),
          loadThanks(household),
          loadGroceries(household),
        ]);
        setData({ tasks, requests, thanks, groceries });
        setLoadError("");
      } catch (error) {
        setLoadError(error.message);
      }
    }

    load();
  }, [household, listVersion]);

  // "Take one" leads to Tasks, where each open task has its own "Take it"
  function handleTakeOne() {
    navigate("/tasks");
  }

  if (loadError) {
    return (
      <p className="home-page__status t-body">
        Could not load your home: {loadError}
      </p>
    );
  }
  if (!data) {
    return <p className="home-page__status t-body">Loading…</p>;
  }

  const myName = personName(household, userId);
  const other = otherPerson(household, userId);
  // first use: the household has no task yet, not even a done one
  const firstUse = data.tasks.length === 0;
  const now = new Date();
  const today = startOfToday();

  // the open request about a task, or undefined
  function requestFor(task) {
    return data.requests.find((request) => request.taskId === task.id);
  }

  // as on Tasks: a task with an open request is only in "To answer" (or
  // "Waiting"), never in Today or up for grabs
  const toAnswer = data.tasks.filter(
    (task) => !task.done && requestFor(task)?.askedTo === userId,
  );
  const notAsked = data.tasks.filter((task) => !requestFor(task));
  const myToday = notAsked
    .filter(
      (task) =>
        task.assignedTo === userId &&
        task.day &&
        task.day.getTime() === today.getTime(),
    )
    .sort((a, b) => timeOf(a).localeCompare(timeOf(b)));
  const upForGrabs = notAsked.filter(
    (task) => !task.done && task.assignedTo === null,
  );
  const doneToday = myToday.filter((task) => task.done).length;

  // a request to answer: in my colour, and nothing to tick yet
  function renderToAnswer(task) {
    const request = requestFor(task);
    const when = `${formatDay(request.day)} · ${request.time || "Any time"}`;

    return (
      <TaskCard
        key={task.id}
        to={`/tasks/${task.id}`}
        title={task.title}
        meta={`${other.username} asks you · ${when} · reply by ${formatDay(request.replyBy)}`}
        person={personSlot(household, userId)}
        name={myName}
      />
    );
  }

  return (
    <>
      <header className="home-page__header">
        <div>
          <p className="t-overline">{formatFullDate(now)}</p>
          <h1 className="t-screen-title">
            {firstUse ? "Welcome" : `Good ${partOfDay(now.getHours())}`},{" "}
            {myName}
          </h1>
        </div>
        <AvatarPair household={household} />
      </header>

      {firstUse ? (
        <>
          <section className="home-page__empty card">
            <span className="home-page__empty-icon">
              <ListChecks size={24} aria-hidden="true" />
            </span>
            <h2 className="t-card-title">No tasks yet</h2>
            <p className="home-page__empty-text t-body">
              Get what you are keeping track of out of your head. Tasks and
              groceries you add appear here, for both of you.
            </p>
            <p className="t-body-strong">Tap + to add your first task.</p>
          </section>

          <section className="home-page__thanks-hint card">
            <span className="home-page__thanks-icon">
              <Heart size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="t-body-strong">Thanks live here too</h2>
              <p className="t-meta">
                Finished tasks and thank-yous will show up on Home and in Us.
              </p>
            </div>
          </section>
        </>
      ) : (
        <>
          {toAnswer.length > 0 && (
            <section className="home-page__section">
              <SectionHeader title="To answer" count={toAnswer.length} />
              {toAnswer.map(renderToAnswer)}
            </section>
          )}

          <section className="home-page__section">
            <SectionHeader
              title="Today"
              detail={
                myToday.length > 0
                  ? `${doneToday} of ${myToday.length} done`
                  : undefined
              }
            />
            <TodayCard
              tasks={myToday}
              upForGrabs={upForGrabs}
              person={personSlot(household, userId)}
              onTick={tick}
              onTakeOne={handleTakeOne}
            />
          </section>

          {tickError && (
            <p className="home-page__error t-meta" role="alert">
              {tickError}
            </p>
          )}
        </>
      )}

      {toast && (
        <Toast message={toast.message} onUndo={toast.task ? undo : undefined} />
      )}
    </>
  );
}
