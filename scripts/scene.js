/* ===============================================================
   THIS FILE = THE STORY: what happens, in what order, and how long.
   EDIT HERE: the SCENES list below, one line per screen.
     say  = words shown at the top ("" for none)
     zoom = how close the camera is. You can use a number (1 = far, 2 = close)
            or one of these smart words that fit your screen by themselves:
              "africa"  = Africa fills the screen
              "enter"   = closer still, as if entering the fire
              "hands"   = you from head to hands, large and clear (THE MAIN MOMENT)
              "full"    = the whole world and the whole giant
              "building" = close up on the building inside Africa
     The Earth spins in the first screen and stops with Africa in the middle (see GLOBE below).
     ms   = how long the screen lasts, in milliseconds
     do   = what happens (names are listed in ACTIONS below)
   =============================================================== */
(function () {
  var GOR = window.GOR;
  /* WHERE THE BUILDING TAKES THE VISITOR. Paste the Pure Love Network of States link between the quotes.
     BUILDING_IMAGE = your 3D building picture (a PNG with a see-through background). */
  var BUILDING_LINK = "https://seenthroughvisuals97creatives-oss.github.io/pure-love-network-state/";
  var BUILDING_IMAGE = "assets/building.svg";

  var SCENES = [
    { say: "",                                  zoom: 1,        ms: 6000, do: "spin"  },
    { say: "Africa.",                           zoom: "africa", ms: 4500, do: "glow"  },
    { say: "",                                  zoom: "africa", ms: 3500, do: "fire"  },
    { say: "",                                  zoom: "enter",  ms: 3200, do: "enter" },
    { say: "",                                  zoom: "hands",  ms: 6500, do: "rise"  },
    { say: "I am the Birth of the Age of Love", zoom: "hands",  ms: 4500, do: "hold"  },
    { say: "I am the Birth of the Age of Love", zoom: "full",   ms: 5500, do: "stand" },
    { say: "",                                  zoom: "building", ms: 6500, do: "dive"  },
    { say: "Enter my world.",                   zoom: "building", ms: 3000, do: "gate"  }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var camera = $("#camera"), caption = $("#caption"), replay = $("#replay"), skip = $("#skip"), fireEl = $("#fire"),
      land = $("#africa .land"), back = $("#africa .back"), front = $("#africa .front"),
      under = $("#africa .under .figure"), over = $("#africa .over"), overFig = $("#africa .over .figure");
  var bld = $("#building"), bldImg = $("#building img");
  bldImg.src = BUILDING_IMAGE;
  var timers = [], reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.45,.05,.25,1)";

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function fade(el, o, ms) { el.style.transition = "opacity " + ms + "ms ease"; el.style.opacity = o; }

  /* THE GLOBE: it spins from START to END and stops with Africa in the middle.
     lon = which longitude faces us, lat = how far it is tilted. EDIT HERE to change where it starts. */
  var GLOBE = { startLon: 235, startLat: 18, endLon: 17, endLat: 2 };
  var HOLE = { x0: 0.0825, x1: 0.8935, y0: 0.0648, y1: 0.9172 };   /* where Africa sits inside the Africa picture */
  var curLon = GLOBE.startLon, curLat = GLOBE.startLat, spinId = 0;
  var L = { aw: 0.58, ah: 0.613, left: 0.21, top: 0.21 };

  /* Places the Africa picture exactly over Africa on the globe, whatever the screen size. */
  function layout() {
    var ab = GOR.globe.africaBox(GLOBE.endLon, GLOBE.endLat);
    var projW = ab.x1 - ab.x0, cx = (ab.x0 + ab.x1) / 2, cy = (ab.y0 + ab.y1) / 2;
    L.aw = projW / (HOLE.x1 - HOLE.x0); L.ah = L.aw * 1.057;
    L.left = cx - L.aw * (HOLE.x0 + HOLE.x1) / 2; L.top = cy - L.ah * (HOLE.y0 + HOLE.y1) / 2;
    var a = $("#africa");
    a.style.left = (L.left * 100).toFixed(2) + "%"; a.style.top = (L.top * 100).toFixed(2) + "%"; a.style.width = (L.aw * 100).toFixed(2) + "%";
  }
  function spinTo(lon, lat) { curLon = lon; curLat = lat; GOR.globe.render(lon, lat); }
  function spin(ms) {
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);      /* slows down as it arrives */
      spinTo(GLOBE.startLon + (GLOBE.endLon - GLOBE.startLon) * e, GLOBE.startLat + (GLOBE.endLat - GLOBE.startLat) * e);
      if (k < 1) spinId = requestAnimationFrame(step);
    })(t0);
  }

  /* Works out the real zoom for the smart words, so it looks right on any phone or computer. */
  var scaleNow = 1;
  function baseBox() { return Math.min(innerWidth * 0.92, innerHeight * 0.78); }
  function zoomFor(z) {
    if (typeof z === "number") return { z: z, y: 0, x: 0 };
    var b = baseBox(), vw = innerWidth, vh = innerHeight, k = L.aw / 0.58;
    var cx = L.left + L.aw / 2, cy = L.top + L.ah / 2;               /* Africa's middle, as a share of the world */
    if (z === "africa") return { z: Math.min(vw * 0.82 / (L.aw * b), vh * 0.6 / (L.ah * b)), y: 0, x: 0 };
    if (z === "enter")  return { z: Math.min(vw * 1.0 / (L.aw * b), vh * 0.72 / (L.ah * b)), y: 0, x: 0 };
    if (z === "hands")  return { z: Math.min(vw * 0.9 / (0.40 * k * b), vh * 0.78 / (0.56 * k * b)), y: 0, x: 0 };
    if (z === "full")   return { z: Math.min(vw * 0.9 / (0.9 * b), vh * 0.78 / (1.35 * k * b)), y: -4, x: 0 };
    if (z === "building") {
      var zz = Math.min(6, vh * 0.5 / (0.17 * k * b), vw * 0.8 / (0.1 * k * b));
      var bx = L.left + L.aw * 0.57, by = L.top + L.ah * 0.65;
      return { z: zz, x: -(bx - 0.5) * zz * 100, y: -(by - 0.5) * zz * 100 };
    }
    return { z: 1, y: 0, x: 0 };
  }
  function cam(z, ms) {
    var f = zoomFor(z); scaleNow = f.z;
    camera.style.transition = "transform " + ms + "ms " + EASE;
    camera.style.transform = "translate(" + (f.x || 0) + "%," + f.y + "%) scale(" + f.z.toFixed(3) + ")";
  }

  /* The standing copy starts faded out below the hips (so you look like you are coming OUT of Africa),
     then the legs are revealed. cut = where the fade sits, in percent of its tall box. */
  function setCut(cut) {
    var m = cut >= 100 ? "none" : "linear-gradient(#000 " + cut + "%, transparent " + (cut + 5.5) + "%)";
    over.style.webkitMask = m; over.style.mask = m;
  }
  var cutTimer = null;
  function revealLegs(ms) {
    var t0 = performance.now(), from = 50;
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms), e = k * k * (3 - 2 * k);
      setCut(from + (110 - from) * e);
      if (k < 1) cutTimer = requestAnimationFrame(step);
    })(t0);
  }

  /* ACTIONS: what each named step does. */
  var ACTIONS = {
    spin:  function (ms) { spin(ms * 0.85); },
    world: function () {},
    glow:  function (ms) { land.classList.add("pulse"); fade(land, 1, ms * 0.6); },
    fire:  function (ms) { fade(back, 1, ms * 0.8); fade(front, 1, ms * 0.8);
                           later(function () { land.classList.remove("pulse"); fade(land, 0, 800); }, ms * 0.8); },
    enter: function (ms) { fade(fireEl, 0.85, ms * 0.8); },
    rise:  function (ms) {
      fade(fireEl, 0, ms * 0.5);
      under.style.transition = "transform " + (ms - 1300) + "ms cubic-bezier(.25,.1,.25,1)";
      under.style.transform = "translateY(0)";
      /* near the end you step forward out of the rocks: head and arms come out in front of the rim */
      later(function () { setCut(50); fade(over, 1, 1100); }, ms - 1300);
      later(function () { under.style.transition = "none"; under.style.opacity = 0; }, ms - 100);
    },
    hold:  function () {},
    dive:  function (ms) {
      fade(over, 0, 2200);                       /* the giant fades into the world as we travel into it */
      later(function () { bld.hidden = false; void bld.offsetWidth; bld.classList.add("on"); }, ms * 0.35);
    },
    gate:  function () {},
    stand: function (ms) {
      revealLegs(ms * 0.6);
      overFig.style.transition = "transform " + (ms - 500) + "ms " + EASE;
      overFig.style.transform = "translateY(4%) scale(1.04)";
    }
  };

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    cancelAnimationFrame(spinId); spinTo(GLOBE.startLon, GLOBE.startLat);
    caption.classList.remove("on"); land.classList.remove("pulse");
    bld.classList.remove("on"); bld.hidden = true;
    [land, back, front, over, fireEl].forEach(function (e) { e.style.transition = "none"; e.style.opacity = 0; });
    under.style.transition = "none"; under.style.opacity = 1; under.style.transform = "translateY(105%)"; cancelAnimationFrame(cutTimer); setCut(50);
    overFig.style.transition = "none"; overFig.style.transform = "none";
    scaleNow = 1; camera.style.transition = "none"; camera.style.transform = "scale(1)";
  }
  function complete() {
    reset();
    spinTo(GLOBE.endLon, GLOBE.endLat);
    var last = SCENES[SCENES.length - 1], f = zoomFor(last.zoom); scaleNow = f.z;
    camera.style.transform = "translate(" + (f.x || 0) + "%," + f.y + "%) scale(" + f.z.toFixed(3) + ")";
    back.style.opacity = 1; front.style.opacity = 1; over.style.opacity = 1; under.style.opacity = 0; setCut(110);
    overFig.style.transform = "translateY(4%) scale(1.04)";
    over.style.opacity = 0; bld.hidden = false; bld.classList.add("on");
    caption.textContent = last.say; caption.classList.add("on");
    skip.hidden = true; replay.hidden = false;
  }
  function play() {
    reset(); replay.hidden = true; skip.hidden = false;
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
  bld.addEventListener("click", function (e) {
    if (!BUILDING_LINK) { e.preventDefault(); caption.textContent = "The gate opens soon."; caption.classList.add("on"); return; }
    e.preventDefault(); location.href = BUILDING_LINK;
  });
  GOR.globe.init($("#globe"));
  GOR.globe.redraw = function () { GOR.globe.render(curLon, curLat); };
  layout();
  addEventListener("resize", function () { layout(); });
  skip.addEventListener("click", complete);
  replay.addEventListener("click", play);
  play();
})();
