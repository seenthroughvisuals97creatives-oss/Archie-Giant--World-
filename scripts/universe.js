/* ===============================================================
   THIS FILE = THE STARS. Small twinkling dots on a canvas.
   EDIT HERE: COUNT = how many stars. (Fewer = lighter on old phones.)
   =============================================================== */
(function () {
  var COUNT = 140;
  var c = document.getElementById("stars"), x = c.getContext("2d"), stars = [], w, h;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    w = c.width = innerWidth * d; h = c.height = innerHeight * d;
    stars = [];
    for (var i = 0; i < COUNT; i++) stars.push({ x: Math.random() * w, y: Math.random() * h,
      r: (Math.random() * 1.2 + .3) * d, p: Math.random() * 6.28, s: Math.random() * .8 + .3 });
  }
  function draw(t) {
    x.clearRect(0, 0, w, h);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], a = .35 + .65 * (.5 + .5 * Math.sin(t / 1000 * s.s + s.p));
      x.fillStyle = "rgba(255,255,255," + a.toFixed(2) + ")";
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
    }
    if (!still) requestAnimationFrame(draw);
  }
  size(); addEventListener("resize", size); requestAnimationFrame(draw);
})();
