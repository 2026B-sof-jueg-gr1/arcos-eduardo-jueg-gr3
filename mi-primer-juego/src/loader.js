// Use the bundled engine so an offline play session never waits for a CDN.
const engine = document.createElement("script");
engine.src = "./assets/vendor/phaser.min.js";
function fail(error) {
  console.error(error);
  document.querySelector("#modal-title").textContent = "No se pudo iniciar";
  document.querySelector("#modal-copy").textContent =
    "Comprueba los archivos del juego y vuelve a intentarlo.";
  const primary = document.querySelector("#primary");
  primary.textContent = "Recargar";
  primary.onclick = () => location.reload();
}
engine.onerror = fail;
engine.onload = () => import("./game.js").catch(fail);
document.head.append(engine);
