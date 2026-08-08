const clockEl = document.getElementById("clock");
const greetEl = document.getElementById("greeting");
const pad = (n) => String(n).padStart(2, "0");

function tick() {
  const now = new Date();
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const h = now.getHours();
  greetEl.textContent =
    h < 5
      ? "QUIET HOURS"
      : h < 12
        ? "GOOD MORNING"
        : h < 18
          ? "GOOD AFTERNOON"
          : "GOOD EVENING";
}
tick();
setInterval(tick, 1000);
