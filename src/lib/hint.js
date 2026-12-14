// Floating hint near the bottom of the screen, only for visitors who haven't found the name yet:
// it waits until the intro demo is over, then 2 s more, and never shows if they have already
// hovered, touched or scrolled. Once shown it hides on ×, scroll or the first touch of the name.
export function startHint(el) {
  let gone = false, t = 0;
  const hide = () => {
    if (gone) return; gone = true; clearTimeout(t);
    el.style.opacity = "0"; el.style.transform = "translate(-50%, 8px)";
    setTimeout(() => (el.style.display = "none"), 200);
    off();
  };
  const show = () => { if (gone) return; el.style.opacity = "1"; el.style.transform = "translate(-50%, 0)"; };
  const onScroll = () => { if (window.scrollY > 160) hide(); };
  const onDone = () => { clearTimeout(t); t = setTimeout(show, 2000); };
  const btn = el.querySelector("button");
  const off = () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("hero:interact", hide);
    window.removeEventListener("hero:introdone", onDone);
    btn.removeEventListener("click", hide);
  };
  btn.addEventListener("click", hide);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hero:interact", hide);
  window.addEventListener("hero:introdone", onDone);
  t = setTimeout(show, 8000); // fallback if the name never starts (e.g. fonts slow to load)
  return () => { clearTimeout(t); off(); };
}
