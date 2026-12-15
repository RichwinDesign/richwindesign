import { layerOptions, paint, paintLayerSample, presetDesign, templates } from "./artwork.js";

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
const layers = Array.from(document.querySelectorAll(".studio-layers [role=tab]"));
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
const downloadLabel = document.querySelector("#studio-download-label");
const format = document.querySelector("#studio-export-format");
const status = document.querySelector("#studio-status");
const textLimit = 8;
const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("de") : null;

let selected = templates[0];
let resetTemplate = selected;
let design = presetDesign(selected);
let activeLayer = "motif";
let effectSlot = 0;
let activeChoices = [];
let platform = "twitch";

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
  status.textContent = "";
}

function syncInputs() {
  for (const { input, key } of colors) {
    input.value = design[key];
  }
  textInput.value = design.text;
  textInput.placeholder = selected.text ? selected.text : "z. B. HYPE";
}

function isTemplateLayer(layer) {
  return layer === "presets" || layer === "motif";
}

function getLayerChoices() {
  if (isTemplateLayer(activeLayer)) {
    return templates.map((template) => ({ value: template.id, label: template.name, template }));
  }
  if (!selected.face && activeLayer !== "effect") {
    return [];
  }
  return layerOptions[activeLayer].map(([value, label]) => ({ value, label }));
}

function applyPreset(template) {
  selected = template;
  resetTemplate = template;
  design = presetDesign(template);
  effectSlot = 0;
  syncInputs();
}

const effectLabels = new Map(layerOptions.effect);

function syncEffectSlots() {
  effectSlots.hidden = activeLayer !== "effect";
  for (const [index, button] of effectSlotButtons.entries()) {
    button.setAttribute("aria-pressed", String(index === effectSlot));
    button.querySelector("strong").textContent = effectLabels.get(design.effects[index]);
  }
}

function updateChoices() {
  syncEffectSlots();
  for (const { value, template, button, thumbnail } of activeChoices) {
    let pressed;
    if (activeLayer === "presets") {
      const preset = presetDesign(template);
      pressed = selected === template && Object.keys(preset).every((key) =>
        key === "effects" ? preset.effects.every((effect, index) => effect === design.effects[index]) : preset[key] === design[key]
      );
      paint(thumbnail, template, preset);
    } else if (activeLayer === "motif") {
      pressed = selected === template;
      paint(thumbnail, template, { ...design, text: template.draw ? "" : design.text });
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
  } else if (activeLayer === "motif") {
    selected = choice.template;
    syncInputs();
  } else if (activeLayer === "effect") {
    design.effects[effectSlot] = choice.value;
  } else {
    design[activeLayer] = choice.value;
  }
  updateChoices();
  refreshPreview();
}

function renderChoices() {
  const choices = getLayerChoices();
  optionNote.textContent = activeLayer === "presets"
    ? "Eine Vorlage ersetzt alle deine aktuellen Einstellungen."
    : "";
  if (choices.length === 0) {
    optionNote.textContent = "Wähle unter Motiv eine Figur oder ein Symbol, um diese Ebene zu verwenden.";
  }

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

function openLayer(tab) {
  activeLayer = tab.dataset.layer;
  for (const layer of layers) {
    const isActive = layer === tab;
    layer.setAttribute("aria-selected", String(isActive));
    layer.tabIndex = isActive ? 0 : -1;
  }
  optionsPanel.setAttribute("aria-labelledby", tab.id);
  renderChoices();
}

for (const [index, layer] of layers.entries()) {
  layer.addEventListener("click", () => openLayer(layer));
  layer.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowLeft: (index + layers.length - 1) % layers.length,
      ArrowRight: (index + 1) % layers.length,
      Home: 0,
      End: layers.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const destination = layers[destinations[event.key]];
    openLayer(destination);
    destination.focus();
  });
}

for (const button of effectSlotButtons) {
  button.addEventListener("click", () => {
    effectSlot = Number(button.dataset.slot);
    updateChoices();
  });
}

for (const sticker of document.querySelectorAll("[data-sticker]")) {
  const template = templates.find(({ id }) => id === sticker.dataset.sticker);
  paint(sticker, template);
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
    const option = platforms[platform];
    for (const choice of platformButtons) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
    chatSize.textContent = "Chatgröße · " + option.chatSize + " px";
    format.textContent = option.format;
    downloadLabel.textContent = option.button;
    refreshPreview();
  });
}

function createPng(size) {
  const canvas = document.createElement("canvas");
  drawScaled(preview, canvas, size);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG konnte nicht erstellt werden."));
    }, "image/png");
  });
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// PNGs are already compressed. ZIP stores them as-is alongside their checksums.
function createZip(files) {
  const localRecords = [];
  const directoryRecords = [];
  const encoder = new TextEncoder();
  let offset = 0;
  let directorySize = 0;

  for (const { fileName, bytes } of files) {
    const name = encoder.encode(fileName);
    const crc = crc32(bytes);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(12, 0x21, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, bytes.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, name.length, true);

    const directory = new DataView(new ArrayBuffer(46));
    directory.setUint32(0, 0x02014b50, true);
    directory.setUint16(4, 20, true);
    directory.setUint16(6, 20, true);
    directory.setUint16(14, 0x21, true);
    directory.setUint32(16, crc, true);
    directory.setUint32(20, bytes.length, true);
    directory.setUint32(24, bytes.length, true);
    directory.setUint16(28, name.length, true);
    directory.setUint32(42, offset, true);

    localRecords.push(local.buffer, name, bytes);
    directoryRecords.push(directory.buffer, name);
    offset += local.byteLength + name.length + bytes.length;
    directorySize += directory.byteLength + name.length;
  }

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...localRecords, ...directoryRecords, end.buffer], { type: "application/zip" });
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
  download.disabled = true;
  status.textContent = "";
  const name = "richwindesign-" + selected.id + "-" + platform;
  const { sizes } = platforms[platform];

  try {
    const pngs = await Promise.all(sizes.map(createPng));
    if (pngs.length === 1) {
      downloadFile(pngs[0], name + "-" + sizes[0] + ".png");
    } else {
      const files = await Promise.all(pngs.map(async (png, index) => ({
        fileName: name + "-" + sizes[index] + ".png",
        bytes: new Uint8Array(await png.arrayBuffer()),
      })));
      downloadFile(createZip(files), name + ".zip");
    }
    status.textContent = "Download gestartet.";
  } catch {
    status.textContent = "Download fehlgeschlagen. Bitte versuche es erneut.";
  } finally {
    download.disabled = false;
  }
});

syncInputs();
renderChoices();
refreshPreview();
workspace.hidden = false;
