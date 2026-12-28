/* ===============================================================
   FILE: intro.js  =  THE ENTRANCE, step by step (times are in milliseconds after the tap).
   0     the title and the glowing button fade away
   900   the curtains draw back, the valance lifts
   2400  stage lights come up and bubbles start to float
   5000  the lights and bubbles fade out, leaving black
   6800  the stars begin to shine
   9800  a small dot appears and grows into the Earth (scene.js takes over)
   10000 the entrance is removed
   EDIT HERE: change the numbers to make it quicker or slower.
   =============================================================== */
(function () {
  var GOR = window.GOR = window.GOR || {};
  var intro = document.getElementById("intro"), begin = document.getElementById("begin"), bub = document.getElementById("bubbles");
  var T = [], iv = 0, started = false;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function at(f, ms) { T.push(setTimeout(f, ms)); }
  function bubble() {
    var b = document.createElement("div"); b.className = "bubble";
    b.style.left = (Math.random() * 96) + "%"; b.style.setProperty("--size", (15 + Math.random() * 60) + "px");
    b.style.setProperty("--sway", ((Math.random() * 70 - 35) | 0) + "px"); b.style.animationDuration = (6 + Math.random() * 8) + "s";
    bub.appendChild(b); b.addEventListener("animationend", function () { b.remove(); });
  }
  function kill() { T.forEach(clearTimeout); T = []; clearInterval(iv); intro.classList.add("done"); started = true; }
  GOR.introKill = kill;
  begin.addEventListener("click", function () {
    if (started) return; started = true;
    if (reduce) { GOR.complete(); return; }
    intro.classList.add("out");
    at(function () { intro.classList.add("open"); }, 900);
    at(function () { intro.classList.add("lit"); for (var k = 0; k < 8; k++) bubble(); iv = setInterval(bubble, 420); }, 2400);
    at(function () { clearInterval(iv); intro.classList.add("dim"); }, 5000);
    at(function () { document.body.classList.add("stars"); }, 6800);
    at(function () { GOR.start(); }, 9800);
    at(function () { intro.classList.add("done"); }, 10000);
  });
})();
