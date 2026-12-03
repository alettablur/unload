import "./WeekCard.css";

// Home: the week of the household in four numbers. Under them, the rows the
// page gives as children (Waiting and Thank); no rows: children is false.
export default function WeekCard({ open, planned, done, toBuy, children }) {
  // the colour repeats the status, the label always says it (NFR6)
  const numbers = [
    { key: "open", value: open, label: "open" },
    { key: "planned", value: planned, label: "planned" },
    { key: "done", value: done, label: "done" },
    { key: "to-buy", value: toBuy, label: "to buy" },
  ];

  return (
    <div className="week-card card">
      <dl className="week-card__numbers">
        {numbers.map((number) => (
          <div key={number.key} className="week-card__number">
            <dt className="week-card__label t-meta">{number.label}</dt>
            <dd
              className={`week-card__value week-card__value--${number.key} t-number`}
            >
              {number.value}
            </dd>
          </div>
        ))}
      </dl>
      {children && <ul className="week-card__rows">{children}</ul>}
    </div>
  );
}
