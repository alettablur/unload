import { useEffect, useState } from "react";
import { setDone, undoDone } from "../services/taskService.js";

// ticking a task off, with the 5-second Undo (NFR5), for Tasks and for Home.
// reload: what the page does after a tick or an Undo, to show the change.
// A page can show its own messages with setToast({ message }) too.
export default function useTickWithUndo(household, reload) {
  // the message at the bottom, or null. After a tick it also has { task, copyId }
  // for the Undo; any other message is only { message }. One toast at a time.
  const [toast, setToast] = useState(null);
  const [tickError, setTickError] = useState(""); // a tick or an Undo that could not be saved

  // every toast stays for 5 seconds
  useEffect(() => {
    if (!toast) return;

    function hideToast() {
      setToast(null);
    }

    const timer = setTimeout(hideToast, 5000);
    // a new toast (or Undo) before the 5 s are up: stop the old timer first
    return () => clearTimeout(timer);
  }, [toast]);

  async function tick(task) {
    try {
      setTickError("");
      // setDone returns next week's copy of a weekly task, or null
      const copy = await setDone(household, task, true);
      setToast({
        // the whole toast is bold, so quotes mark where a long title ends
        message: `“${task.title}” · done`,
        task,
        copyId: copy ? copy.id : null,
      });
      await reload();
    } catch (error) {
      setTickError(error.message);
    }
  }

  async function undo() {
    const { task, copyId } = toast;
    setToast(null);
    try {
      setTickError("");
      await undoDone(task.id, copyId);
      await reload();
    } catch (error) {
      setTickError(error.message);
    }
  }

  return { toast, setToast, tickError, tick, undo };
}
