const keyParam = new URLSearchParams(location.search).get("key");
if (keyParam) {
  localStorage.setItem("mc_nasa_key", keyParam);
  history.replaceState(null, "", location.pathname);
}
const NASA_KEY = localStorage.getItem("mc_nasa_key") || "DEMO_KEY";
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

const dot = document.getElementById("iss-dot");
async function updateISS() {
  try {
    const res = await fetch("https://api.wheretheiss.at/v1/satellites/25544");
    const d = await res.json();
    document.getElementById("iss-lat").textContent =
      `${d.latitude.toFixed(2)}°`;
    document.getElementById("iss-lon").textContent =
      `${d.longitude.toFixed(2)}°`;
    document.getElementById("iss-alt").textContent =
      `${Math.round(d.altitude)} km`;
    document.getElementById("iss-vel").textContent =
      `${Math.round(d.velocity)} km/h`;
    dot.style.left = `${((d.longitude + 180) / 360) * 100}%`;
    dot.style.top = `${((90 - d.latitude) / 180) * 100}%`;
  } catch (e) {
    console.warn("ISS fetch failed", e);
  }
}
updateISS();
setInterval(updateISS, 5000);

const APKEY = "mc_apod";
async function loadAPOD() {
  const today = new Date().toISOString().slice(0, 10);
  let data;
  try {
    const cached = JSON.parse(localStorage.getItem(APKEY) || "null");
    if (cached && cached.date === today) {
      data = cached;
    } else {
      const url =
        "https://api.nasa.gov/planetary/apod?api_key=" +
        NASA_KEY +
        "&thumbs=true";
      const res = await fetch(url);
      data = await res.json();
      localStorage.setItem(APKEY, JSON.stringify(data));
    }
  } catch (e) {
    document.getElementById("apod-title").textContent = "Could not load APOD";
    return;
  }
  const img = data.media_type === "image" ? data.url : data.thumbnail_url || "";
  if (img) document.body.style.backgroundImage = `url('` + img + `')`;
  document.getElementById("apod-title").textContent = data.title || "";
  document.getElementById("apod-date").textContent = data.date || "";
}
loadAPOD();
