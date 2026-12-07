
"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const hatStyles = {
  fitted: {
    name: "Fitted Hat",
    category: "FITTED HATS",
    image: "assets/fitted.jpg",
    position: { x: 430, y: 290, angle: -5, width: 235, rangeX: 65, rangeY: 38 }
  },
  baseball: {
    name: "Baseball Cap",
    category: "BASEBALL CAPS",
    image: "assets/baseball.jpg",
    position: { x: 440, y: 285, angle: -5, width: 220, rangeX: 60, rangeY: 36 }
  },
  trucker: {
    name: "Trucker Hat",
    category: "TRUCKER HATS",
    image: "assets/trucker.jpg",
    position: { x: 416, y: 274, angle: -4, width: 225, rangeX: 60, rangeY: 38 }
  },
  dad: {
    name: "Dad Hat",
    category: "DAD HATS",
    image: "assets/dad.jpg",
    position: { x: 432, y: 280, angle: -4, width: 205, rangeX: 55, rangeY: 32 }
  }
};

const hatColors = {
  black: "Black",
  cream: "Cream",
  olive: "Olive",
  rust: "Rust"
};

const fontOptions = {
  bebas: '"Bebas Neue", sans-serif',
  marker: '"Permanent Marker", cursive',
  signature: '"Kaushan Script", cursive'
};

const products = [
  {
    name: "The Block",
    style: "fitted",
    description: "A structured fitted silhouette with a bold streetwear finish."
  },
  {
    name: "Everyday",
    style: "baseball",
    description: "A classic curved-brim cap designed for everyday wear."
  },
  {
    name: "The Route",
    style: "trucker",
    description: "A breathable mesh-back design with standout styling."
  },
  {
    name: "Off Duty",
    style: "dad",
    description: "A relaxed and comfortable silhouette with casual character."
  }
];

const menuToggle = $("#menu-toggle");
const navLinks = $("#nav-links");
const productGrid = $("#product-grid");
const resultCount = $("#result-count");
const filterButtons = $$(".filter-button");

const designerForm = $("#designer-form");
const hatStyleSelect = $("#hat-style");
const hatFontSelect = $("#hat-font");
const hatTextInput = $("#hat-text");
const hatSizeInput = $("#hat-size");
const sizeValue = $("#size-value");
const previewStage = $("#preview-stage");
const previewImage = $("#preview-image");
const previewLabel = $("#preview-label");
const designerFeedback = $("#designer-feedback");

const embroideryGroup = $("#embroidery-group");
const embroideryText = $("#embroidery-text");
const embroideryShadow = $("#embroidery-shadow");
const embroideryStitch = $("#embroidery-stitch");
const embroiderySvg = $(".embroidery-overlay");

const embroideryLayers = [
  embroideryShadow,
  embroideryStitch,
  embroideryText
];

const positionOffset = { x: 0, y: 0 };
let activeDrag = null;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function closeMobileMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    open ? "Close navigation menu" : "Open navigation menu"
  );
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", closeMobileMenu);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMobileMenu();
});

document.addEventListener("click", event => {
  if (!navLinks.contains(event.target) &&
      !menuToggle.contains(event.target)) {
    closeMobileMenu();
  }
});

function selectedColor() {
  return designerForm.querySelector(
    'input[name="hat-color"]:checked'
  )?.value || "black";
}

function resetPosition() {
  positionOffset.x = 0;
  positionOffset.y = 0;
}

function applyPosition(x, y) {
  const style = hatStyles[hatStyleSelect.value];

  if (!style) return;

  const { rangeX, rangeY } = style.position;

  positionOffset.x = clamp(x, -rangeX, rangeX);
  positionOffset.y = clamp(y, -rangeY, rangeY);

  updateEmbroidery();
}

