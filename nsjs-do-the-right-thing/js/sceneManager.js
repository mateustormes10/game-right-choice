export function setScene(scene) {
  const root = document.getElementById('game');
  if (root) root.dataset.scene = scene;
}
