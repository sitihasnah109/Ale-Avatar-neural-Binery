(() => {
  const canvas = document.querySelector("#avatar");
  if (!canvas || !window.humanALEDesktop) return;

  let dragging = false;
  let activePointerId = null;

  // Reset pointer-follow after avatar.js target listeners have run.
  // This prevents hover-driven head motion without blocking bubbling or drag.
  window.addEventListener("pointermove", event => {
    if (event.target !== canvas) return;
    const avatar = window.humanALEAvatar;
    if (avatar) avatar.setPointer(0, 0, false, false);
  });

  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.isPrimary === false) return;
    if (event.target?.closest?.("button, input, textarea, a")) return;

    dragging = true;
    activePointerId = event.pointerId;
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    event.preventDefault();
    window.humanALEDesktop.drag("start", event.screenX, event.screenY);
  });

  window.addEventListener("pointermove", event => {
    if (!dragging || event.pointerId !== activePointerId) return;
    window.humanALEDesktop.drag("move", event.screenX, event.screenY);
  });

  const stopDragging = event => {
    if (!dragging) return;
    if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
    dragging = false;
    activePointerId = null;
    window.humanALEDesktop.drag("stop", event?.screenX ?? 0, event?.screenY ?? 0);
  };
  window.addEventListener("pointerup", stopDragging);
  window.addEventListener("pointercancel", stopDragging);
  window.addEventListener("blur", () => stopDragging());

  window.addEventListener("keydown", event => {
    if (event.ctrlKey && (event.key === "+" || event.key === "=")) {
      event.preventDefault();
      window.humanALEDesktop.resize(1);
    } else if (event.ctrlKey && event.key === "-") {
      event.preventDefault();
      window.humanALEDesktop.resize(-1);
    }
  });
})();
