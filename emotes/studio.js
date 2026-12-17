import { layerOptions, paint, paintLayerSample, presetDesign, templates } from "./artwork.js";
import { people, personOptions, expressions } from "./person.js";
import { reactions, reactionDesign } from "./reaction-set.js";
import { createZip } from "./export-zip.js";

const platforms = {
  twitch: {
    sizes: [28, 56, 112],
    chatSize: 28,
    format: "ZIP mit 3 PNGs · 28, 56 und 112 px",
    button: "Twitch-Paket herunterladen",
  },
  youtube: {
    sizes: [48],
    chatSize: 24,
    format: "PNG · 48 × 48 px",
    button: "YouTube-PNG herunterladen",
  },
};

const workspace = document.querySelector(".studio-workspace");
const gallery = document.querySelector("#studio-templates");
const layerTabs = document.querySelector(".studio-layers");
const modeButtons = Array.from(document.querySelectorAll(".studio-modes button"));
const layerColors = document.querySelector("#studio-layer-colors");
const paletteLabel = document.querySelector("#studio-palette-label");
const layerColor = document.querySelector("#studio-layer-color");
const swatches = document.querySelector("#studio-palette");
const motifColor = document.querySelector("#studio-motif-color");
const optionsPanel = document.querySelector("#studio-options");
const optionNote = document.querySelector("#studio-option-note");
const effectSlots = document.querySelector("#studio-effect-slots");
const effectSlotButtons = Array.from(effectSlots.querySelectorAll("button"));
const mobilePreview = document.querySelector("#studio-mini");
const preview = document.querySelector("#studio-preview");
const stage = preview.closest(".studio-stage");
const chat = document.querySelector("#studio-chat");
const chatRow = chat.closest(".studio-chat");
const chatSize = document.querySelector("#studio-chat-size");
const colors = [
  { input: document.querySelector("#studio-main-color"), hex: document.querySelector("#studio-main-hex"), key: "main" },
  { input: document.querySelector("#studio-accent-color"), hex: document.querySelector("#studio-accent-hex"), key: "accent" },
];
const textInput = document.querySelector("#studio-text");
const counter = document.querySelector("#studio-counter");
const download = document.querySelector("#studio-download");
const exportKind = document.querySelector("#studio-export-kind");
const exportKindButtons = Array.from(exportKind.querySelectorAll("button"));
const setOptions = document.querySelector("#studio-set");
const setGallery = document.querySelector("#studio-set-gallery");
const downloadLabel = document.querySelector("#studio-download-label");
const format = document.querySelector("#studio-export-format");
const status = document.querySelector("#studio-status");
const textLimit = 8;
const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("de") : null;

const modeTemplates = { people, motifs: templates };
const tabsByMode = {
  people: [
    ["face", "Person"], ["hair", "Haare"], ["expression", "Mimik"], ["eyes", "Augen"],
    ["mouth", "Mund"], ["clothes", "Kleidung"], ["beard", "Bart"], ["gesture", "Gesten"],
    ["accessory", "Accessoires"], ["effect", "Effekte"],
  ],
  motifs: [
    ["presets", "Vorlagen"], ["motif", "Motiv"], ["eyes", "Augen"],
    ["mouth", "Mund"], ["accessory", "Accessoires"], ["effect", "Effekte"],
  ],
};
const palettes = {
  face: { key: "main", label: "Hautfarbe", swatches: [
    ["Porzellan", "#F8DDD0"], ["Hell", "#F5CDB8"], ["Pfirsich", "#EFB18F"],
    ["Warm", "#D98D66"], ["Karamell", "#B77456"], ["Bronze", "#9B5941"],
    ["Braun", "#814732"], ["Tiefbraun", "#5D3328"],
  ] },
  hair: { key: "hairColor", label: "Haarfarbe", swatches: [
    ["Schwarz", "#302338"], ["Dunkelbraun", "#4D2B37"], ["Kastanie", "#814636"],
    ["Kupfer", "#BF5942"], ["Blond", "#E8B66F"], ["Silber", "#C7BEDB"],
    ["Rosa", "#EF88B1"], ["Lila", "#8F63BD"], ["Blau", "#5383BC"],
  ] },
  eyes: { key: "eyeColor", label: "Augenfarbe", swatches: [
    ["Dunkelbraun", "#54402E"], ["Braun", "#654027"], ["Bernstein", "#B57437"],
    ["Grün", "#5A845C"], ["Blau", "#5D9AC8"], ["Grau", "#8992AD"],
    ["Violett", "#8D5BA7"],
  ] },
  clothes: { key: "clothColor", label: "Kleidungsfarbe", swatches: [
    ["Lavendel", "#AC8FF5"], ["Mint", "#74D0BE"], ["Rosa", "#EE9CBF"], ["Rot", "#D56364"],
    ["Orange", "#DE9665"], ["Blau", "#6296CD"], ["Dunkel", "#514363"], ["Weiß", "#E9DDF0"],
  ] },
};

