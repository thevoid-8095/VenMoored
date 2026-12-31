function startVenMoored() {
chrome.runtime.sendMessage("on-mooted");
window.addEventListener("pageshow", () => chrome.runtime.sendMessage("on-mooted"));

// ===== Your plugins. Add new ones here. =====
// "options" are the mini settings behind the gear button.
const plugins = [
  {
    name: "Gray pictures",
    description: "Turns pictures black and white.",
    run: (on) => document.documentElement.classList.toggle("venmoored-gray", on),
  },
  {
    name: "Bigger text",
    description: "Makes only the text bigger.",
    options: [{ key: "size", label: "Size in percent (100-150)", type: "number", value: 110, min: 100, max: 150 }],
    run: (on, options) => {
      document.documentElement.classList.toggle("venmoored-bigtext", on);
      document.documentElement.style.setProperty("--venmoored-text", (0.52 * options.size) / 100);
    },
  },
  {
    name: "Blur pictures",
    description: "Hover over a picture to see it.",
    options: [{ key: "blur", label: "Blur strength (2-20)", type: "number", value: 8, min: 2, max: 20 }],
    run: (on, options) => {
      document.documentElement.classList.toggle("venmoored-blur", on);
      document.documentElement.style.setProperty("--venmoored-blur", options.blur + "px");
    },
  },
  {
    name: "Anonymise file names",
    description: "Renames files you pick before they upload.",
    options: [{ key: "prefix", label: "New name starts with", type: "text", value: "file" }],
    run: (on, options) => {
      if (!on) return;
      window.addEventListener("change", (event) => {
        const input = event.target;
        if (input.type !== "file" || !input.files.length) return;
        const renamed = new DataTransfer();
        for (const file of input.files) {
          const dot = file.name.lastIndexOf(".");
          const ending = dot > 0 ? file.name.slice(dot) : "";
          const random = Math.random().toString(36).slice(2, 8);
          renamed.items.add(new File([file], options.prefix + "-" + random + ending, { type: file.type }));
        }
        input.files = renamed.files;
      }, true);
    },
  },
  {
    name: "View text",
    description: "Alt + click text to view and copy it.",
    run: (on) => {
      if (!on) return;
      window.addEventListener("click", (event) => {
        if (!event.altKey || event.target.closest("dialog")) return;
        event.preventDefault();
        event.stopPropagation();
        const box = document.createElement("textarea");
        box.readOnly = true;
        box.value = event.target.innerText || "";
        openWindow("View text", box);
        box.select();
      }, true);
    },
  },
  {
    name: "Custom font",
    description: "Changes the font everywhere.",
    options: [{ key: "font", label: "Font", type: "select", value: "Poppins", choices: [
      "Arial", "Verdana", "Georgia", "Comic Sans MS", "Courier New", "Trebuchet MS",
      "Poppins", "Inter", "Roboto", "Open Sans", "Lato", "Montserrat", "Nunito", "Quicksand",
      "Raleway", "Ubuntu", "Oswald", "Merriweather", "Playfair Display", "Lora",
      "Fira Code", "JetBrains Mono", "Space Mono", "Pacifico", "Lobster", "Caveat",
      "Comic Neue", "Bangers", "Press Start 2P", "VT323",
    ] }],
    run: (on, options) => {
      if (!on) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=" + options.font.replaceAll(" ", "+");
      document.head.append(link);
      document.documentElement.style.setProperty("--venmoored-font", `"${options.font}", sans-serif`);
      document.documentElement.classList.add("venmoored-font");
    },
  },
  {
    name: "Upside down",
    description: "Flips pictures over.",
    run: (on) =>
      document.querySelectorAll("img").forEach((i) => {
        if (!i.closest("#venmoored-button, dialog")) i.style.rotate = on ? "180deg" : "";
      }),
  },
];

// ===== More plugins =====
function addStyle(css) {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
}

// For plugins that only need CSS.
const look = (name, description, css) => ({ name, description, run: (on) => on && addStyle(css) });

// For plugins that only need a little code when turned on.
const when = (name, description, start) => ({ name, description, run: (on) => on && start() });
const floating = (position) => {
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;z-index:10;pointer-events:none;background:#2a2831;color:white;padding:4px 10px;border-radius:8px;font-size:12px;" + position;
  document.body.append(el);
  return el;
};

plugins.push(
  look("Square pictures", "Removes rounded corners.", "img { border-radius: 0 !important; }"),
  look("Thin scrollbars", "Slimmer scrollbars.", "* { scrollbar-width: thin !important; }"),
  look("No animations", "Reduces movement.", "body *:not(dialog *) { animation: none !important; transition: none !important; }"),
  when("Privacy blur", "Blurs Mooted when you switch windows.", () => {
    addStyle("html.venmoored-away body { filter: blur(12px); }");
    window.addEventListener("blur", () => document.documentElement.classList.add("venmoored-away"));
    window.addEventListener("focus", () => document.documentElement.classList.remove("venmoored-away"));
  }),
  {
    name: "Clock",
    description: "Shows the time beside the VenMoored button.",
    options: [{ key: "utc", label: "UTC offset, like -5 or +5:30 (blank = your computer's time)", type: "text", value: "" }],
    run: (on, options) => {
      if (!on) return;
      const match = options.utc.match(/([+-]?)(\d{1,2})(?::(\d{2}))?/);
      const offset = match && (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3] || 0));
      const clock = document.createElement("span");
      clock.className = "venmoored-clock";
      const tick = () => {
        clock.textContent = match
          ? new Date(Date.now() + offset * 60000).toLocaleTimeString([], { timeZone: "UTC" })
          : new Date().toLocaleTimeString();
        const button = document.getElementById("venmoored-button");
        if (button && clock.nextElementSibling !== button) button.before(clock);
      };
      tick();
      setInterval(tick, 1000);
    },
  },
  when("Character counter", "Counts characters as you type.", () => {
    const counter = floating("");
    counter.style.zIndex = "99999";
    counter.style.background = "transparent";
    counter.hidden = true;

    function update() {
      const box = document.activeElement;
      const typing = box && (box.tagName === "TEXTAREA" || box.isContentEditable) && !box.closest("dialog");
      const length = typing ? (box.value ?? box.innerText).trim().length : 0;
      counter.hidden = !length;
      if (!length) return;

      // Mooted shows a minus number when you're over, which reveals your limit.
      const around = box.closest("form")?.parentElement;
      const over = around && [...around.querySelectorAll("span, div, small, output, p")].find(
        (el) => !el.childElementCount && !box.contains(el) && /^[-−][\d,]+$/.test(el.textContent.trim())
      );
      if (over) {
        const extra = Number(over.textContent.replace(/\D/g, ""));
        localStorage.setItem("Character counter:max", length - extra);
      }
      const max = Number(localStorage.getItem("Character counter:max")) || 2000;

      box.style.setProperty("padding-right", "96px", "important");
      const area = box.getBoundingClientRect();
      counter.textContent = length + "/" + max;
      counter.style.color = length > max ? "#ff6b6b" : "white";
      counter.style.opacity = "0.7";
      counter.style.top = area.top + (area.height - counter.offsetHeight) / 2 + "px";
      counter.style.right = window.innerWidth - area.right + "px";
    }

    for (const type of ["input", "focusin", "focusout", "keyup"]) {
      document.addEventListener(type, () => setTimeout(update), true);
    }
    setInterval(update, 500);
  }),
  when("Clean links", "Removes tracking tags from links you click.", () => {
    window.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='http']");
      if (!link) return;
      const url = new URL(link.href);
      const tracking = [...url.searchParams.keys()].filter((key) => /^(utm_|fbclid$|gclid$|igshid$)/.test(key));
      if (!tracking.length) return;
      tracking.forEach((key) => url.searchParams.delete(key));
      link.href = url.href;
    }, true);
  }),
  when("Link check", "Asks before opening other websites.", () => {
    window.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='http']");
      if (!link || new URL(link.href).origin === location.origin) return;
      if (!confirm("Open this link?\n" + link.href)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
  }),
  when("Image zoom", "Shift + click a picture to enlarge it.", () => {
    window.addEventListener("click", (event) => {
      if (!event.shiftKey || event.target.tagName !== "IMG") return;
      event.preventDefault();
      event.stopPropagation();
      const big = document.createElement("img");
      big.src = event.target.currentSrc || event.target.src;
      big.style.cssText = "max-width:100%;max-height:70vh;display:block;margin:auto";
      openWindow("Image", big);
    }, true);
  }),
  {
    name: "Quick CSS",
    description: "Write your own styles.",
    options: [{ key: "css", label: "Your CSS", type: "textarea", value: "" }],
    run: (on, options) => on && addStyle(options.css),
  },
);
plugins.push({
  name: "Highlight color",
  description: "Picks the color of text you select.",
  options: [{ key: "color", label: "Color", type: "color", value: "#ff66c4" }],
  run: (on, options) => on && addStyle(`::selection { background: ${options.color}; color: white; }`),
});
plugins.push({
  name: "Silent typing",
  description: "Others don't see when you're typing.",
  options: [{ key: "me", label: "Your display name (hides your own dots)", type: "text", value: "" }],
  run: (on, options) => {
    if (!on || !options.me) return;
    const hide = () => {
      for (const row of document.querySelectorAll(".community-member-row.typing")) {
        const name = row.querySelector("b > span")?.textContent.trim();
        if (name?.toLowerCase() !== options.me.trim().toLowerCase()) continue;
        row.classList.remove("typing");
        row.querySelector(".status-typing")?.classList.remove("status-typing");
      }
    };
    new MutationObserver(hide).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  },
});
plugins.find((p) => p.name === "Character counter").options = [
  { key: "max", label: "Your character limit (set higher if you have a paid plan)", type: "number", value: 2000, min: 100, max: 20000 },
];
const themes = {
  // top left color, bottom right color
  Crimson: ["#2a0505", "#0c0000"],
  Midnight: ["#060a2a", "#02030f"],
  Sakura: ["#2e0a1e", "#14040c"],
  Forest: ["#04200f", "#010a05"],
  Sunset: ["#301005", "#14040f"],
  Grape: ["#1c0530", "#070214"],
};

