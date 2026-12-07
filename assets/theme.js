// Marks the page as running scripts, and sets data-theme from the reader's system
// setting, which tokens.css and card.css read.
(function () {
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  document.documentElement.classList.add("js");
  function apply() { document.documentElement.setAttribute("data-theme", dark.matches ? "dark" : "light"); }
  apply();
  if (dark.addEventListener) dark.addEventListener("change", apply);
})();