let mode = "people";
let selected = people[0];
let resetTemplate = selected;
let design = presetDesign(selected);
let activeLayer = "face";
let effectSlot = 0;
let activeChoices = [];
let tabButtons = [];
let swatchButtons = [];
let platform = "twitch";
let exportScope = "single";
let exporting = false;
const chosenReactions = new Set(reactions.map(({ id }) => id));
const modeHistory = new Map();

function graphemes(text) {
  return segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);
}

function drawScaled(source, target, size) {
  target.width = size;
  target.height = size;
  const ctx = target.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, size, size);
}

function refreshPreview() {
  for (const { hex, key } of colors) {
    hex.textContent = design[key].toUpperCase();
  }
  counter.textContent = graphemes(design.text).length + " / " + textLimit;
  const caption = design.text.trim() || selected.text;
  const label = caption ? selected.name + " mit Text „" + caption + "“" : selected.name;
  preview.setAttribute("aria-label", "Emote-Vorschau · " + label);
  paint(preview, selected, design);
  drawScaled(preview, chat, platforms[platform].chatSize);
  drawScaled(preview, mobilePreview, 56);
  syncExportControls();
  status.textContent = "";
}

function syncInputs() {
  motifColor.hidden = mode === "people";
  for (const { input, key } of colors) {
    input.value = design[key];
  }
  textInput.value = design.text;
  textInput.placeholder = selected.text ? selected.text : "z. B. HYPE";
}

function getLayerChoices() {
  if (["face", "presets", "motif"].includes(activeLayer)) {
    return modeTemplates[mode].map((template) => ({ value: template.id, label: template.name, template }));
  }
  if (!selected.face && activeLayer !== "effect") {
    return [];
  }
  let options = personOptions[activeLayer] || layerOptions[activeLayer];
  if (mode === "people" && activeLayer === "accessory") {
    options = [...options, ["earrings", "Ohrringe"], ["clip", "Haarspange"]];
  }
  if (mode === "people" && activeLayer === "mouth") {
    options = options.filter(([value]) => value !== "beak");
  }
  return options.map(([value, label]) => ({ value, label }));
}

function applyPreset(template) {
  selected = template;
  resetTemplate = template;
  design = presetDesign(template);
  effectSlot = 0;
  syncInputs();
}

function matchesPreset(preset) {
  return Object.keys(preset).every((key) => key === "effects"
    ? preset.effects.every((effect, index) => effect === design.effects[index])
    : preset[key] === design[key]);
}

const effectLabels = new Map(layerOptions.effect);

function syncEffectSlots() {
  effectSlots.hidden = activeLayer !== "effect";
  for (const [index, button] of effectSlotButtons.entries()) {
    button.setAttribute("aria-pressed", String(index === effectSlot));
    button.querySelector("strong").textContent = effectLabels.get(design.effects[index]);
  }
}

function activePalette() {
  return mode === "people" ? palettes[activeLayer] : undefined;
}

