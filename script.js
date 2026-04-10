const defaultItems = [
  "Ячейка 1",
  "Ячейка 2",
  "Приз",
  "Удача",
  "Сюрприз",
  "Бонус",
];

const segmentPalette = [
  "#F06F34",
  "#F6A240",
  "#F8D463",
  "#7BC38C",
  "#3AA6B9",
  "#4676D7",
  "#9C59D1",
  "#E86D97",
];

const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const spinButton = document.getElementById("spinButton");
const addItemButton = document.getElementById("addItemButton");
const itemsList = document.getElementById("itemsList");
const itemTemplate = document.getElementById("itemTemplate");
const resultText = document.getElementById("resultText");

let items = [...defaultItems];
let spinCount = 0;
let isSpinning = false;
let absoluteRotation = 0;

function setEditorDisabled(disabled) {
  document.querySelectorAll(".item-input, .icon-button").forEach((element) => {
    element.disabled = disabled;
  });
  addItemButton.disabled = disabled;
}

function renderItems() {
  itemsList.innerHTML = "";

  items.forEach((item, index) => {
    const row = itemTemplate.content.firstElementChild.cloneNode(true);
    const number = row.querySelector(".item-index");
    const input = row.querySelector(".item-input");
    const removeButton = row.querySelector(".icon-button");

    number.textContent = index + 1;
    input.value = item;
    input.addEventListener("input", (event) => {
      items[index] = event.target.value.slice(0, 32);
      drawWheel();
    });

    removeButton.addEventListener("click", () => {
      if (items.length <= 2) {
        resultText.textContent = "Нужно оставить минимум две ячейки.";
        return;
      }

      items.splice(index, 1);
      if (spinCount > 0) {
        spinCount = 0;
      }
      renderItems();
      drawWheel();
      resultText.textContent = "Список изменился, сценарий первых двух попыток сброшен.";
    });

    itemsList.appendChild(row);
  });
}

function normalizeItems() {
  return items.map((item, index) => {
    const cleaned = item.trim();
    return cleaned || `Ячейка ${index + 1}`;
  });
}

function drawWheel() {
  const entries = normalizeItems();
  const count = entries.length;
  const size = canvas.width;
  const center = size / 2;
  const radius = center - 36;
  const angleStep = (Math.PI * 2) / count;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(center, center);

  for (let index = 0; index < count; index += 1) {
    const startAngle = -Math.PI / 2 + index * angleStep;
    const endAngle = startAngle + angleStep;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = segmentPalette[index % segmentPalette.length];
    ctx.fill();

    ctx.save();
    ctx.rotate(startAngle + angleStep / 2);
    ctx.translate(radius * 0.62, 0);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fffdf6";
    ctx.font = "700 24px Aptos, Trebuchet MS, sans-serif";

    wrapText(entries[index], 0, 0, radius * 0.42, 26);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(75, 38, 0, 0.15)";
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fillStyle = "#fff7eb";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#b7582b";
  ctx.stroke();

  ctx.fillStyle = "#7d230f";
  ctx.font = "700 18px Aptos, Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("СТОП", 0, 2);
  ctx.restore();
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = "";

  words.forEach((word) => {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;
    const width = ctx.measureText(nextLine).width;

    if (width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = nextLine;
    }
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  const offsetY = ((lines.length - 1) * lineHeight) / 2;
  lines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, x, y - offsetY + index * lineHeight);
  });
}

function getTargetIndex(count) {
  if (spinCount === 0) {
    return 0;
  }

  if (spinCount === 1) {
    return 1;
  }

  return Math.floor(Math.random() * count);
}

function spinWheel() {
  if (isSpinning || items.length < 2) {
    return;
  }

  const entries = normalizeItems();
  const count = entries.length;
  const targetIndex = getTargetIndex(count);
  const slice = 360 / count;
  const centerOfSlice = slice * targetIndex + slice / 2;
  const targetRotation = (360 - centerOfSlice) % 360;
  const currentRotation = ((absoluteRotation % 360) + 360) % 360;
  const extraTurns = 6 + Math.floor(Math.random() * 3);
  const deltaRotation = extraTurns * 360 + ((targetRotation - currentRotation + 360) % 360);
  const finalRotation = absoluteRotation + deltaRotation;

  isSpinning = true;
  spinButton.disabled = true;
  setEditorDisabled(true);
  canvas.style.transform = `rotate(${finalRotation}deg)`;
  resultText.textContent = "Колесо крутится...";

  window.setTimeout(() => {
    absoluteRotation = finalRotation;
    isSpinning = false;
    spinCount += 1;
    spinButton.disabled = false;
    setEditorDisabled(false);
    resultText.textContent = `Выпало: ${entries[targetIndex]} (ячейка ${targetIndex + 1})`;
  }, 5200);
}

function addItem() {
  items.push(`Ячейка ${items.length + 1}`);
  spinCount = 0;
  renderItems();
  drawWheel();
  resultText.textContent = "Новая ячейка добавлена. Сценарий первых двух попыток начат заново.";
}

spinButton.addEventListener("click", spinWheel);
addItemButton.addEventListener("click", addItem);

renderItems();
drawWheel();
setEditorDisabled(false);
