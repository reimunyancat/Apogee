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

const form = document.getElementById("cmd-form");
const input = document.getElementById("cmd-input");
const historyEl = document.getElementById("history");
const HKEY = "mc_history";

const engines = {
  g: (q) => `https://www.google.com/search?q=` + encodeURIComponent(q),
  yt: (q) =>
    `https://www.youtube.com/results?search_query=` + encodeURIComponent(q),
  w: (q) =>
    `https://en.wikipedia.org/wiki/Special:Search?search=` +
    encodeURIComponent(q),
  npm: (q) => `https://www.npmjs.com/search?q=` + encodeURIComponent(q),
  gh: (q) =>
    q.includes("/")
      ? "https://github.com/" + q
      : "https://github.com/search?q=" + encodeURIComponent(q),
};

function resolve(raw) {
  const text = raw.trim();
  if (!text) return null;
  if (text === "help") {
    alert(
      "g <query> Google / yt YouTube / gh user/repo GitHub / w Wikipedia / npm npm · anything else searches Google · URLs open directly",
    );
    return null;
  }
  const parts = text.split(" ");
  const cmd = parts[0];
  const query = parts.slice(1).join(" ");
  if (engines[cmd] && query) return engines[cmd](query);
  if (text.startsWith("http://") || text.startsWith("https://")) return text;
  if (text.includes(".") && !text.includes(" ")) return "https://" + text;
  return engines.g(text);
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HKEY)) || [];
  } catch {
    return [];
  }
}
function renderHistory() {
  historyEl.innerHTML = "";
  for (const item of loadHistory()) {
    const a = document.createElement("a");
    a.href = item.url;
    a.textContent = item.label;
    historyEl.appendChild(a);
  }
}
renderHistory();

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = input.value;
  const url = resolve(raw);
  if (!url) {
    input.value = "";
    return;
  }
  const list = loadHistory().filter((i) => i.url !== url);
  list.unshift({ label: raw.trim(), url });
  localStorage.setItem(HKEY, JSON.stringify(list.slice(0, 6)));
  window.location.href = url;
});