function syncPalette() {
  const palette = activePalette();
  if (!palette) return;
  const value = design[palette.key].toUpperCase();
  if (layerColor.value.toUpperCase() !== value) layerColor.value = value;
  for (const button of swatchButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.color === value));
  }
}

function chooseColor(color) {
  design[activePalette().key] = color;
  updateChoices();
  refreshPreview();
}

function renderPalette() {
  const palette = activePalette();
  layerColors.hidden = !palette;
  if (!palette) return;
  paletteLabel.textContent = palette.label;
  swatchButtons = palette.swatches.map(([name, color]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.color = color;
    button.style.setProperty("--swatch-color", color);
    button.setAttribute("aria-label", name);
    button.title = name;
    button.addEventListener("click", () => chooseColor(color));
    return button;
  });
  swatches.replaceChildren(...swatchButtons);
  syncPalette();
}

function optionPatch(value) {
  return activeLayer === "expression" ? expressions[value] : { [activeLayer]: value };
}

function updateChoices() {
  syncEffectSlots();
  syncPalette();
  for (const { value, template, button, thumbnail } of activeChoices) {
    let pressed;
    if (activeLayer === "presets") {
      const preset = presetDesign(template);
      pressed = selected === template && matchesPreset(preset);
      paint(thumbnail, template, preset);
    } else if (activeLayer === "face") {
      pressed = selected === template;
      const styling = matchesPreset(presetDesign(selected)) ? presetDesign(template) : design;
      paint(thumbnail, template, { ...styling, text: "" });
    } else if (activeLayer === "motif") {
      pressed = selected === template;
      paint(thumbnail, template, { ...design, text: template.draw ? "" : design.text });
    } else if (personOptions[activeLayer]) {
      const patch = optionPatch(value);
      pressed = Object.entries(patch).every(([key, setting]) => design[key] === setting);
      paint(thumbnail, selected, { ...design, text: "", accessory: "none", effects: ["none", "none"], gesture: "none", ...patch });
    } else {
      const isEffect = activeLayer === "effect";
      pressed = (isEffect ? design.effects[effectSlot] : design[activeLayer]) === value;
      button.disabled = isEffect && value !== "none" && design.effects[1 - effectSlot] === value;
      button.title = button.disabled ? "Bereits im anderen Effektplatz ausgewählt" : "";
      paintLayerSample(thumbnail, activeLayer, value, design);
    }
    button.setAttribute("aria-pressed", String(pressed));
  }
}

function chooseOption(choice) {
  if (activeLayer === "presets") {
    applyPreset(choice.template);
  } else if (activeLayer === "face") {
    if (matchesPreset(presetDesign(selected))) applyPreset(choice.template);
    else selected = resetTemplate = choice.template;
  } else if (activeLayer === "motif") {
    selected = choice.template;
    syncInputs();
  } else if (activeLayer === "effect") {
    design.effects[effectSlot] = choice.value;
  } else {
    Object.assign(design, optionPatch(choice.value));
  }
  updateChoices();
  refreshPreview();
}

function renderChoices() {
  const choices = getLayerChoices();
  optionsPanel.dataset.layer = activeLayer;
  optionNote.textContent = activeLayer === "presets"
    ? "Eine Vorlage ersetzt alle deine aktuellen Einstellungen."
    : "";
  if (choices.length === 0) {
    optionNote.textContent = "Wähle unter Motiv eine Figur oder ein Symbol, um diese Ebene zu verwenden.";
  }

  renderPalette();
  activeChoices = choices.map((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "studio-template";
    button.dataset.option = choice.value;

    const thumbnail = document.createElement("canvas");
    thumbnail.width = 124;
    thumbnail.height = 124;
    thumbnail.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = choice.label;
    button.append(thumbnail, label);
    button.addEventListener("click", () => chooseOption(choice));
    return { ...choice, button, thumbnail };
  });
  gallery.replaceChildren(...activeChoices.map(({ button }) => button));
  updateChoices();
}

