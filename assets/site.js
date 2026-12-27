const form = document.querySelector("#feedback-form");
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const answers = new FormData(form);
    const lines = [...form.querySelectorAll("[data-q]")].map((el, i) => {
      const answer = (answers.get(el.dataset.name) || "").trim();
      return `${i + 1}. ${el.dataset.q}\n${answer || "…"}`;
    });
    const text = `Hi Pranav! My thoughts on your travel idea:\n\n${lines.join("\n\n")}`;
    const status = form.querySelector(".copied");
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Copied. Paste it into a message to me.";
    } catch {
      // Copying is blocked in some in-app browsers: show the text to copy by hand
      const box = Object.assign(document.createElement("textarea"), { value: text, readOnly: true });
      box.setAttribute("aria-label", "Your answers");
      status.replaceChildren("Select and copy this, then paste it into a message to me.", box);
      box.focus();
      box.select();
    }
  });
}

// One question at a time. Without JavaScript all four are simply shown.
if (form) {
  const steps = [...form.querySelectorAll("[data-q]")];
  const last = form.querySelector(".actions");
  const bar = document.createElement("div");
  bar.className = "actions";
  bar.innerHTML = '<button class="btn quiet" type="button">Back</button><button class="btn" type="button">Next</button>';
  const [back, next] = bar.children;
  const count = document.createElement("p");
  count.className = "small";
  count.setAttribute("aria-live", "polite");
  const send = last.querySelector("button");
  bar.append(send);
  last.remove();
  form.prepend(count);
  form.append(bar);
  form.classList.add("stepped");
  let at = 0;
  const go = (n, focus) => {
    at = n;
    steps.forEach((el, i) => (el.hidden = i !== n));
    form.querySelector(".copied").replaceChildren();
    count.textContent = `Question ${n + 1} of ${steps.length}`;
    back.hidden = n === 0;
    next.hidden = n === steps.length - 1;
    send.hidden = !next.hidden;
    if (focus) steps[n].querySelector("input:checked, input, textarea").focus({ preventScroll: true });
  };
  back.addEventListener("click", () => go(at - 1, true));
  next.addEventListener("click", () => go(at + 1, true));
  // Tapping an answer moves on by itself; choosing with the arrow keys doesn't.
  form.addEventListener("click", (event) => {
    if (event.target.type === "radio" && event.detail > 0) {
      const from = at;
      setTimeout(() => at === from && go(from + 1), 260);
    }
  });
  form.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.type === "radio") {
      event.preventDefault();
      go(at + 1, true);
    }
  });
  go(0);
}

// Packing list ticks are remembered on this device only
document.querySelectorAll(".pack input").forEach((box, i) => {
  const key = `pack:${location.pathname}:${i}`;
  try {
    box.checked = localStorage.getItem(key) === "1";
    box.addEventListener("change", () => localStorage.setItem(key, box.checked ? "1" : "0"));
  } catch { /* storage blocked: the list still works, it just isn't saved */ }
});

