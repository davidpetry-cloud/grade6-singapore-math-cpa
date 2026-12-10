/* Footer mark: lets a reader pause or play the animated sky (WCAG 2.2.2).
   "Reduce motion" needs no script: the page's <picture> serves the still image.
   Remembers nothing between visits. */
(function () {
  var btn = document.querySelector(".kind-toggle");
  if (!btn) return;
  var img = document.getElementById(btn.getAttribute("aria-controls"));
  if (!img) return;
  var anim = img.getAttribute("data-anim"), still = img.getAttribute("data-still");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var playing = true;
  function show() { btn.hidden = reduce.matches; }
  function render() {
    img.src = playing ? anim : still;
    btn.textContent = btn.getAttribute(playing ? "data-pause" : "data-play");
  }
  btn.addEventListener("click", function () { playing = !playing; render(); });
  if (reduce.addEventListener) reduce.addEventListener("change", show);
  show();
  render();
})();