function openLayer(key) {
  activeLayer = key;
  for (const tab of tabButtons) {
    const isActive = tab.dataset.layer === key;
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive) optionsPanel.setAttribute("aria-labelledby", tab.id);
  }
  renderChoices();
}

function renderTabs() {
  tabButtons = tabsByMode[mode].map(([key, label], index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = "studio-layer-" + key;
    tab.dataset.layer = key;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", optionsPanel.id);
    tab.textContent = label;
    tab.addEventListener("click", () => openLayer(key));
    tab.addEventListener("keydown", (event) => {
      const count = tabButtons.length;
      const destinations = {
        ArrowLeft: (index + count - 1) % count,
        ArrowRight: (index + 1) % count,
        Home: 0,
        End: count - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const destination = tabButtons[destinations[event.key]];
      openLayer(destination.dataset.layer);
      destination.focus();
    });
    return tab;
  });
  layerTabs.replaceChildren(...tabButtons);
  openLayer(activeLayer);
}

function setMode(nextMode) {
  if (mode === nextMode) return;
  modeHistory.set(mode, { selected, resetTemplate, design, activeLayer, effectSlot });
  mode = nextMode;
  const saved = modeHistory.get(mode);
  if (saved) {
    ({ selected, resetTemplate, design, activeLayer, effectSlot } = saved);
  } else {
    applyPreset(modeTemplates[mode][0]);
    activeLayer = mode === "people" ? "face" : "motif";
  }
  for (const button of modeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  syncInputs();
  renderTabs();
  refreshPreview();
}

for (const button of modeButtons) {
  button.addEventListener("click", () => setMode(button.dataset.mode));
}
layerColor.addEventListener("input", () => chooseColor(layerColor.value));

for (const button of effectSlotButtons) {
  button.addEventListener("click", () => {
    effectSlot = Number(button.dataset.slot);
    updateChoices();
  });
}

const stickers = {
  wave: { template: people[0], design: { ...presetDesign(people[0]), main: "#81503E", hair: "afro", hairColor: "#35223D", gesture: "wave", clothColor: "#CF9C49" } },
  joy: { template: people[1], design: { ...presetDesign(people[1]), main: "#D98D66", hair: "curls", ...expressions.laugh, accessory: "headphones", accent: "#AD93F3" } },
  love: { template: people[0], design: { ...presetDesign(people[0]), main: "#F4C9B0", hair: "bob", hairColor: "#A44E77", ...expressions.love, effects: ["hearts", "none"] } },
};
for (const sticker of document.querySelectorAll("[data-sticker]")) {
  const { template, design: styling } = stickers[sticker.dataset.sticker];
  paint(sticker, template, styling);
}

for (const { input, key } of colors) {
  input.addEventListener("input", () => {
    design[key] = input.value;
    updateChoices();
    refreshPreview();
  });
}

function updateText(event) {
  const limited = graphemes(textInput.value).slice(0, textLimit).join("");
  if (!event.isComposing && textInput.value !== limited) {
    textInput.value = limited;
  }
  design.text = limited;
  updateChoices();
  refreshPreview();
}

textInput.addEventListener("input", updateText);
textInput.addEventListener("compositionend", updateText);

document.querySelector("#studio-reset").addEventListener("click", () => {
  applyPreset(resetTemplate);
  renderChoices();
  refreshPreview();
});

const backgroundButtons = document.querySelectorAll(".studio-background button");
for (const button of backgroundButtons) {
  button.addEventListener("click", () => {
    stage.dataset.background = button.dataset.background;
    chatRow.toggleAttribute("data-light", button.dataset.background === "light");
    for (const option of backgroundButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
  });
}

const platformButtons = document.querySelectorAll(".studio-platform button");
for (const button of platformButtons) {
  button.addEventListener("click", () => {
    platform = button.dataset.platform;
    for (const choice of platformButtons) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
    chatSize.textContent = "Chatgröße · " + platforms[platform].chatSize + " px";
    refreshPreview();
  });
}

function isSetExport() {
  return mode === "people" && exportScope === "set";
}

const setTiles = reactions.map((reaction) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "studio-template";
  const thumbnail = document.createElement("canvas");
  thumbnail.width = 124;
  thumbnail.height = 124;
  thumbnail.setAttribute("aria-hidden", "true");
  const text = document.createElement("span");
  text.textContent = reaction.name;
  button.append(thumbnail, text);
  button.addEventListener("click", () => {
    if (chosenReactions.has(reaction.id)) chosenReactions.delete(reaction.id);
    else chosenReactions.add(reaction.id);
    syncExportControls(false);
    status.textContent = "";
  });
  return { reaction, button, thumbnail };
});
setGallery.append(...setTiles.map(({ button }) => button));

function syncExportControls(redraw = true) {
  const showSet = isSetExport();
  const platformSettings = platforms[platform];
  exportKind.hidden = mode !== "people";
  setOptions.hidden = !showSet;
  const count = chosenReactions.size;
  download.disabled = exporting || (showSet && count === 0);
  download.setAttribute("aria-busy", String(exporting));

  for (const choice of exportKindButtons) {
    choice.setAttribute("aria-pressed", String(choice.dataset.export === exportScope));
  }

  if (!showSet) {
    format.textContent = platformSettings.format;
    downloadLabel.textContent = platformSettings.button;
    return;
  }

  for (const { reaction, button, thumbnail } of setTiles) {
    button.setAttribute("aria-pressed", String(chosenReactions.has(reaction.id)));
    if (redraw) paint(thumbnail, selected, reactionDesign(design, reaction));
  }

  downloadLabel.textContent = count ? "Emote-Set herunterladen" : "Reaktionen auswählen";
  const summary = count === 1 ? "1 Emote" : count + " Emotes";
  const dimensions = platformSettings.sizes.join(" / ") + " px";
  format.textContent = summary + " · ZIP mit transparenten PNGs · " + dimensions;
}

for (const button of exportKindButtons) {
  button.addEventListener("click", () => {
    exportScope = button.dataset.export;
    syncExportControls();
    status.textContent = "";
  });
}

function createPng(source, size) {
  const canvas = document.createElement("canvas");
  drawScaled(source, canvas, size);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG konnte nicht erstellt werden."));
    }, "image/png");
  });
}

