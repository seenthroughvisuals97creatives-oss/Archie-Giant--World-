/* ===============================================================
   THIS FILE = THE STORY: what happens, in what order, and how long.
   EDIT HERE: the SCENES list below. For each scene:
     say   = the words shown at the bottom (leave "" for none)
     zoom  = how close the camera is (1 = far away, 2 = close)
     ms    = how long the scene lasts, in milliseconds
   The picture rises out of Africa during the scene marked  rise: true.
   =============================================================== */
(function () {
  var SCENES = [
    { say: "",                                   zoom: 1.0,  ms: 2500, y: 0 },
    { say: "A world.",              zoom: 1.35, ms: 3500, y: 4 },
    { say: "",                                   zoom: 1.55, ms: 4500, y: 6, rise: true },
    { say: "I am the Birth of the Age of Love",  zoom: 1.15, ms: 5000, y: -4 }
  ];
  var camera = document.getElementById("camera"), giant = document.getElementById("giant"),
      caption = document.getElementById("caption"), replay = document.getElementById("replay"),
      skip = document.getElementById("skip");
  var timers = [], reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }

  function setCamera(zoom, y, ms) {
    camera.style.transition = "transform " + ms + "ms cubic-bezier(.45,.05,.25,1)";
    camera.style.transform = "translateY(" + y + "%) scale(" + zoom + ")";
  }
  function rise(ms) {
    giant.style.transition = "clip-path " + ms + "ms cubic-bezier(.3,.1,.2,1), opacity 600ms ease, transform " + ms + "ms cubic-bezier(.3,.1,.2,1)";
    giant.style.opacity = 1;
    giant.style.clipPath = "inset(0 0 0 0)";
    giant.style.transform = "translate(-50%, -50%)";
  }
  function showEnd() { complete(); }
  function complete() {
    clear();
    setCamera(SCENES[3].zoom, SCENES[3].y, 600);
    rise(0); giant.style.transition = "none";
    giant.style.opacity = 1; giant.style.clipPath = "inset(0 0 0 0)";
    caption.textContent = SCENES[3].say; caption.classList.add("on");
    skip.hidden = true; replay.hidden = false;
  }
  function play() {
    clear(); replay.hidden = true; skip.hidden = false;
    caption.classList.remove("on");
    giant.style.transition = "none"; giant.style.opacity = 0;
    giant.style.clipPath = "inset(100% 0 0 0)"; giant.style.transform = "translate(-50%, -44%)";
    camera.style.transition = "none"; camera.style.transform = "scale(1)";
    if (reduce) { complete(); return; }
    var t = 0;
    SCENES.forEach(function (s, i) {
      later(function () {
        setCamera(s.zoom, s.y, s.ms + 800);
        caption.classList.remove("on");
        if (s.say) later(function () { caption.textContent = s.say; caption.classList.add("on"); }, 900);
        if (s.rise) later(function () { rise(s.ms - 700); }, 500);
      }, t);
      t += s.ms;
    });
    later(function () { skip.hidden = true; replay.hidden = false; }, t);
  }
  skip.addEventListener("click", complete);
  replay.addEventListener("click", play);
  play();
})();
