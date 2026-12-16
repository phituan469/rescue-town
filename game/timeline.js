// A phase runs only while the page is visible. Reopening restarts that phase.
export function timeline(duration, update, complete) {
  let frame = 0,
    elapsed = 0,
    previous = null,
    ended = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = reduced ? 350 : duration;
  const visibility = () => {
    previous = null;
  };
  document.addEventListener("visibilitychange", visibility);
  const cancel = () => {
    ended = true;
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", visibility);
  };
  const finish = () => {
    if (ended) return;
    update(1);
    cancel();
    complete();
  };
  const tick = (now) => {
    if (ended) return;
    if (!document.hidden) {
      if (previous !== null) elapsed += Math.min(100, now - previous);
      previous = now;
      update(reduced ? 1 : Math.min(1, elapsed / total));
      if (elapsed >= total) {
        finish();
        return;
      }
    } else previous = null;
    frame = requestAnimationFrame(tick);
  };
  update(reduced ? 1 : 0);
  frame = requestAnimationFrame(tick);
  return { cancel, finish };
}
