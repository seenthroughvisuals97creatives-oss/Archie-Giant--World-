(() => {
  const experience = document.querySelector("#experience");
  const next = document.querySelector("#next");
  const enter = document.querySelector("#enter");
  const building = document.querySelector("#building");
  const eyebrow = document.querySelector("#eyebrow");
  const headline = document.querySelector("#headline");
  const description = document.querySelector("#description");
  const hint = document.querySelector("#hint");
  let stage = 0;
  function render(){
    window.ArchieCamera.setStage(stage);
    const scene = window.ArchieTransition.scenes[stage];
    eyebrow.textContent = scene.eyebrow;
    headline.textContent = scene.title;
    description.textContent = scene.description;
    next.textContent = scene.button;
    next.hidden = stage >= 3;
    enter.hidden = stage !== 3;
    hint.textContent = stage === 3 ? "Click the building to enter its gate." : "Move through the scenes at your own pace.";
  }
  next.addEventListener("click", () => { stage = Math.min(3, stage + 1); render(); });
  function enterBuilding(){
    const url = window.ArchieBuilding.entranceURL;
    if (!url || url.includes("PASTE-YOUR")) {
      alert("Add the exact URL of your building entrance page in scripts/building.js first.");
      return;
    }
    window.location.href = url;
  }
  enter.addEventListener("click", enterBuilding);
  building.addEventListener("click", enterBuilding);
  render();
})();
