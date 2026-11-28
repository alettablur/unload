import Button from "../shared/Button.jsx";
import "./DuplicateNotice.css";

// the name typed is still to buy. When adding, "Set to …" adds the amount to
// that row instead of making a second one; when editing (no onMerge) it only warns
export default function DuplicateNotice({
  duplicate,
  addedByName,
  amount,
  disabled,
  onMerge,
}) {
  return (
    <div className="duplicate-notice t-meta">
      <span>
        <strong className="duplicate-notice__title">Already on the list</strong>{" "}
        · added by {addedByName}
      </span>
      {onMerge && (
        <Button variant="secondary" small disabled={disabled} onClick={onMerge}>
          Set to {duplicate.amount + amount}
        </Button>
      )}
    </div>
  );
}
