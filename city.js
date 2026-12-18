/* ===============================================================
   FILE: city.js  =  THE COMMUNITY, SEEN FROM FAR (the back of the turn).
   It is drawn by code in the same pale style as your skyline picture, so nothing here is a photo.
   Your skyline picture (skyline.webp) stands in the middle; towers, trees and lights are drawn around it.
   EDIT HERE: the numbers at the top change how crowded or bright the community feels.
   =============================================================== */
(function () {
  var GOR = window.GOR = window.GOR || {};
  var S = 1.5, CW = 1400, CH = 1500, OX = 200, OY = 250;       /* canvas size and where the Africa box starts inside it */
  var FAR_TOWERS = 22, MID_TOWERS = 18, SIDE_TOWERS = 7, TREES = 16, LIGHTS = 140;
  var cv = document.getElementById("cityCanvas"), g = cv.getContext("2d");
  cv.width = CW * S; cv.height = CH * S;
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(97);

  function tower(x, base, w, h, depth, lit) {
    var top = base - h, shade = 1 - depth * .25;
    var grad = g.createLinearGradient(0, top, 0, base);
    grad.addColorStop(0, "rgb(" + (214 * shade | 0) + "," + (218 * shade | 0) + "," + (208 * shade | 0) + ")");
    grad.addColorStop(1, "rgb(" + (228 * shade | 0) + "," + (222 * shade | 0) + "," + (206 * shade | 0) + ")");
    g.fillStyle = grad; g.fillRect(x, top, w, h);
    g.fillStyle = "rgba(120,124,112," + (.28 * shade).toFixed(2) + ")"; g.fillRect(x + w * .78, top, w * .22, h);   /* shaded side */
    var cw = 11, ch = 15;
    for (var yy = top + 8; yy < base - 14; yy += ch) for (var xx = x + 6; xx < x + w * .78 - 6; xx += cw) {
      var on = R() < lit;
      g.fillStyle = on ? "rgba(236,208,140," + (.9 * shade).toFixed(2) + ")" : "rgba(176,180,168," + (.35 * shade).toFixed(2) + ")";
      g.fillRect(xx, yy, cw - 4, ch - 6);
    }
  }
  function render(img) {
    g.setTransform(S, 0, 0, S, OX * S, OY * S);
    g.clearRect(-OX, -OY, CW, CH);
    var i, rg;
    rg = g.createRadialGradient(500, 820, 40, 500, 820, 700);                      /* glow of the ground */
    rg.addColorStop(0, "rgba(255,226,150,.55)"); rg.addColorStop(.6, "rgba(255,200,110,.18)"); rg.addColorStop(1, "rgba(255,200,110,0)");
    g.fillStyle = rg; g.fillRect(-OX, -OY, CW, CH);
    rg = g.createRadialGradient(500, 520, 20, 500, 520, 520);                      /* glow of the sky */
    rg.addColorStop(0, "rgba(255,238,200,.3)"); rg.addColorStop(1, "rgba(255,238,200,0)");
    g.fillStyle = rg; g.fillRect(-OX, -OY, CW, CH);
    var x;
    for (x = -120, i = 0; i < FAR_TOWERS; i++) { var w = 40 + R() * 50; tower(x, 780, w, 120 + R() * 170, .9, .1); x += w + 6 + R() * 22; }   /* far row */
    for (x = -90, i = 0; i < MID_TOWERS; i++) { var w2 = 50 + R() * 60; tower(x, 836, w2, 90 + R() * 150, .55, .14); x += w2 + 10 + R() * 30; }  /* middle row */
    if (img) g.drawImage(img, 120, 380, 760, 591);                                /* YOUR SKYLINE PICTURE */
    var side = [-60, -150, 20, 905, 985, 1060, 1140];
    for (i = 0; i < SIDE_TOWERS; i++) { var sw = 70 + R() * 50; tower(side[i] || (900 + i * 90), 886, sw, 110 + R() * 150, .2, .16); }   /* near towers on each side */
    var ground = g.createLinearGradient(0, 880, 0, 1180);                          /* the ground in front */
    ground.addColorStop(0, "rgba(236,222,190,.95)"); ground.addColorStop(1, "rgba(236,222,190,0)");
    g.fillStyle = ground; g.fillRect(-OX, 880, CW, 300);
    for (i = 0; i < TREES; i++) {                                                  /* blossom trees along the avenue */
      var left = i % 2 === 0, tx = left ? 40 + R() * 340 : 620 + R() * 340, ty = 925 + R() * 120, tr = 16 + R() * 18;
      g.fillStyle = "rgba(205,190,160,.9)"; g.fillRect(tx - 2, ty, 4, tr * 1.6);
      g.fillStyle = "rgba(240,186,200,.9)"; g.beginPath(); g.arc(tx, ty, tr, 0, 6.283); g.fill();
      g.fillStyle = "rgba(255,224,230,.6)"; g.beginPath(); g.arc(tx - tr * .3, ty - tr * .3, tr * .5, 0, 6.283); g.fill();
    }
    for (i = 0; i < 26; i++) {                                                     /* lights along the avenue */
      var k = i / 25, ay = 892 + k * 230, spread = 30 + k * 260;
      [-1, 1].forEach(function (sd) { g.fillStyle = "rgba(255,226,150," + (.85 - k * .4).toFixed(2) + ")"; g.beginPath(); g.arc(500 + sd * spread, ay, 2 + k * 2.2, 0, 6.283); g.fill(); });
    }
    for (i = 0; i < LIGHTS; i++) {                                                 /* tiny lights scattered over the community */
      g.fillStyle = "rgba(255,222,140," + (.25 + R() * .5).toFixed(2) + ")";
      g.beginPath(); g.arc(-100 + R() * 1200, 640 + R() * 430, .8 + R() * 1.6, 0, 6.283); g.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);                                              /* the edges fade softly into the world */
    g.globalCompositeOperation = "destination-in";
    rg = g.createRadialGradient((500 + OX) * S, (760 + OY) * S, 330 * S, (500 + OX) * S, (760 + OY) * S, 700 * S);
    rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg; g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = "source-over";
    cv.style.opacity = 1;
  }
  var img = new Image();
  img.onload = function () { render(img); };
  img.onerror = function () { render(null); };
  img.src = "skyline.webp";
  GOR.city = { render: render };
})();
