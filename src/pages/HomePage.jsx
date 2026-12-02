import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Heart, ListChecks } from "lucide-react";
import AvatarPair from "../components/shared/AvatarPair.jsx";
import { loadTasks } from "../services/taskService.js";
import { loadRequests } from "../services/requestService.js";
import { loadThanks } from "../services/thanksService.js";
import { loadGroceries } from "../services/groceryService.js";
import { personName } from "../services/householdService.js";
import { formatFullDate } from "../utilities/dates.js";
import "./HomePage.css";

// "Good morning" until 12, "Good afternoon" until 18, then "Good evening"
function greetingFor(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// the start of the day: what is mine today, what waits for an answer, our week
export default function HomePage({ household, userId }) {
  // everything the page shows, loaded together; null until it is here
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");

  // Layout raises this number when the + form has added a task or a grocery
  const listVersion = useOutletContext();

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
  // first use: the household has no task yet, not even a done one
  const firstUse = data.tasks.length === 0;
  const now = new Date();

  return (
    <>
      <header className="home-page__header">
        <div>
          <p className="t-overline">{formatFullDate(now)}</p>
          <h1 className="t-screen-title">
            {firstUse ? "Welcome" : greetingFor(now.getHours())}, {myName}
          </h1>
        </div>
        <AvatarPair household={household} />
      </header>

      {firstUse && (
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
      )}
    </>
  );
}