function updateEmbroidery() {
  const styleId = hatStyleSelect.value;
  const style = hatStyles[styleId];
  const color = selectedColor();
  const font = fontOptions[hatFontSelect.value] || fontOptions.bebas;
  const text = hatTextInput.value.trim();
  const size = Number(hatSizeInput.value);

  if (!style || !Object.hasOwn(hatColors, color)) return;

  const imagePath = `assets/mockups/${styleId}-${color}.png`;

  if (previewImage.getAttribute("src") !== imagePath) {
    previewImage.src = imagePath;
  }

  previewStage.dataset.color = color;

  sizeValue.value = `${size}%`;
  sizeValue.textContent = `${size}%`;

  const { x, y, angle, width } = style.position;
  const centerX = x + positionOffset.x;
  const centerY = y + positionOffset.y;
  const fontSize = 20 + size * 0.58;

  embroideryGroup.setAttribute(
    "transform",
    `rotate(${angle} ${centerX} ${centerY})`
  );

  embroideryLayers.forEach(layer => {
    layer.textContent = text;
    layer.setAttribute("x", centerX);
    layer.setAttribute("y", centerY);
    layer.setAttribute("font-family", font);
    layer.setAttribute("font-size", fontSize);
    layer.setAttribute("text-anchor", "middle");
    layer.removeAttribute("textLength");
    layer.removeAttribute("lengthAdjust");
  });

  if (text) {
    const measuredWidth = embroideryText.getComputedTextLength();

    if (measuredWidth > width) {
      embroideryLayers.forEach(layer => {
        layer.setAttribute("textLength", width);
        layer.setAttribute("lengthAdjust", "spacingAndGlyphs");
      });
    }
  }

  embroiderySvg.style.pointerEvents = text ? "auto" : "none";
  embroiderySvg.style.cursor = text ? "grab" : "default";
  embroiderySvg.style.touchAction = text ? "none" : "auto";
  embroiderySvg.setAttribute("tabindex", text ? "0" : "-1");
  embroiderySvg.setAttribute("aria-hidden", text ? "false" : "true");
  embroiderySvg.setAttribute("role", "group");
  embroiderySvg.setAttribute(
    "aria-label",
    "Embroidery position. Drag to move or use arrow keys."
  );

  previewLabel.textContent = `${hatColors[color]} ${style.name}`;

  previewStage.setAttribute(
    "aria-label",
    `${hatColors[color]} ${style.name}` +
    (text
      ? ` with ${text} embroidered at ${size}% size`
      : " without embroidery")
  );
}

function pointerCoordinates(event) {
  const matrix = embroiderySvg.getScreenCTM();

  if (!matrix) return null;

  const point = embroiderySvg.createSVGPoint();

  point.x = event.clientX;
  point.y = event.clientY;

  return point.matrixTransform(matrix.inverse());
}

function startDragging(event) {
  if (!hatTextInput.value.trim() || !event.isPrimary) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;

  const point = pointerCoordinates(event);

  if (!point) return;

  activeDrag = {
    pointerId: event.pointerId,
    startX: point.x,
    startY: point.y,
    offsetX: positionOffset.x,
    offsetY: positionOffset.y
  };

  embroiderySvg.setPointerCapture(event.pointerId);
  embroiderySvg.style.cursor = "grabbing";

  event.preventDefault();
}

function moveDragging(event) {
  if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;

  const point = pointerCoordinates(event);

  if (!point) return;

  const x = activeDrag.offsetX + point.x - activeDrag.startX;
  const y = activeDrag.offsetY + point.y - activeDrag.startY;

  applyPosition(x, y);
}

function finishDragging(event) {
  if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;

  activeDrag = null;
  embroiderySvg.style.cursor = "grab";

  if (embroiderySvg.hasPointerCapture(event.pointerId)) {
    embroiderySvg.releasePointerCapture(event.pointerId);
  }

  designerFeedback.textContent =
    "Embroidery repositioned. Save your design to keep this placement.";
}

embroiderySvg.addEventListener("pointerdown", startDragging);
embroiderySvg.addEventListener("pointermove", moveDragging);
embroiderySvg.addEventListener("pointerup", finishDragging);
embroiderySvg.addEventListener("pointercancel", finishDragging);

embroiderySvg.addEventListener("keydown", event => {
  if (!hatTextInput.value.trim()) return;

  const movements = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1]
  };

  const movement = movements[event.key];

  if (!movement) return;

  event.preventDefault();

  const step = event.shiftKey ? 10 : 2;

  applyPosition(
    positionOffset.x + movement[0] * step,
    positionOffset.y + movement[1] * step
  );

  designerFeedback.textContent =
    "Embroidery position adjusted. Save your design to keep it.";
});

