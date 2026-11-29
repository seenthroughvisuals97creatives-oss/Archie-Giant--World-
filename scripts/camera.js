// Camera transitions are CSS-driven; this file provides stage controls.
window.ArchieCamera = {
  setStage(stage) { document.querySelector("#experience").dataset.stage = String(stage); }
};