// Tabs. Without JavaScript every panel is simply shown, one after another.
function makeTabs(root, panels, list, onChange = () => {}) {
  const id = root.dataset.tabs;
  list.setAttribute("role", "tablist");
  const tabs = panels.map((panel, i) => {
    const tab = list.children[i];
    tab.type = "button";
    tab.id = `${id}-tab-${i + 1}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(i));
    return tab;
  });
  const select = (n) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === n);
      tab.tabIndex = i === n ? 0 : -1;
      panels[i].hidden = i !== n;
    });
    const t = tabs[n];
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
    onChange(n);
  };
  list.addEventListener("keydown", (event) => {
    const now = tabs.indexOf(document.activeElement);
    const to = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined || now < 0) return;
    event.preventDefault();
    const n = (to + tabs.length) % tabs.length;
    select(n);
    tabs[n].focus();
  });
  root.classList.add("ready");
  return select;
}
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const guide = document.querySelector('[data-tabs="guide"]');
if (guide) {
  const panels = [...guide.children];
  const list = document.createElement("div");
  list.className = "tabs";
  list.setAttribute("aria-label", "Good to know");
  panels.forEach((p) => list.append(Object.assign(document.createElement("button"), { textContent: p.dataset.name })));
  guide.prepend(list);
  makeTabs(guide, panels, list)(0);
}

// Route map (Leaflet + OpenStreetMap)
let showStops = () => {};
const mapEl = document.querySelector("#map");
if (mapEl && window.L) {
  const { stops, route } = JSON.parse(document.querySelector("#map-data").textContent);
  const map = L.map(mapEl, { scrollWheelZoom: false, dragging: !L.Browser.mobile });
  map.fitBounds(Object.values(stops).map((s) => s.at)); // pins only exist once the map has a view
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
  L.polyline(route.map((n) => stops[n].at), { color: ink, weight: 2, dashArray: "2 7" }).addTo(map);
  const pins = {};
  Object.entries(stops).forEach(([name, s]) => {
    pins[name] = L.marker(s.at, { title: name, alt: name, icon: L.divIcon({ className: "pin", iconSize: [16, 16] }) })
      .addTo(map)
      .bindPopup(`<b>${name}</b><br>${s.note}`);
  });
  showStops = (names) => {
    Object.entries(pins).forEach(([n, pin]) => {
      pin.getElement().classList.toggle("on", names.includes(n));
      pin.setZIndexOffset(names.includes(n) ? 500 : 0);
    });
    map.closePopup();
    map.invalidateSize({ pan: false }); // the day picker changes the map's width after it starts
    map.fitBounds(names.map((n) => stops[n].at), { padding: [48, 48], maxZoom: 12, animate: false }); // Leaflet drops a move made mid-animation
  };
  const all = Object.assign(document.createElement("button"), { type: "button", className: "text-btn", textContent: "Whole route" });
  all.addEventListener("click", () => showStops(Object.keys(stops)));
  document.querySelector(".mapnote").append(all);
  showStops(Object.keys(stops));
} else if (mapEl) {
  mapEl.textContent = "The map couldn’t load. Every stop is listed in the days beside it.";
  mapEl.style.cssText = "height:auto;padding:24px";
}

// Day picker: choosing a day shows its plan and moves the map there
const plan = document.querySelector('[data-tabs="days"]');
if (plan) {
  const days = [...plan.querySelectorAll(".day")];
  const rail = document.createElement("div");
  rail.className = "rail";
  rail.setAttribute("aria-label", "Choose a day");
  days.forEach((d) => {
    const [week, num] = d.dataset.date.split(" ");
    const b = document.createElement("button");
    b.innerHTML = `<span class="date"><small>${week}</small> <b>${num}</b></span> <span class="name">${d.dataset.name}</span>`;
    b.setAttribute("aria-label", `${d.dataset.date}: ${d.dataset.name}`);
    rail.append(b);
  });
  plan.prepend(rail);
  const turn = document.createElement("div");
  turn.className = "turn";
  turn.innerHTML = '<button class="btn quiet" type="button">Previous day</button><button class="btn quiet" type="button">Next day</button>';
  plan.querySelector(".days").append(turn);
  const [prev, next] = turn.children;
  let at = 0;
  const select = makeTabs(plan, days, rail, (n) => {
    at = n;
    prev.disabled = n === 0;
    next.disabled = n === days.length - 1;
    showStops(days[n].dataset.stops.split("|"));
  });
  const step = (n) => {
    select(n);
    if (plan.getBoundingClientRect().top < 0) plan.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };
  prev.addEventListener("click", () => step(at - 1));
  next.addEventListener("click", () => step(at + 1));
  select(0);
}

// Mark the section being read in the sticky bar
const jump = document.querySelector(".jump");
if (jump) {
  const links = [...jump.querySelectorAll("a")];
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) =>
      links.forEach((a) => (a.hash === `#${e.target.id}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))));
  }, { rootMargin: "-20% 0px -75% 0px" });
  links.forEach((a) => seen.observe(document.querySelector(a.hash)));
}
