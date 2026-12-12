/* ===============================================================
   THIS FILE = THE STORY: what happens, in what order, and how long.

   1) FRAMES  = the pictures of you coming out of Africa, in order.
      Frame 0 is Africa EMPTY. The next ones show you rising, one pose each.
      To use your own pictures, put them in  and list them here.
      RULE: every picture must have the SAME size and Africa in the SAME place,
      with a see-through background. Only your pose changes.

   2) SCENES  = one line per screen of the story.
        say  = words shown at the top ("" for none)
        zoom = how close the camera is. A number (1 = far, 2 = close) or a smart word:
                 "africa"   = Africa fills the screen
                 "hands"    = you from head to hands, large and clear (THE MAIN MOMENT)
                 "full"     = the whole world and the whole giant
                 "building" = close up on the building on the map
        ms   = how long the screen lasts, in milliseconds
        do   = what happens (names are listed in ACTIONS below)
   =============================================================== */
(function () {
  var GOR = window.GOR;

  /* The pictures: frame-0 is Africa empty, then frame-1, frame-2 ... you rising, up to the last one (chest and shoulders).
     If you make your own set, change FRAME_COUNT to the number of pictures including frame-0. */
  var FRAME_COUNT = 6;
  var FRAMES = [];
  for (var n = 0; n < FRAME_COUNT; n++) FRAMES.push("frame-" + n + ".webp");
  var FRAME_FADE = 1100;   /* how long each picture takes to melt into the next (milliseconds) */

  /* WHERE THE BUILDING TAKES THE VISITOR. */
  var BUILDING_LINK = "https://seenthroughvisuals97creatives-oss.github.io/pure-love-network-state/";
  var BUILDING_IMAGE = "building.png";
  /* WHERE THE BUILDING STANDS ON THE MAP (share of the Africa picture). This is Nigeria. */
  var BUILDING_AT = { x: 0.383, y: 0.42, width: 0.17 };

  var SCENES = [
    { say: "",                                  zoom: 1,        ms: 6000, do: "spin"  },
    { say: "Africa.",                           zoom: "africa", ms: 4500, do: "glow"  },
    { say: "",                                  zoom: "africa", ms: 3500, do: "fire"  },
    { say: "",                                  zoom: "africa", ms: 2500, do: "enter" },
    { say: "",                                  zoom: "africa", ms: 10000, do: "rise"  },
    { say: "I am the Birth of the Age of Love", zoom: "stand",  ms: 6500, do: "stand" },
    { say: "I am the Birth of the Age of Love", zoom: "stand",  ms: 2500, do: "hold"  },
    { say: "",                                  zoom: "building", ms: 6500, do: "dive" },
    { say: "Enter my world.",                   zoom: "building", ms: 3000, do: "gate" }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var camera = $("#camera"), caption = $("#caption"), replay = $("#replay"), skip = $("#skip"), fireEl = $("#fire"),
      africa = $("#africa"), land = $("#africa .land"), over = $("#africa .over"), overFig = $("#africa .over .figure"),
      bld = $("#building"), bldImg = $("#building img");
  bldImg.src = BUILDING_IMAGE;
  bld.style.left = (BUILDING_AT.x * 100) + "%"; bld.style.top = (BUILDING_AT.y * 100) + "%"; bld.style.width = (BUILDING_AT.width * 100) + "%";

  /* build the picture stack */
  var frames = FRAMES.map(function (src) {
    var im = new Image(); im.className = "layer frame"; im.alt = ""; im.decoding = "async"; im.src = src;
    /* the last picture is taller than Africa (head above, hands below), so it gets extra room */
    if (/frame-5/.test(src)) { im.style.height = (1257/1057*100) + "%"; im.style.top = (-80/1057*100) + "%"; im.style.bottom = "auto"; }
    africa.insertBefore(im, bld); return im;
  });

  /* if a picture file is missing on the site, hide it quietly instead of showing a broken-picture box */
  [].forEach.call(africa.querySelectorAll("img"), function (im) { im.addEventListener("error", function () { im.style.visibility = "hidden"; }); });

  var timers = [], reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.45,.05,.25,1)";
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function fade(el, o, ms) { el.style.transition = "opacity " + ms + "ms ease"; el.style.opacity = o; }

  /* THE GLOBE: it spins from START to END and stops with Africa in the middle. */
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
    africa.style.left = (L.left * 100).toFixed(2) + "%"; africa.style.top = (L.top * 100).toFixed(2) + "%"; africa.style.width = (L.aw * 100).toFixed(2) + "%";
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
  function baseBox() { return Math.min(innerWidth * 0.92, innerHeight * 0.78); }
  function zoomFor(z) {
    if (typeof z === "number") return { z: z, y: 0, x: 0 };
    var b = baseBox(), vw = innerWidth, vh = innerHeight, k = L.aw / 0.58;
    if (z === "africa") return { z: Math.min(vw * 0.82 / (L.aw * b), vh * 0.6 / (L.ah * b)), y: 0, x: 0 };
    if (z === "hands")  return { z: Math.min(vw * 0.9 / (0.40 * k * b), vh * 0.78 / (0.56 * k * b)), y: 0, x: 0 };
    if (z === "full")   return { z: Math.min(vw * 0.9 / (0.9 * b), vh * 0.78 / (1.35 * k * b)), y: -4, x: 0 };
    if (z === "stand") {                       /* you, standing with your feet in Africa, and Africa under you */
      var top = L.top - 0.42 * L.ah, bot = L.top + L.ah, rh = bot - top, cy = (top + bot) / 2;
      var z2 = Math.min(vh * 0.82 / (rh * b), vw * 0.95 / (L.aw * b));
      return { z: z2, x: 0, y: -(cy - 0.5) * z2 * 100 };
    }
    if (z === "building") {
      var bw = BUILDING_AT.width * L.aw, bh = bw * 1.29;               /* the building's size as a share of the world */
      var zz = Math.min(4.5, vh * 0.62 / (bh * b), vw * 0.85 / (bw * b));
      var bx = L.left + L.aw * BUILDING_AT.x, by = L.top + L.ah * BUILDING_AT.y - bh / 2;
      return { z: zz, x: -(bx - 0.5) * zz * 100, y: -(by - 0.5) * zz * 100 };
    }
    return { z: 1, y: 0, x: 0 };
  }
  function place(f, ms) {
    var t = "translate(" + (f.x || 0) + "%," + f.y + "%) scale(" + f.z.toFixed(3) + ")";
    camera.style.transition = ms ? "transform " + ms + "ms " + EASE : "none";
    camera.style.transform = t;
  }
  function cam(z, ms) { place(zoomFor(z), ms); }

  /* You are revealed from your FEET UP, as if stepping up out of Africa. p = how far up the reveal has got (percent). */
  function setWipe(pc) {
    var m = pc >= 100 ? "none" : "linear-gradient(to top, #000 " + pc + "%, transparent " + (pc + 12) + "%)";
    over.style.webkitMask = m; over.style.mask = m;
  }
  var cutTimer = 0;
  function wipeUp(ms) {
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms), e = k * k * (3 - 2 * k);
      setWipe(-12 + 112 * e);
      if (k < 1) cutTimer = requestAnimationFrame(step);
    })(t0);
  }

  /* ACTIONS: what each named step does. */
  var ACTIONS = {
    spin:  function (ms) { spin(ms * 0.85); },
    glow:  function (ms) { land.classList.add("pulse"); fade(land, 1, ms * 0.6); },
    fire:  function (ms) { fade(frames[0], 1, ms * 0.8);
                           later(function () { land.classList.remove("pulse"); fade(land, 0, 800); }, ms * 0.8); },
    enter: function (ms) { fade(fireEl, 0.85, ms * 0.8); },
    rise:  function (ms) {
      fade(fireEl, 0, ms * 0.3);
      /* each picture melts into the next, so you rise out of Africa step by step */
      var n = frames.length - 1, step = (ms - FRAME_FADE - 300) / Math.max(1, n - 1);
      for (var i = 1; i <= n; i++) (function (i) { later(function () { fade(frames[i], 1, FRAME_FADE); }, 200 + (i - 1) * step); })(i);
    },
    hold:  function () {},
    stand: function (ms) {
      /* the stills dissolve, and you step up out of the opening, feet first */
      for (var i = frames.length - 1; i >= 1; i--) fade(frames[i], 0, 1600);
      setWipe(-12); fade(over, 1, 300);
      later(function () { wipeUp(ms * 0.62); }, 700);
    },
    dive:  function (ms) {
      fade(over, 0, 2200);                                  /* the giant fades into the world as we travel into it */
      for (var i = frames.length - 1; i >= 1; i--) fade(frames[i], 0, 2000);
      later(function () { bld.hidden = false; void bld.offsetWidth; bld.classList.add("on"); }, ms * 0.35);
    },
    gate:  function () {}
  };

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    cancelAnimationFrame(spinId); cancelAnimationFrame(cutTimer); spinTo(GLOBE.startLon, GLOBE.startLat);
    caption.classList.remove("on"); land.classList.remove("pulse");
    bld.classList.remove("on"); bld.hidden = true;
    frames.concat([land, over, fireEl]).forEach(function (e) { e.style.transition = "none"; e.style.opacity = 0; });
    setWipe(-12);
    place({ z: 1, x: 0, y: 0 }, 0);
  }
  function complete() {
    reset();
    spinTo(GLOBE.endLon, GLOBE.endLat);
    var last = SCENES[SCENES.length - 1];
    place(zoomFor(last.zoom), 0);
    frames[0].style.opacity = 1; bld.hidden = false; bld.classList.add("on");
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
    e.preventDefault();
    if (!BUILDING_LINK) { caption.textContent = "The gate opens soon."; caption.classList.add("on"); return; }
    location.href = BUILDING_LINK;
  });
  GOR.globe.init($("#globe"));
  GOR.globe.redraw = function () { GOR.globe.render(curLon, curLat); };
  layout();
  addEventListener("resize", layout);
  skip.addEventListener("click", complete);
  replay.addEventListener("click", play);
  play();
})();