function setDesignerOptions(
  style,
  color = "black",
  text = "",
  font = "bebas",
  size = 50,
  offsetX = 0,
  offsetY = 0
) {
  if (!Object.hasOwn(hatStyles, style)) return;

  hatStyleSelect.value = style;

  const safeColor = Object.hasOwn(hatColors, color)
    ? color
    : "black";

  const radio = designerForm.querySelector(
    `input[name="hat-color"][value="${safeColor}"]`
  );

  if (radio) radio.checked = true;

  hatFontSelect.value = Object.hasOwn(fontOptions, font)
    ? font
    : "bebas";

  hatTextInput.value = String(text).slice(0, 12);

  hatSizeInput.value = String(
    clamp(Number(size) || 50, 20, 100)
  );

  const { rangeX, rangeY } = hatStyles[style].position;

  positionOffset.x = clamp(Number(offsetX) || 0, -rangeX, rangeX);
  positionOffset.y = clamp(Number(offsetY) || 0, -rangeY, rangeY);

  updateEmbroidery();

  designerFeedback.textContent =
    "Style loaded. Customize and drag your embroidery.";
}

function createProductCard(product) {
  const style = hatStyles[product.style];
  const article = document.createElement("article");
  const image = document.createElement("img");
  const info = document.createElement("div");
  const type = document.createElement("span");
  const title = document.createElement("h3");
  const description = document.createElement("p");
  const action = document.createElement("a");

  article.className = "product-card";
  info.className = "product-info";
  type.className = "product-type";
  action.className = "product-action";

  image.src = style.image;
  image.alt = `${style.name} product concept`;
  image.loading = "lazy";

  type.textContent = style.category;
  title.textContent = product.name;
  description.textContent = product.description;

  action.href = "#design";
  action.textContent = "Customize This Style ↗";

  action.addEventListener("click", () => {
    setDesignerOptions(product.style);
  });

  info.append(type, title, description, action);
  article.append(image, info);

  return article;
}

function setFilter(filter = "all") {
  if (filter !== "all" &&
      !Object.hasOwn(hatStyles, filter)) return;

  const matches = products.filter(
    product => filter === "all" || product.style === filter
  );

  productGrid.replaceChildren(...matches.map(createProductCard));

  resultCount.textContent =
    `Showing ${matches.length} of ${products.length} styles`;

  filterButtons.forEach(button => {
    const active = button.dataset.filter === filter;

    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    setFilter(button.dataset.filter);
  });
});

$$(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    setFilter(card.dataset.category);
  });
});

hatStyleSelect.addEventListener("change", resetPosition);

designerForm.addEventListener("input", updateEmbroidery);
designerForm.addEventListener("change", updateEmbroidery);

designerForm.addEventListener("reset", () => {
  requestAnimationFrame(() => {
    resetPosition();
    updateEmbroidery();

    designerFeedback.textContent =
      "Design reset to a blank black fitted hat.";
  });
});

$("#save-design").addEventListener("click", () => {
  const design = {
    style: hatStyleSelect.value,
    color: selectedColor(),
    font: hatFontSelect.value,
    text: hatTextInput.value.trim(),
    size: Number(hatSizeInput.value),
    offsetX: positionOffset.x,
    offsetY: positionOffset.y
  };

  try {
    localStorage.setItem(
      "hat-lab-custom-design",
      JSON.stringify(design)
    );

    designerFeedback.textContent =
      "Your design and embroidery placement were saved.";
  } catch {
    designerFeedback.textContent =
      "Your browser could not save this design.";
  }
});

function restoreSavedDesign() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("hat-lab-custom-design")
    );

    if (
      saved &&
      Object.hasOwn(hatStyles, saved.style) &&
      Object.hasOwn(hatColors, saved.color) &&
      Object.hasOwn(fontOptions, saved.font) &&
      typeof saved.text === "string"
    ) {
      setDesignerOptions(
        saved.style,
        saved.color,
        saved.text,
        saved.font,
        saved.size ?? 50,
        saved.offsetX ?? 0,
        saved.offsetY ?? 0
      );

      designerFeedback.textContent =
        "Your saved design and placement were restored.";
    }
  } catch {
    return;
  }
}

$("#year").textContent = new Date().getFullYear();

setFilter();
updateEmbroidery();
restoreSavedDesign();

document.fonts?.ready.then(updateEmbroidery);
