/* Footer mark: at rest until a reader presses Play; the same button stops it
   (WCAG 2.2.2, and nothing on these pages moves by itself).
   "Reduce motion" needs no script: the page's <picture> serves the still image.
   Every visit starts at rest, so there is
   nothing to remember or store. */
(function () {
  var btn = document.querySelector(".kind-toggle");
  if (!btn) return;
  var img = document.getElementById(btn.getAttribute("aria-controls"));
  if (!img) return;
  var anim = img.getAttribute("data-anim"), still = img.getAttribute("data-still");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var playing = false;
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
