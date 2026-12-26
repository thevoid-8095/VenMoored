// ===== Your plugins. Add new ones here. =====
const plugins = [
  {
    name: "Gray pictures",
    description: "Turns pictures black and white.",
    run: (on) => document.documentElement.classList.toggle("practice-gray", on),
  },
  {
    name: "Bigger text",
    description: "Makes the whole page a little bigger.",
    run: (on) => (document.documentElement.style.zoom = on ? "1.1" : ""),
  },
  {
    name: "Upside down",
    description: "Flips pictures over.",
    run: (on) => document.querySelectorAll("img").forEach((i) => (i.style.rotate = on ? "180deg" : "")),
  },
  {
    name: "Blur pictures",
    description: "Hover over a picture to see it clearly.",
    run: (on) => document.documentElement.classList.toggle("practice-blue", on),
  }
];

// ===== The pop-up window =====
const panel = document.createElement("dialog");
panel.id = "practice-panel";
panel.innerHTML = `
  <aside>
    <input type="search" placeholder="Search plugins">
    <p>Venmoored</p>
    <div class="practice-tab">Plugins</div>
  </aside>
  <section>
    <header><h2>Plugins</h2><button type="button" title="Close">✕</button></header>
    <div class="practice-list"></div>
  </section>`;

const list = panel.querySelector(".practice-list");

for (const plugin of plugins) {
  const card = document.createElement("label");
  const text = document.createElement("span");
  const name = document.createElement("strong");
  const description = document.createElement("small");
  const check = document.createElement("input");
  name.textContent = plugin.name;
  description.textContent = plugin.description;
  check.type = "checkbox";
  check.checked = localStorage.getItem(plugin.name) === "yes";
  check.addEventListener("change", () => {
    localStorage.setItem(plugin.name, check.checked ? "yes" : "no");
    plugin.run(check.checked);
  });
  text.append(name, description);
  card.append(text, check);
  list.append(card);
  plugin.run(check.checked);
}

panel.querySelector("header button").addEventListener("click", () => panel.close());
panel.querySelector("[type=search]").addEventListener("input", (event) => {
  const words = event.target.value.toLowerCase();
  for (const card of list.children) {
    card.hidden = !card.textContent.toLowerCase().includes(words);
  }
});
// Keep your typing and clicks from reaching Mooted underneath.
for (const type of ["pointerdown", "mousedown", "click", "keydown"]) {
  panel.addEventListener(type, (event) => event.stopPropagation());
}
document.body.append(panel);

// ===== The top bar button =====
const button = document.createElement("button");
button.type = "button";
button.title = "Plugins";
const icon = document.createElement("img");
icon.src = chrome.runtime.getURL("icon.png");
icon.alt = "Plugins";
button.append(icon);
button.addEventListener("click", () => panel.showModal());

// Find Mooted's first icon in the top right, and sit next to it.
function placeButton() {
  if (button.isConnected && button.dataset.placed === "yes") return;

  const icons = [...document.querySelectorAll("button, a, [role=button]")]
    .filter((el) => el !== button && !el.closest("dialog, [role=dialog]"))
    .filter((el) => {
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.width < 60 && box.top < 40 && box.left > window.innerWidth * 0.75;
    })
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);

  if (icons.length) {
    button.className = icons[0].className; // copy the look of Mooted's icons
    button.id = "practice-button";
    button.dataset.placed = "yes";
    icons[0].before(button);
  } else if (!button.isConnected) {
    button.id = "practice-button";
    button.dataset.placed = "no"; // float until the top bar shows up
    document.body.append(button);
  }
}

placeButton();
new MutationObserver(placeButton).observe(document.body, { childList: true, subtree: true });