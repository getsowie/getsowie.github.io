// The hero's language tabs. Moves to the next example every 5 seconds until the
// reader hovers, focuses or picks a tab, and never moves with reduced motion on.
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  var note = document.getElementById("tabnote");
  if (!tabs.length) return;
  var current = 0, timer = null, stopped = false;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(i) {
    current = i;
    tabs.forEach(function (t, j) {
      var on = j === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].classList.toggle("off", !on);
    });
    note.textContent = tabs[i].getAttribute("data-note");
  }
  function start() {
    if (still || stopped) return;
    clearInterval(timer);
    timer = setInterval(function () { show((current + 1) % tabs.length); }, 5000);
  }
  function stop() { stopped = true; clearInterval(timer); }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { stop(); show(i); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault(); stop();
      var n = (current + d + tabs.length) % tabs.length;
      show(n); tabs[n].focus();
    });
  });
  var hero = document.querySelector(".hero");
  hero.addEventListener("mouseenter", function () { clearInterval(timer); });
  hero.addEventListener("mouseleave", start);
  hero.addEventListener("focusin", function () { clearInterval(timer); });
  show(0);
  start();

  // The Anki clip plays by itself unless the reader has asked for less motion.
  var clip = document.querySelector(".anki video");
  if (clip && !still) { clip.autoplay = true; clip.play().catch(function () {}); }
})();