function createSetJobs(name, sizes) {
  return reactions.filter(({ id }) => chosenReactions.has(id)).flatMap((reaction) => {
    const source = document.createElement("canvas");
    source.width = preview.width;
    source.height = preview.height;
    paint(source, selected, reactionDesign(design, reaction));
    return sizes.map((size) => ({
      fileName: reaction.id + "/" + name + "-" + reaction.id + "-" + size + ".png",
      png: createPng(source, size),
    }));
  });
}

function downloadFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

download.addEventListener("click", async () => {
  exporting = true;
  status.textContent = "";
  syncExportControls(false);
  const name = "richwindesign-" + selected.id + "-" + platform;
  const { sizes } = platforms[platform];
  const asSet = isSetExport();

  try {
    const jobs = asSet
      ? createSetJobs(name, sizes)
      : sizes.map((size) => ({ fileName: name + "-" + size + ".png", png: createPng(preview, size) }));
    if (!asSet && jobs.length === 1) {
      downloadFile(await jobs[0].png, jobs[0].fileName);
    } else {
      const files = await Promise.all(jobs.map(async ({ fileName, png }) => ({
        fileName,
        bytes: new Uint8Array(await (await png).arrayBuffer()),
      })));
      downloadFile(createZip(files), name + (asSet ? "-set.zip" : ".zip"));
    }
    status.textContent = "Download gestartet.";
  } catch {
    status.textContent = "Download fehlgeschlagen. Bitte versuche es erneut.";
  } finally {
    exporting = false;
    syncExportControls(false);
  }
});

syncInputs();
renderTabs();
refreshPreview();
workspace.hidden = false;
