/* ===============================================================
   FILE: universe.js  =  THE LIVING STARS (behind everything).
   Stars breathe slowly (no flashing). Near stars are bigger and drift a little faster.
   Faint lines join a few bright stars into constellations, then fade. Now and then a shooting star.
   EDIT: COUNT = how many stars. Fewer = lighter on old phones.
   =============================================================== */
(function () {
  var COUNT = 170;
  var c = document.getElementById("stars"), x = c.getContext("2d"), S = [], w, h, d, nextShoot = 4000, shoot = null;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() {
    d = Math.min(window.devicePixelRatio || 1, 2);
    w = c.width = innerWidth * d; h = c.height = innerHeight * d; S = [];
    for (var i = 0; i < COUNT; i++) {
      var near = i < 45;
      S.push({ x: Math.random(), y: Math.random(), near: near, p: Math.random() * 6.3,
        r: (near ? Math.random() * 1.4 + 1 : Math.random() * .9 + .3) * d,
        v: near ? .00009 : .00003, f: near ? 1 / 1000 : 1 / 1800, c: Math.random() < .2 ? "255,230,176" : "223,233,255" });
    }
  }
  function draw(t) {
    x.clearRect(0, 0, w, h);
    var i, j, s, near = [];
    for (i = 0; i < S.length; i++) {
      s = S[i]; s.y -= s.v * 16; s.x += Math.sin(t / 9000 + s.p) * .00004; if (s.y < 0) s.y = 1;
      var a = .35 + .65 * Math.pow(Math.abs(Math.sin(t * s.f + s.p)), 1.6);
      x.fillStyle = "rgba(" + s.c + "," + a.toFixed(2) + ")";
      x.beginPath(); x.arc(s.x * w, s.y * h, s.r * (.85 + .3 * a), 0, 6.283); x.fill();
      if (s.near && s.r > 1.6 * d) { x.fillStyle = "rgba(" + s.c + "," + (a * .1).toFixed(3) + ")"; x.beginPath(); x.arc(s.x * w, s.y * h, s.r * 4, 0, 6.283); x.fill(); }
      if (s.near) near.push(s);
    }
    x.lineWidth = .7 * d;
    for (i = 0; i < near.length; i++) for (j = i + 1; j < near.length; j++) {
      var dx = (near[i].x - near[j].x) * w, dy = (near[i].y - near[j].y) * h, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < w * .22) {
        var k = Math.pow(Math.abs(Math.sin(t / 5200 + i * 1.7 + j)), 6) * .35 * (1 - dist / (w * .22));
        x.strokeStyle = "rgba(188,210,255," + k.toFixed(3) + ")";
        x.beginPath(); x.moveTo(near[i].x * w, near[i].y * h); x.lineTo(near[j].x * w, near[j].y * h); x.stroke();
      }
    }
    if (t > nextShoot && !shoot) { shoot = { x: Math.random() * w * .8 + w * .1, y: Math.random() * h * .4, t0: t }; nextShoot = t + 7000 + Math.random() * 6000; }
    if (shoot) {
      var q = (t - shoot.t0) / 1100;
      if (q > 1) shoot = null;
      else {
        var sx = shoot.x + q * w * .3, sy = shoot.y + q * h * .15, g = x.createLinearGradient(sx, sy, sx - 90 * d, sy - 45 * d);
        g.addColorStop(0, "rgba(255,255,255," + (1 - q).toFixed(2) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
        x.strokeStyle = g; x.lineWidth = 1.6 * d; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - 90 * d, sy - 45 * d); x.stroke();
      }
    }
    if (!still) requestAnimationFrame(draw);
  }
  size(); addEventListener("resize", size); requestAnimationFrame(draw);
})();