plugins.push({
  name: "Custom themes",
  description: "Tints the whole app. Pick a preset, then make it yours.",
  options: [
    { key: "look", label: "Start from a preset", type: "select", value: "Crimson", choices: [...Object.keys(themes), "Custom"] },
    { key: "top", label: "Top left color", type: "color", value: themes.Crimson[0] },
    { key: "bottom", label: "Bottom right color", type: "color", value: themes.Crimson[1] },
  ],
  run: (on, options) => {
    if (!on) return;
    const gradient = `linear-gradient(135deg, ${options.top}, ${options.bottom})`;
    const tint = document.createElement("div");
    tint.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:2147483647;mix-blend-mode:screen;background:${gradient}`;
    document.documentElement.append(tint);
    // Match the VenMoored menu too.
    addStyle(`#venmoored-panel aside, #venmoored-panel section, #venmoored-panel header, .venmoored-small {
      background-image: linear-gradient(${options.top}, ${options.top}); background-blend-mode: screen; }`);
  },
});
// Choosing a preset fills in its colors, which you can then edit.
document.addEventListener("input", (event) => {
  const colors = themes[event.target.value];
  const windowBox = event.target.closest?.(".venmoored-small");
  if (!colors || !windowBox) return;
  windowBox.querySelectorAll('input[type="color"]').forEach((input, i) => {
    input.value = colors[i];
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}, true);

// A small window, used for options and for View text.
const defaultEmojis = ["❤️", "❤️‍🔥", "👍", "😭", "💀", "🔥", "😂", "💔", "🎉", "👀", "🙏", "😔"];
const plain = (emoji) => emoji.replaceAll("\uFE0F", "");

plugins.push({
  name: "More quick reactions",
  description: "Choose the emojis on the message hover bar.",
  options: [
    { key: "count", label: "Reactions in the bar (1-12)", type: "number", value: 7, min: 1, max: 12 },
    ...defaultEmojis.map((emoji, i) => ({ key: "emoji" + (i + 1), label: "Emoji " + (i + 1), type: "text", value: emoji, slot: i + 1 })),
  ],
  run: (on, options) => {
    if (!on) return;

    async function react(bar, emoji) {
      const before = new Set(document.querySelectorAll("img"));
      const hidden = [];
      const hider = new MutationObserver((changes) => {
        for (const change of changes) {
          for (const node of change.addedNodes) {
            if (node.nodeType === 1) { node.style.opacity = "0"; hidden.push(node); }
          }
        }
      });
      hider.observe(document.body, { childList: true, subtree: true });
      const show = () => { hider.disconnect(); hidden.forEach((node) => (node.style.opacity = "")); };

      bar.querySelector('[aria-label="Add reaction"]')?.click();
      for (let tries = 0; tries < 20; tries++) {
        await new Promise((done) => setTimeout(done, 100));
        const found = [...document.querySelectorAll("img")].find(
          (img) => plain(img.alt) === plain(emoji) && !before.has(img) && !img.closest(".message-hover-bar")
        );
        if (found) {
          hider.disconnect();
          (found.closest("button") || found).click();
          setTimeout(show, 500);
          return;
        }
      }
      show();
    }

    function fill() {
      for (const bar of document.querySelectorAll(".message-hover-bar")) {
        if (bar.querySelector(".venmoored-quick")) continue;
        const originals = [...bar.querySelectorAll(".hover-quick")];
        if (!originals.length) continue;
        for (let i = 1; i <= options.count; i++) {
          const emoji = options["emoji" + i].trim();
          const button = originals[0].cloneNode(true);
          button.classList.add("venmoored-quick");
          button.setAttribute("aria-label", "React with " + emoji);
          const image = button.querySelector("img");
          const points = [...emoji].map((c) => c.codePointAt(0).toString(16));
          const code = points.filter((c) => points.includes("200d") || c !== "fe0f").join("-");
          image.alt = emoji;
          image.src = image.src.replace(/[^/]+\.svg$/, code + ".svg");
          button.addEventListener("click", (event) => {
            event.stopPropagation();
            const same = originals.find((o) => plain(o.querySelector("img").alt) === plain(emoji));
            same ? same.click() : react(bar, emoji);
          });
          bar.querySelector(".hover-divider")?.before(button);
        }
        originals.forEach((button) => (button.style.display = "none"));
      }
    }

    new MutationObserver(fill).observe(document.body, { childList: true, subtree: true });
    fill();
  },
});
function openWindow(title, ...content) {
  const small = document.createElement("dialog");
  small.className = "venmoored-small";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "✕";
  close.title = "Close";
  close.className = "venmoored-x";
  close.addEventListener("click", () => small.close());
  small.append(close, heading, ...content);
  small.addEventListener("close", () => small.remove());
  for (const type of ["pointerdown", "mousedown", "click", "keydown"]) {
    small.addEventListener(type, (event) => event.stopPropagation());
  }
  (panel.open ? panel : document.body).append(small);
  small.showModal();
}

// Reads a saved option, or uses its starting value.
function getOption(plugin, option) {
  const saved = localStorage.getItem(plugin.name + ":" + option.key) || option.value;
  if (option.type !== "number") return saved;
  return Math.min(option.max, Math.max(option.min, Number(saved)));
}

// ===== The pop-up window =====
const panel = document.createElement("dialog");
panel.id = "venmoored-panel";
panel.innerHTML = `
  <aside>
    <input type="search" placeholder="Search">
    <div class="venmoored-brand"><img alt=""><div><strong>Venmoored</strong><small>Client mod for Mooted</small></div></div>
    <p>Venmoored</p>
    <div class="venmoored-tab">🧩 Plugins</div>
    <p class="venmoored-hint">Alt + Shift + V opens this menu</p>
  </aside>
  <section>
    <header><h2>Plugins</h2><button type="button" class="venmoored-x" title="Close">✕</button></header>
    <h3>Your plugins</h3>
    <div class="venmoored-list"></div>
  </section>`;
panel.querySelector(".venmoored-brand img").src = chrome.runtime.getURL("icon.png");

const list = panel.querySelector(".venmoored-list");

const reload = document.createElement("button");
reload.type = "button";
reload.textContent = "Reload to apply changes";
reload.className = "venmoored-reload";
reload.hidden = true;
reload.addEventListener("click", () => location.reload());
list.before(reload);

// Remembers how things were when the page loaded.
function currentSettings() {
  return JSON.stringify(plugins.map((plugin) => {
    const on = localStorage.getItem(plugin.name) === "yes";
    const options = on ? (plugin.options || []).map((o) => String(getOption(plugin, o))) : [];
    return [on, options];
  }));
}
const atLoad = currentSettings();

function checkReload() {
  reload.hidden = currentSettings() === atLoad;
}
for (const plugin of plugins) {
  const card = document.createElement("div");
  card.className = "venmoored-card";
  const name = document.createElement("strong");
  const description = document.createElement("small");
  const check = document.createElement("button");
  const knob = document.createElement("span");
  name.textContent = plugin.name;
  description.textContent = plugin.description;
  check.type = "button";
  check.className = "venmoored-switch";
  check.setAttribute("role", "switch");
  check.title = plugin.name;
  const on = localStorage.getItem(plugin.name) === "yes";
  check.setAttribute("aria-checked", on);
  check.append(knob);
  check.addEventListener("click", () => {
    const next = check.getAttribute("aria-checked") !== "true";
    check.setAttribute("aria-checked", next);
    localStorage.setItem(plugin.name, next ? "yes" : "no");
    checkReload();
  });
  card.append(name);

  if (plugin.options) {
    const gear = document.createElement("button");
    gear.type = "button";
    const gearImage = document.createElement("img");
    gearImage.src = chrome.runtime.getURL("gear.png");
    gearImage.alt = "Options";
    gear.append(gearImage);
    gear.title = plugin.name + " options";
    gear.addEventListener("click", () => {
      const fields = plugin.options.map((option) => {
        const label = document.createElement("label");
        const tag = option.type === "select" || option.type === "textarea" ? option.type : "input";
        const input = document.createElement(tag);
        if (option.type === "select") {
          for (const choice of option.choices) input.add(new Option(choice));
        } else if (tag === "input") {
          input.type = option.type;
          if (option.type === "number") Object.assign(input, { min: option.min, max: option.max });
        }
        input.value = getOption(plugin, option);
        input.addEventListener("input", () => {
          localStorage.setItem(plugin.name + ":" + option.key, input.value);
          checkReload();
        });
        label.append(option.label, input);
        return label;
      });
      const update = () => fields.forEach((field, i) => {
        const slot = plugin.options[i].slot;
        if (slot) field.hidden = slot > getOption(plugin, plugin.options[0]);
      });
      fields.forEach((field) => field.addEventListener("input", update));
      update();
      openWindow(plugin.name, ...fields);
    });
    card.append(gear);
  }

  card.append(check, description);
  list.append(card);

  const options = {};
  for (const option of plugin.options || []) options[option.key] = getOption(plugin, option);
  plugin.run(on, options);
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
// ===== Export and import settings =====
function settingKeys() {
  return plugins.flatMap((p) => [p.name, ...(p.options || []).map((o) => p.name + ":" + o.key)]);
}

const exportButton = document.createElement("button");
exportButton.type = "button";
exportButton.className = "venmoored-backup";
exportButton.textContent = "Export settings";
exportButton.addEventListener("click", () => {
  const settings = {};
  for (const key of settingKeys()) {
    const value = localStorage.getItem(key);
    if (value !== null) settings[key] = value;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" }));
  link.download = "venmoored-settings.json";
  link.click();
});

const picker = document.createElement("input");
picker.type = "file";
picker.accept = ".json";
picker.addEventListener("change", async () => {
  try {
    const settings = JSON.parse(await picker.files[0].text());
    if (!confirm("Replace your settings? Only import files you trust.")) return;
    for (const key of settingKeys()) {
      if (typeof settings[key] === "string") localStorage.setItem(key, settings[key]);
    }
    location.reload();
  } catch {
    alert("That isn't a valid settings file.");
  }
});

const importButton = exportButton.cloneNode();
importButton.textContent = "Import settings";
importButton.addEventListener("click", () => {
  picker.value = "";
  picker.click();
});

const pluginsTab = panel.querySelector(".venmoored-tab");
const backupTab = document.createElement("div");
backupTab.className = "venmoored-tab";
backupTab.textContent = "💾 Backup & restore";
pluginsTab.after(backupTab);
function setTab(tab, file, text) {
  const image = document.createElement("img");
  image.src = chrome.runtime.getURL(file);
  image.alt = "";
  tab.textContent = "";
  tab.append(image, text);
}
setTab(pluginsTab, "plugins.png", "Plugins");
setTab(backupTab, "backup.png", "Backup & restore");

const backupPage = document.createElement("div");
backupPage.className = "venmoored-page";
const note = document.createElement("p");
note.textContent = "Save your settings to a file, or load them on another device. Only import files you trust.";
backupPage.append(note, exportButton, importButton);
const warning = document.createElement("div");
warning.className = "venmoored-warning";
warning.innerHTML = "<strong>Notice</strong>Importing another settings file will overwrite your current settings.";
backupPage.prepend(warning);
panel.querySelector("section").append(backupPage);

function showTab(backup) {
  panel.classList.toggle("on-backup", backup);
  panel.querySelector("h2").textContent = backup ? "Backup & restore" : "Plugins";
  panel.querySelector("section h3").hidden = backup;
  list.hidden = backup;
  backupPage.hidden = !backup;
  pluginsTab.classList.toggle("active", !backup);
  backupTab.classList.toggle("active", backup);
}
pluginsTab.addEventListener("click", () => showTab(false));
backupTab.addEventListener("click", () => showTab(true));
const search = panel.querySelector("[type=search]");
const empty = document.createElement("p");
empty.textContent = "No results found.";
empty.style.margin = "24px";
empty.hidden = true;
panel.querySelector("section").append(empty);

search.addEventListener("input", () => {
  const words = search.value.trim().toLowerCase();
  if (!words) return showTab(false);
  const inPlugins = [...list.children].some((card) => !card.hidden);
  const inBackup = ("backup & restore " + backupPage.textContent).toLowerCase().includes(words);
  panel.querySelector("h2").textContent = "Search results";
  panel.querySelector("section h3").hidden = !inPlugins;
  list.hidden = !inPlugins;
  backupPage.hidden = !inBackup;
  empty.hidden = inPlugins || inBackup;
  panel.classList.remove("on-backup");
});

// Clicking a tab clears the search.
for (const tab of [pluginsTab, backupTab]) {
  tab.addEventListener("click", () => {
    search.value = "";
    empty.hidden = true;
    for (const card of list.children) card.hidden = false;
  });
}
showTab(false);
const brand = panel.querySelector(".venmoored-brand");
brand.title = "Open Venmoored on GitHub";
brand.setAttribute("role", "link");
brand.tabIndex = 0;

function openGitHub() {
  window.open("https://github.com/thevoid-8095/VenMoored", "_blank", "noopener");
}
brand.addEventListener("click", openGitHub);
brand.addEventListener("keydown", (event) => {
  if (event.key === "Enter") openGitHub();
});
document.body.append(panel);

// ===== The top bar button =====
const button = document.createElement("button");
button.type = "button";
button.title = "VenMoored";
const icon = document.createElement("img");
icon.src = chrome.runtime.getURL("icon.png");
icon.alt = "VenMoored";
button.append(icon);
button.addEventListener("click", () => panel.showModal());

window.addEventListener("keydown", (event) => {
  if (!event.altKey || !event.shiftKey || event.code !== "KeyV") return;
  event.preventDefault();
  panel.open ? panel.close() : panel.showModal();
}, true);

const tip = document.createElement("div");
tip.id = "venmoored-tip";
tip.textContent = "Alt + Shift + V for Venmoored plugin menu";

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
    button.id = "venmoored-button";
    button.dataset.placed = "yes";
    icons[0].before(button);
  }
}

placeButton();
new MutationObserver(placeButton).observe(document.body, { childList: true, subtree: true });
}

// Only run inside the chat, not on the login page or other parts of the site.
const inChat = () => location.pathname.startsWith("/channels/");
let started = false;

function checkPage() {
  if (!started && inChat()) {
    started = true;
    startVenMoored();
  } else if (started && !inChat()) {
    location.reload(); // left the chat, so clear the plugins away
  }
}

checkPage();
setInterval(checkPage, 500); // Mooted changes pages without reloading