import { Minus, Plus } from "lucide-react";
import Button from "../shared/Button.jsx";
import "./AmountStepper.css";

// − amount +, next to the name in the grocery sheet; never below 1
export default function AmountStepper({ amount, onChange }) {
  function decrease() {
    onChange(amount - 1);
  }

  function increase() {
    onChange(amount + 1);
  }

  return (
    <div className="amount-stepper">
      <Button
        variant="soft"
        small
        label="One less"
        disabled={amount === 1}
        onClick={decrease}
      >
        <Minus size={16} aria-hidden="true" />
      </Button>
      <span className="amount-stepper__amount t-body-strong" aria-live="polite">
        {amount}
      </span>
      <Button variant="soft" small label="One more" onClick={increase}>
        <Plus size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}
