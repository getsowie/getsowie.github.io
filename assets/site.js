// The hero's language tabs and the card over each example. Moves to the next example every 5 seconds until the
// reader hovers, focuses or picks a tab, and never moves with reduced motion on.
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  var note = document.getElementById("tabnote");
  if (!tabs.length) return;
  var current = 0, timer = null, stopped = false;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = document.querySelector(".stage");
  var lights = [];

  // Puts each card under its sentence, lined up with the highlighted word as the
  // extension does, and leaves room below the stage for the card that reaches furthest.
  function place() {
    var room = 0;
    panels.forEach(function (panel) {
      var word = panel.querySelector(".hl").getClientRects()[0];
      var line = panel.querySelector(".article").getBoundingClientRect();
      var pop = panel.querySelector(".pop");
      var box = panel.getBoundingClientRect();
      if (!word) return;
      var left = Math.max(12, Math.min(word.left - box.left - 18, box.width - pop.offsetWidth - 28));
      pop.style.left = left + "px";
      pop.style.top = (line.bottom - box.top + 10) + "px";
      room = Math.max(room, pop.offsetTop + pop.offsetHeight - panel.offsetHeight);
    });
    stage.style.paddingBottom = Math.max(0, room + 12) + "px";
  }

  // Shows example i: the word is highlighted, then the card comes in.
  function show(i) {
    current = i;
    if (voice) { voice.pause(); playing.removeAttribute("data-state"); voice = playing = null; }
    lights.forEach(clearTimeout);
    tabs.forEach(function (t, j) {
      var on = j === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].classList.toggle("off", !on);
      if (!on) panels[j].classList.remove("lit", "shown");
    });
    note.textContent = tabs[i].getAttribute("data-note");
    var panel = panels[i], card = panel.querySelector(".sw-card");
    panel.classList.remove("lit", "shown");
    card.classList.remove("sw-card--enter");
    if (still) { panel.classList.add("lit", "shown"); return; }
    lights = [
      setTimeout(function () { panel.classList.add("lit"); }, 250),
      setTimeout(function () { void card.offsetWidth; card.classList.add("sw-card--enter"); panel.classList.add("shown"); }, 750),
    ];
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
  place();
  show(0);
  start();
  window.addEventListener("resize", place);
  if (document.fonts) document.fonts.ready.then(place);

  // The speaker on each card plays that word's recording, made by Sowie's server.
  var voice = null, playing = null;
  Array.prototype.forEach.call(document.querySelectorAll(".sw-audio[data-src]"), function (button) {
    button.addEventListener("click", function () {
      if (voice) { voice.pause(); playing.removeAttribute("data-state"); }
      if (playing === button) { voice = playing = null; return; }
      voice = new Audio(button.getAttribute("data-src"));
      playing = button;
      button.setAttribute("data-state", "playing");
      var done = function () { if (playing === button) { button.removeAttribute("data-state"); voice = playing = null; } };
      voice.addEventListener("ended", done);
      voice.addEventListener("error", done);
      voice.play().catch(done);
      stop();
    });
  });

  // The Anki clip plays by itself unless the reader has asked for less motion.
  var clip = document.querySelector(".anki video");
  if (clip && !still) { clip.autoplay = true; clip.play().catch(function () {}); }
})();
