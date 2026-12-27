// ---------------------------------------------------------------
// EDIT ME: your WhatsApp number, country code first, digits only.
// Example for a Belgian number: "32470123456"
// While it's left as is, the button lets people pick a chat instead.
const WHATSAPP_NUMBER = "YOUR_NUMBER_HERE";
// ---------------------------------------------------------------

const form = document.querySelector("#feedback-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = new FormData(form);
    const lines = [...form.querySelectorAll("[data-q]")].map((el, i) => {
      const answer = (answers.get(el.dataset.name) || "").trim();
      return `${i + 1}. ${el.dataset.q}\n${answer || "…"}`;
    });
    const text = `Hi Pranav! My thoughts on your travel idea:\n\n${lines.join("\n\n")}`;
    const number = /^\d{8,15}$/.test(WHATSAPP_NUMBER) ? WHATSAPP_NUMBER : "";
    window.location.href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  });
}

// Open or close every day in the itinerary
const toggle = document.querySelector(".toggle");
if (toggle) {
  const days = [...document.querySelectorAll("details.day")];
  toggle.addEventListener("click", () => {
    const open = days.some((d) => !d.open);
    days.forEach((d) => (d.open = open));
    toggle.textContent = open ? "Close all days" : "Open all days";
  });
}

// Packing list ticks are remembered on this device only
document.querySelectorAll(".pack input").forEach((box, i) => {
  const key = `pack:${location.pathname}:${i}`;
  try {
    box.checked = localStorage.getItem(key) === "1";
    box.addEventListener("change", () => localStorage.setItem(key, box.checked ? "1" : "0"));
  } catch { /* storage blocked: the list still works, it just isn't saved */ }
});

// Route map (Leaflet + OpenStreetMap)
const mapEl = document.querySelector("#map");
if (mapEl && window.L) {
  const { stops, route, views } = JSON.parse(document.querySelector("#map-data").textContent);
  const map = L.map(mapEl, { scrollWheelZoom: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  L.polyline(route.map((n) => stops[n].at), { color: "#c24a1e", weight: 3, dashArray: "2 8" }).addTo(map);
  Object.entries(stops).forEach(([name, s]) => {
    L.marker(s.at, { title: name, alt: name, icon: L.divIcon({ className: "pin", iconSize: [18, 18] }) })
      .addTo(map)
      .bindPopup(`<b>${name}</b><br>${s.note}`);
  });
  const bar = document.querySelector(".views");
  const show = (button, names) => {
    bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === button));
    map.fitBounds(names.map((n) => stops[n].at), { padding: [36, 36], maxZoom: 15 });
  };
  Object.entries(views).forEach(([label, names], i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => show(button, names));
    bar.append(button);
    if (i === 0) show(button, names);
  });
} else if (mapEl) {
  mapEl.textContent = "The map couldn't load. The stops are listed in the itinerary below.";
  mapEl.style.cssText = "height:auto;padding:24px";
}
