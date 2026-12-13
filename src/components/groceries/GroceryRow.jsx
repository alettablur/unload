import { Check } from "lucide-react";
import "./GroceryRow.css";

// one grocery in the list: the tick, then the name, who added or bought it
// and "×2", all in one button that opens the grocery sheet
export default function GroceryRow({ grocery, meta, onToggle, onOpen }) {
  function toggle() {
    onToggle(grocery);
  }

  function open() {
    onOpen(grocery);
  }

  return (
    <li className="grocery-row">
      <button
        type="button"
        className="grocery-row__check"
        aria-pressed={grocery.bought}
        aria-label={`${grocery.name} bought`}
        onClick={toggle}
      >
        <span className="grocery-row__circle">
          {grocery.bought && <Check size={16} aria-hidden="true" />}
        </span>
      </button>
      <button type="button" className="grocery-row__edit" onClick={open}>
        {/* a span, not a div: a button may only hold inline content */}
        <span className="grocery-row__text">
          <span
            className={`t-body-strong ${grocery.bought ? "grocery-row__name--bought" : ""}`}
          >
            {grocery.name}
          </span>
          <span className="t-meta">{meta}</span>
        </span>
        <span className="grocery-row__amount t-chip">×{grocery.amount}</span>
      </button>
    </li>
  );
}
