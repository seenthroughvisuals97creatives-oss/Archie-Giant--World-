/* ===============================================================
   FILE: scene.js  =  THE STORY: what happens, in what order, and how long.
   (The entrance with curtains is in intro.js. This starts when the Earth comes into view.)

   SCENES = one line per screen.
     say  = words at the top ("" for none)
     zoom = how close the camera is: a number, or a word:
              "africa" = Africa fills the screen     "stand" = you, standing, and Africa under you
              "city"   = the whole community          "gate"  = the entrance, close up
     ms   = how long the screen lasts
     do   = what happens (see ACTIONS)
   Nothing flashes. Every light fades in and out slowly.
   =============================================================== */
(function () {
  var GOR = window.GOR = window.GOR || {};

  /* THE PICTURES OF YOU COMING OUT: frame-0 = Africa empty, then frame-1 ... frame-4 (hands on the rocks); the full figure then takes over at the same line. */
  var FRAME_COUNT = 5, FRAMES = [];
  for (var n = 0; n < FRAME_COUNT; n++) FRAMES.push("frame-" + n + ".webp");
  var FRAME_FADE = 1100;

  /* WHERE THE GATE GOES */
  var GATE_LINK = "https://seenthroughvisuals97creatives-oss.github.io/pure-love-network-state/";

  /* YOU, FLOATING UP OUT OF AFRICA, then standing INSIDE it.
     W = how wide you are (percent of the Africa picture). CX = where you stand across it. FEET = how far down your feet land.
     START_* = where you begin (matching your arms-down picture): START_WAIST = how far down your waist is, START_SCALE = size, START_CX = across. */
  var FIG = { W: 46, CX: 58, FEET: 46.4 };   /* measured from your white-background picture */
  var START = { WAIST: 52, SCALE: 1.43, CX: 52 };   /* matches your hands-on-the-rocks picture: you start at the same line you finally stand on */
  var WATERLINE = 48;      /* the opening hides whatever is still below this line (percent of the Africa picture) while you rise */
  var FIG_ASPECT = 1517 / 504;
  /* WHERE THE COMMUNITY SITS ON THE MAP (Nigeria) as a fraction of the Africa picture, and how small it is there */
  var NIG = { x: 0.382, y: 0.36 }, CITY_S = 0.2, GATE_C = { x: 0.498, y: 0.797 };
  var RISE_PT = { x: 0.52, y: 0.49 };   /* the opening you rise from */

  var SCENES = [
    { say: "",        zoom: 1,        ms: 6500,  do: "spin"  },
    { say: "Africa.", zoom: "africa", ms: 3800,  do: "glow"  },
    { say: "",        zoom: "africa", ms: 3000,  do: "fire"  },
    { say: "",        zoom: "africa", ms: 2000,  do: "enter" },
    { say: "",        zoom: "africa", ms: 9000,  do: "rise"  },
    { say: "",        zoom: "stand",  ms: 7000,  do: "float" },
    { say: "",        zoom: "stand",  ms: 4200,  do: "names" },
    { say: "",        zoom: "stand",  ms: 3200,  do: "turn"  },
    { say: "",        zoom: "city",   ms: 5200,  do: "dive"  },
    { say: "",        zoom: "gate",   ms: 4500,  do: "push"  },
    { say: "Enter my world.", zoom: "gate", ms: 2500, do: "gate" }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var camera = $("#camera"), world = $("#world"), flip = $("#flip"), africa = $("#africa"), land = $("#africa .land"),
      over = $("#africa .over"), backland = $("#back .backland"), fig = $("#africa .figure"), caption = $("#caption"), names = $("#names"),
      replay = $("#replay"), skip = $("#skip"), fireEl = $("#fire"), glow = $("#glow"), gate = $("#gate"), city = $("#city"), cityCanvas = $("#cityCanvas"),
      dust = $("#dust"), dx = dust.getContext("2d");
  var intro = $("#intro");

  var frames = FRAMES.map(function (src) {
    var im = new Image(); im.className = "frame"; im.alt = ""; im.decoding = "async"; im.src = src;
    if (/frame-5/.test(src)) { im.style.height = (1257 / 1057 * 100) + "%"; im.style.top = (-80 / 1057 * 100) + "%"; }   /* this picture is taller than Africa */
    africa.insertBefore(im, over); return im;
  });
  [].forEach.call(document.querySelectorAll("#africa img"), function (im) { im.addEventListener("error", function () { im.style.visibility = "hidden"; }); });

  var timers = [], reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.45,.05,.25,1)";
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function fade(el, o, ms) { el.style.transition = "opacity " + ms + "ms ease"; el.style.opacity = o; }

  var GLOBE = { startLon: 235, startLat: 18, endLon: 17, endLat: 2 };
  var HOLE = { x0: 0.0825, x1: 0.8935, y0: 0.0648, y1: 0.9172 };
  var curLon = GLOBE.startLon, curLat = GLOBE.startLat, spinId = 0;
  var L = { aw: 0.58, ah: 0.613, left: 0.21, top: 0.21 };

  function layout() {
    var ab = GOR.globe.africaBox(GLOBE.endLon, GLOBE.endLat);
    var projW = ab.x1 - ab.x0, cx = (ab.x0 + ab.x1) / 2, cy = (ab.y0 + ab.y1) / 2;
    L.aw = projW / (HOLE.x1 - HOLE.x0); L.ah = L.aw * 1.057;
    L.left = cx - L.aw * (HOLE.x0 + HOLE.x1) / 2; L.top = cy - L.ah * (HOLE.y0 + HOLE.y1) / 2;
    flip.style.left = (L.left * 100).toFixed(2) + "%"; flip.style.top = (L.top * 100).toFixed(2) + "%"; flip.style.width = (L.aw * 100).toFixed(2) + "%";
  }
  /* places you inside the big invisible window around Africa */
  var figH = FIG.W / 100 * FIG_ASPECT / 1.057 * 100;           /* your height as a percent of the Africa picture's height */
  var figTop = FIG.FEET - figH;
  function placeFigure() {
    fig.style.width = (FIG.W / 2) + "%";
    fig.style.left = ((FIG.CX - FIG.W / 2 + 50) / 2) + "%";
    fig.style.top = ((figTop + 150) / 2.5) + "%";
  }
  function startTransform() {
    var waistFinal = figTop + 0.45 * figH;
    var dy = (START.WAIST - waistFinal) / figH * 100, dxp = (START.CX - FIG.CX) / FIG.W * 100;
    return "translate(" + dxp.toFixed(2) + "%," + dy.toFixed(2) + "%) scale(" + START.SCALE + ")";
  }
  function setLine(yBox) {
    var y = (yBox + 150) / 2.5;
    var m = yBox >= 150 ? "none" : "linear-gradient(to bottom, #000 " + y + "%, transparent " + (y + 2.5) + "%)";
    over.style.webkitMask = m; over.style.mask = m;
  }

  function spinTo(lon, lat) { curLon = lon; curLat = lat; GOR.globe.render(lon, lat); }
  function spin(ms) {
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      spinTo(GLOBE.startLon + (GLOBE.endLon - GLOBE.startLon) * e, GLOBE.startLat + (GLOBE.endLat - GLOBE.startLat) * e);
      if (k < 1) spinId = requestAnimationFrame(step);
    })(t0);
  }

  function baseBox() { return Math.min(innerWidth * 0.92, innerHeight * 0.78); }
  function zoomFor(z) {
    if (typeof z === "number") return { z: z, y: 0, x: 0 };
    var b = baseBox(), vw = innerWidth, vh = innerHeight;
    var zAfrica = Math.min(vw * 0.82 / (L.aw * b), vh * 0.6 / (L.ah * b));
    if (z === "africa") return { z: zAfrica, y: 0, x: 0 };
    if (z === "stand") {
      var top = L.top + (figTop / 100) * L.ah - 0.36 * L.ah, bot = L.top + L.ah, rh = bot - top, cy = (top + bot) / 2;
      var z2 = Math.min(vh * 0.8 / (rh * b), vw * 0.95 / (L.aw * b));
      return { z: z2, x: 0, y: -(cy - 0.5) * z2 * 100 };
    }
    if (z === "city") {   /* zoomed into Africa at Nigeria: the community fills the screen */
      var z3 = zAfrica * 1.05 / CITY_S, cx3 = L.left + L.aw * NIG.x, cy3 = L.top + L.ah * (NIG.y + (0.6 - GATE_C.y) * CITY_S);
      return { z: z3, x: -(cx3 - 0.5) * z3 * 100, y: -(cy3 - 0.5) * z3 * 100 };
    }
    if (z === "gate") {
      var zz = Math.min(4.0, vw * 0.38 / (0.106 * L.aw * b)) / CITY_S;
      var bx = L.left + L.aw * NIG.x, by = L.top + L.ah * NIG.y;
      return { z: zz, x: -(bx - 0.5) * zz * 100, y: -(by - 0.5) * zz * 100 };
    }
    return { z: 1, y: 0, x: 0 };
  }
  function place(f, ms) {
    camera.style.transition = ms ? "transform " + ms + "ms " + EASE : "none";
    camera.style.transform = "translate(" + (f.x || 0) + "%," + f.y + "%) scale(" + f.z.toFixed(3) + ")";
  }
  function cam(z, ms) { place(zoomFor(z), ms); }

  /* gold dust that drifts up around you while you rise */
  var P = [], dustOn = false, dustId = 0, DP = RISE_PT;
  function dustSize() { dust.width = innerWidth; dust.height = innerHeight; }
  function dustStep() {
    dx.clearRect(0, 0, dust.width, dust.height);
    var r = flip.getBoundingClientRect(), i;
    if (dustOn) for (i = 0; i < 2; i++) P.push({ x: r.left + r.width * (DP.x - .07 + Math.random() * .14), y: r.top + r.height * (DP.y - .03 + Math.random() * .06), v: 18 + Math.random() * 40, s: 1 + Math.random() * 2.2, a: 0, life: 0, max: 2800 + Math.random() * 2200 });
    for (i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.life += 16; p.y -= p.v / 60; p.x += Math.sin(p.life / 600 + i) * .2;
      var k = p.life / p.max; if (k >= 1) { P.splice(i, 1); continue; }
      dx.fillStyle = "rgba(255,214,130," + (Math.sin(k * 3.14159) * .7).toFixed(2) + ")"; dx.beginPath(); dx.arc(p.x, p.y, p.s, 0, 6.283); dx.fill();
    }
    if (dustOn || P.length) dustId = requestAnimationFrame(dustStep);
  }
  function startDust() { if (reduce) return; dustSize(); dustOn = true; cancelAnimationFrame(dustId); dustStep(); }
  function stopDust() { dustOn = false; }

  var ACTIONS = {
    spin: function (ms) { fade(world, 1, 900); spin(ms * 0.85); },
    glow: function (ms) { land.classList.add("pulse"); fade(land, 1, ms * 0.6); },
    fire: function (ms) { fade(frames[0], 1, ms * 0.8); later(function () { land.classList.remove("pulse"); fade(land, 0, 800); }, ms * 0.8); },
    enter: function (ms) { fade(fireEl, 0.85, ms * 0.8); },
    rise: function (ms) {
      fade(fireEl, 0, ms * 0.3); DP = RISE_PT; later(startDust, 1500);
      var n = frames.length - 1, step = (ms - FRAME_FADE - 300) / Math.max(1, n - 1);
      for (var i = 1; i <= n; i++) (function (i) { later(function () { fade(frames[i], 1, FRAME_FADE); }, 200 + (i - 1) * step); })(i);
    },
    /* THE FLOAT: you lift out of the opening. The edge of Africa hides what is still below it, so your feet come last. */
    float: function (ms) {
      placeFigure();
      fig.style.transition = "none"; fig.style.transform = startTransform(); void fig.offsetWidth;
      setLine(WATERLINE); over.style.transition = "opacity 350ms ease"; over.style.opacity = 1;
      glow.style.transition = "opacity 2400ms ease"; glow.style.opacity = .35; later(function () { glow.style.transition = "opacity 3000ms ease"; glow.style.opacity = 0; }, 2400);
      later(function () { for (var i = 1; i < frames.length; i++) fade(frames[i], 0, 450); }, 380);   /* quick hand-over, so there is only one head */
      later(function () { fig.style.transition = "transform " + (ms - 1700) + "ms cubic-bezier(.45,.05,.2,1)"; fig.style.transform = "none"; }, 900);
      later(function () { DP = { x: FIG.CX / 100, y: FIG.FEET / 100 + .02 }; }, ms - 3800);   /* sparkles now rise from the spot where you stand */
      later(function () { setLine(200); }, ms - 600);
    },
    names: function () { names.classList.add("on"); later(stopDust, 2500); },
    /* THE TURN: you, Africa and the names turn over together like a page. The back is Africa seen from far, with the building small at Nigeria. */
    turn: function (ms) {
      names.style.transition = "opacity 1000ms ease"; names.classList.remove("on");
      var half = (ms - 200) / 2, pg = [$("#sky"), $("#stars"), $("#stage")];
      function pageTo(deg, dur, ease) { pg.forEach(function (e) { e.style.transition = "transform " + dur + "ms " + ease + ", opacity 3s ease"; e.style.transform = "perspective(1400px) rotateY(" + deg + "deg)"; }); }
      pageTo(-90, half, "cubic-bezier(.5,0,.9,.6)");                    /* the whole page, stars and all, turns edge-on */
      later(function () {
        pg.forEach(function (e) { e.style.transition = "none"; e.style.transform = "perspective(1400px) rotateY(90deg)"; });
        [].forEach.call(world.querySelectorAll(".globe,.atmosphere,#globe"), function (e) { e.style.transition = "none"; e.style.opacity = 0; });   /* the new side has its own open sky: no Earth dots */
        flip.style.transition = "none"; flip.style.transform = "rotateY(180deg)";   /* behind the edge, the page becomes the other side */
        void flip.offsetWidth;
        pageTo(0, half, "cubic-bezier(.1,.4,.5,1)");
      }, half);
      later(function () { pg.forEach(function (e) { e.style.transition = ""; e.style.transform = ""; }); city.classList.add("live"); }, ms - 100);
    },
    /* THE DIVE: the camera falls into Africa toward the building; the map fades, the community stays. */
    dive: function (ms) {
      later(function () { backland.style.transition = "opacity 2600ms ease"; backland.style.opacity = 0; }, 1200);
      later(function () { [].forEach.call(world.querySelectorAll(".globe,.atmosphere,#globe"), function (e) { e.style.transition = "opacity 2600ms ease"; e.style.opacity = 0; }); }, 1400);
      later(function () { gate.classList.add("on"); }, ms - 600);
    },
    push: function () {},
    gate: function () {}
  };

  function reset() {
    timers.forEach(clearTimeout); timers = []; stopDust(); P = [];
    cancelAnimationFrame(spinId); spinTo(GLOBE.startLon, GLOBE.startLat);
    caption.classList.remove("on"); names.classList.remove("on"); land.classList.remove("pulse");
    gate.classList.remove("on"); city.classList.remove("live"); backland.style.transition = "none"; backland.style.opacity = 1; [].forEach.call(world.querySelectorAll(".globe,.atmosphere,#globe"), function (e) { e.style.transition = "none"; e.style.opacity = 1; });
    flip.style.transition = "none"; flip.style.transform = "none";
    ["#sky", "#stars", "#stage"].forEach(function (q) { var e = $(q); e.style.transition = ""; e.style.transform = ""; });
    frames.concat([land, over, fireEl, glow, world]).forEach(function (e) { e.style.transition = "none"; e.style.opacity = 0; });
    fig.style.transition = "none"; fig.style.transform = "none"; setLine(200); placeFigure();
    place({ z: 0.03, x: 0, y: 0 }, 0);
  }
  function complete() {
    if (GOR.introKill) GOR.introKill();
    reset();
    spinTo(GLOBE.endLon, GLOBE.endLat);
    world.style.opacity = 1;
    backland.style.opacity = 0; flip.style.transform = "rotateY(180deg)"; city.classList.add("live"); [].forEach.call(world.querySelectorAll(".globe,.atmosphere,#globe"), function (e) { e.style.opacity = 0; }); document.body.classList.add("stars");
    place(zoomFor("gate"), 0);
    gate.classList.add("on"); city.classList.add("live");
    caption.textContent = "Enter my world."; caption.classList.add("on");
    skip.hidden = true; replay.hidden = false;
  }
  function play() {
    reset(); replay.hidden = true;
    if (reduce) { complete(); return; }
    var t = 0;
    SCENES.forEach(function (s) {
      later(function () {
        cam(s.zoom, s.ms + 600);
        if (!s.say) caption.classList.remove("on");
        else if (caption.textContent !== s.say) { caption.classList.remove("on"); later(function () { caption.textContent = s.say; caption.classList.add("on"); }, 1000); }
        ACTIONS[s.do](s.ms);
      }, t);
      t += s.ms;
    });
    later(function () { skip.hidden = true; replay.hidden = false; }, t);
  }

  gate.addEventListener("click", function (e) {
    e.preventDefault();
    if (!GATE_LINK) { caption.textContent = "The gate opens soon."; caption.classList.add("on"); return; }
    location.href = GATE_LINK;
  });
  GOR.globe.init($("#globe"));
  GOR.globe.redraw = function () { GOR.globe.render(curLon, curLat); };
  layout(); addEventListener("resize", function () { layout(); dustSize(); });
  skip.addEventListener("click", complete);
  replay.addEventListener("click", function () { location.reload(); });
  GOR.start = play; GOR.complete = complete;
  reset();
})();
