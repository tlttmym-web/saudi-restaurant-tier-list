const tiers = [
  { id: "historic", label: "تاريخي", hint: "ما يتكرر", color: "#ffc87a", pale: "#342a20" },
  { id: "excellent", label: "ممتاز", hint: "اختيار مضمون", color: "#9ce5c0", pale: "#1d332c" },
  { id: "good", label: "حليو", hint: "يمشي الحال", color: "#a9c5ff", pale: "#202d40" },
  { id: "not-bad", label: "نوت باد", hint: "مو سيئ", color: "#d4b4ff", pale: "#30253c" },
  { id: "overrated", label: "منفوخ", hint: "ما يستاهل الضجة", color: "#ff9fbc", pale: "#3b2530" },
];

const restaurants = [
  { id: "kfc", name: "كنتاكي", subtitle: "KFC", logo: "assets/logos/kfc.svg", mark: "K", color: "#d83739" },
  { id: "shawaya", name: "شواية الخليج", subtitle: "Shawaya Al Khaleej", mark: "ش", color: "#b55b32" },
  { id: "hardees", name: "هارديز", subtitle: "Hardee's", mark: "H", color: "#db5940" },
  { id: "shawarmer", name: "شاورمر", subtitle: "Shawarmer", logo: "assets/logos/shawarmer.svg", mark: "ش", color: "#9461bd" },
  { id: "albaik", name: "البيك", subtitle: "Albaik", logo: "assets/logos/albaik.svg", mark: "ب", color: "#e5aa35" },
  { id: "burgerizzr", name: "برغرايزر", subtitle: "Burgerizzr", mark: "B", color: "#56a37c" },
  { id: "mcdonalds", name: "ماكدونالدز", subtitle: "McDonald's", logo: "assets/logos/mcdonalds.svg", mark: "M", color: "#e34646" },
  { id: "kudu", name: "كودو", subtitle: "Kudu", logo: "assets/logos/kudu.svg", mark: "K", color: "#dc8b45" },
  { id: "pizza-hut", name: "بيتزا هت", subtitle: "Pizza Hut", logo: "assets/logos/pizza-hut.svg", mark: "P", color: "#d6424a" },
  { id: "dominos", name: "دومينوز بيتزا", subtitle: "Domino's Pizza", logo: "assets/logos/dominos.svg", mark: "D", color: "#5278ce" },
  { id: "altazaj", name: "الطازج", subtitle: "Al Tazaj", mark: "ط", color: "#5ba477" },
  { id: "romansiah", name: "الرومانسية", subtitle: "Al Romansiah", logo: "assets/logos/romansiah.svg", mark: "ر", color: "#b2855d" },
  { id: "subway", name: "صب واي", subtitle: "Subway", logo: "assets/logos/subway.svg", mark: "S", color: "#64ae61" },
  { id: "herfy", name: "هرفي", subtitle: "Herfy", mark: "هـ", color: "#42a9b5" },
  { id: "burger-king", name: "برجر كينج", subtitle: "Burger King", logo: "assets/logos/burger-king.svg", mark: "B", color: "#d87a43" },
];

const storageKey = "t7l7o-saudi-restaurant-tier-list-v1";
const shortSiteUrl = "https://is.gd/HDybLE";
const tierList = document.querySelector("#tier-list");
const pool = document.querySelector("#restaurant-pool");
const toast = document.querySelector("#toast");
const assignments = {};
let selectedId = null;
let toastTimer;
let storageWarningShown = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(assignments));
  } catch {
    if (!storageWarningShown) {
      showToast("تعذر حفظ الترتيب تلقائيًا على هذا الجهاز.");
      storageWarningShown = true;
    }
  }
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;
    for (const [restaurantId, tierId] of Object.entries(saved)) {
      if (restaurants.some((restaurant) => restaurant.id === restaurantId) && tiers.some((tier) => tier.id === tierId)) {
        assignments[restaurantId] = tierId;
      }
    }
  } catch {
    showToast("تعذر استعادة الترتيب المحفوظ؛ تقدر تبدأ قائمة جديدة.");
  }
}

function cardMarkup(restaurant, isPlaced = false) {
  const isSelected = selectedId === restaurant.id;
  const visual = restaurant.logo
    ? `<img class="restaurant-logo" src="${restaurant.logo}" alt="" loading="lazy" decoding="async">`
    : `<span class="restaurant-mark">${restaurant.mark}</span>`;
  const card = `
    <button class="restaurant-card${isPlaced ? " in-tier" : ""}${isSelected ? " is-selected" : ""}"
      type="button" draggable="true" data-restaurant="${restaurant.id}"
      aria-pressed="${isSelected}" aria-label="${restaurant.name}${isPlaced ? "، مصنف" : "، غير مصنف"}">
      <span class="restaurant-icon" style="background:${restaurant.color}24;color:${restaurant.color}" aria-hidden="true">${visual}</span>
      <span class="restaurant-name">${restaurant.name}<span class="restaurant-subtitle">${restaurant.subtitle}</span></span>
    </button>`;
  if (!isPlaced) return card;
  return `<span class="placed-card">${card}<button class="return-card" type="button" data-return="${restaurant.id}" aria-label="إرجاع ${restaurant.name} إلى المطاعم">↶</button></span>`;
}

function render() {
  tierList.innerHTML = tiers.map((tier) => {
    const members = restaurants.filter((restaurant) => assignments[restaurant.id] === tier.id);
    const cards = members.map((restaurant) => cardMarkup(restaurant, true)).join("");
    const placeholder = members.length ? "" : '<span class="drop-placeholder"><span aria-hidden="true">＋</span> اسحب مطعماً إلى هنا</span>';
    return `
      <section class="tier-lane" data-tier="${tier.id}" aria-label="تصنيف ${tier.label}">
        <div class="tier-label" style="background:${tier.color}">
          <span class="tier-label-copy">${tier.label}<small>${tier.hint}</small></span>
          <span class="tier-count">${members.length}</span>
        </div>
        <div class="tier-drop${selectedId ? " is-target" : ""}" data-tier="${tier.id}" role="button" tabindex="0" aria-label="إضافة المطعم المحدد إلى ${tier.label}">
          ${cards}${placeholder}
        </div>
      </section>`;
  }).join("");

  const unranked = restaurants.filter((restaurant) => !assignments[restaurant.id]);
  pool.innerHTML = unranked.map((restaurant) => cardMarkup(restaurant)).join("");
  document.querySelector("#remaining-count").textContent = `(${unranked.length})`;
  document.querySelector("#empty-note").hidden = unranked.length !== 0;
  const ranked = restaurants.length - unranked.length;
  document.querySelector("#progress-label").textContent = ranked
    ? `صنّفت ${ranked} من ${restaurants.length} مطعماً`
    : "ابدأ بتصنيف المطاعم";
}

function assignRestaurant(restaurantId, tierId) {
  const restaurant = restaurants.find((item) => item.id === restaurantId);
  const tier = tiers.find((item) => item.id === tierId);
  if (!restaurant || !tier) return;
  assignments[restaurantId] = tierId;
  selectedId = null;
  persist();
  render();
  showToast(`تم تصنيف ${restaurant.name} ضمن «${tier.label}».`);
}

function returnToPool(restaurantId) {
  delete assignments[restaurantId];
  if (selectedId === restaurantId) selectedId = null;
  persist();
  render();
}

function handleCardClick(event) {
  const returnButton = event.target.closest("[data-return]");
  if (returnButton) {
    event.stopPropagation();
    returnToPool(returnButton.dataset.return);
    return;
  }
  const card = event.target.closest("[data-restaurant]");
  if (!card) return;
  const restaurantId = card.dataset.restaurant;
  selectedId = selectedId === restaurantId ? null : restaurantId;
  render();
  if (selectedId) showToast("اختر تصنيفًا لإضافة المطعم إليه.");
}

function handleDrop(target, restaurantId) {
  if (!restaurantId) return;
  const tierId = target.dataset.tier;
  if (tierId) assignRestaurant(restaurantId, tierId);
  else if (target.id === "restaurant-pool") returnToPool(restaurantId);
}

function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function drawText(context, text, x, y, font, color, align = "right") {
  context.font = font;
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = "middle";
  context.fillText(text, x, y);
}

async function loadLogoImages() {
  const entries = await Promise.all(restaurants.filter((restaurant) => restaurant.logo).map((restaurant) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([restaurant.id, image]);
    image.onerror = () => reject(new Error(`Could not load logo: ${restaurant.logo}`));
    image.src = new URL(restaurant.logo, document.baseURI).href;
  })));
  return new Map(entries);
}

async function createPng() {
  const logoImages = await loadLogoImages();
  const scale = 2;
  const width = 1600;
  const margin = 64;
  const labelWidth = 250;
  const cardWidth = 220;
  const cardHeight = 78;
  const cardGap = 12;
  const columns = 5;
  const rows = tiers.map((tier) => ({
    tier,
    members: restaurants.filter((restaurant) => assignments[restaurant.id] === tier.id),
  }));
  const heights = rows.map(({ members }) => Math.max(130, Math.ceil(members.length / columns) * (cardHeight + cardGap) + 35));
  const boardTop = 216;
  const footerHeight = 100;
  const height = boardTop + heights.reduce((total, rowHeight) => total + rowHeight + 10, 0) + footerHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  context.scale(scale, scale);
  context.fillStyle = "#101225";
  context.fillRect(0, 0, width, height);
  context.direction = "rtl";
  drawText(context, "تير ليست مطاعم السعودية", width - margin, 70, "800 42px sans-serif", "#f7f5ff");
  drawText(context, "ترتيبي الشخصي · اصنع قائمتك وشاركها", width - margin, 120, "500 21px sans-serif", "#a9a8c0");
  roundedRect(context, margin, 155, width - margin * 2, 1, 1);
  context.fillStyle = "#ffffff22";
  context.fill();

  let y = boardTop;
  rows.forEach(({ tier, members }, index) => {
    const rowHeight = heights[index];
    roundedRect(context, margin, y, width - margin * 2, rowHeight, 13);
    context.fillStyle = "#181a31";
    context.fill();
    roundedRect(context, width - margin - labelWidth, y, labelWidth, rowHeight, 13);
    context.fillStyle = tier.color;
    context.fill();
    context.fillStyle = tier.color;
    context.fillRect(width - margin - labelWidth, y + 13, 10, rowHeight - 26);
    drawText(context, tier.label, width - margin - 35, y + rowHeight / 2 - 12, "800 25px sans-serif", "#201a2a");
    drawText(context, `${members.length} مطعم`, width - margin - 35, y + rowHeight / 2 + 19, "500 14px sans-serif", "#241e2eaa");
    if (!members.length) {
      drawText(context, "—", width - margin - labelWidth - 28, y + rowHeight / 2, "500 22px sans-serif", "#64657e");
    }
    members.forEach((restaurant, itemIndex) => {
      const column = itemIndex % columns;
      const line = Math.floor(itemIndex / columns);
      const x = width - margin - labelWidth - 24 - (column + 1) * cardWidth - column * cardGap;
      const cardY = y + 17 + line * (cardHeight + cardGap);
      roundedRect(context, x, cardY, cardWidth, cardHeight, 10);
      context.fillStyle = "#22243d";
      context.fill();
      roundedRect(context, x + cardWidth - 57, cardY + 13, 40, 40, 10);
      const logoImage = logoImages.get(restaurant.id);
      if (logoImage) {
        context.fillStyle = "#ffffff";
        context.fill();
        const imageScale = Math.min(32 / logoImage.naturalWidth, 32 / logoImage.naturalHeight);
        const imageWidth = logoImage.naturalWidth * imageScale;
        const imageHeight = logoImage.naturalHeight * imageScale;
        context.drawImage(logoImage, x + cardWidth - 37 - imageWidth / 2, cardY + 33 - imageHeight / 2, imageWidth, imageHeight);
      } else {
        context.fillStyle = restaurant.color;
        context.globalAlpha = 0.22;
        context.fill();
        context.globalAlpha = 1;
        drawText(context, restaurant.mark, x + cardWidth - 37, cardY + 34, "700 20px sans-serif", restaurant.color, "center");
      }
      drawText(context, restaurant.name, x + cardWidth - 69, cardY + 29, "700 16px sans-serif", "#f5f2ff");
      drawText(context, restaurant.subtitle, x + cardWidth - 69, cardY + 51, "500 11px sans-serif", "#999bb3");
    });
    y += rowHeight + 10;
  });
  drawText(context, "رتّبها على ذوقك", width - margin, height - 46, "600 15px sans-serif", "#9a9bb2");
  drawText(context, "@T7l7o", margin, height - 46, "700 17px Arial, sans-serif", "#b6a2ff", "left");
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG export failed")), "image/png");
  });
}

async function savePng() {
  try {
    const blob = await createPng();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "saudi-restaurant-tier-list.png";
    link.click();
    URL.revokeObjectURL(url);
    showToast("تم حفظ قائمتك كصورة PNG.");
  } catch (error) {
    console.error("Could not export tier list:", error);
    showToast("ما قدرنا نحفظ الصورة. جرّب مرة ثانية.");
  }
}

function shareOnX() {
  const text = `تقييمي لمطاعم السعودية\nوش رأيكم بترتيبي؟\nصنعت القائمة مع @T7l7o`;
  const shareUrl = new URL("https://twitter.com/intent/tweet");
  shareUrl.searchParams.set("text", text);
  shareUrl.searchParams.set("url", shortSiteUrl);
  window.open(shareUrl.toString(), "_blank", "noopener,noreferrer");
  showToast("فتحنا مسودة التغريدة. احفظ PNG وأرفقها في X إذا تبي.");
}

async function copyShortLink() {
  try {
    await navigator.clipboard.writeText(shortSiteUrl);
    showToast("تم نسخ الرابط المختصر.");
  } catch (error) {
    console.error("Could not copy the short link:", error);
    showToast(`انسخ الرابط يدويًا: ${shortSiteUrl}`);
  }
}

restore();
render();

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-return]")) {
    returnToPool(event.target.closest("[data-return]").dataset.return);
    return;
  }
  if (event.target.closest("[data-restaurant]")) handleCardClick(event);
});

tierList.addEventListener("click", (event) => {
  const drop = event.target.closest(".tier-drop");
  if (!drop || !selectedId) return;
  assignRestaurant(selectedId, drop.dataset.tier);
});

tierList.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".tier-drop") && selectedId) {
    event.preventDefault();
    assignRestaurant(selectedId, event.target.dataset.tier);
  }
});

document.addEventListener("dragstart", (event) => {
  const card = event.target.closest("[data-restaurant]");
  if (!card || !event.dataTransfer) return;
  event.dataTransfer.setData("text/plain", card.dataset.restaurant);
  event.dataTransfer.effectAllowed = "move";
  card.classList.add("is-dragging");
});

document.addEventListener("dragend", (event) => event.target.closest("[data-restaurant]")?.classList.remove("is-dragging"));

for (const dropTarget of [tierList, pool]) {
  dropTarget.addEventListener("dragover", (event) => {
    const target = event.target.closest(".tier-drop, #restaurant-pool");
    if (!target) return;
    event.preventDefault();
    target.classList.add(target.id === "restaurant-pool" ? "is-over" : "is-over");
  });
  dropTarget.addEventListener("dragleave", (event) => {
    if (!dropTarget.contains(event.relatedTarget)) {
      dropTarget.querySelectorAll(".is-over").forEach((target) => target.classList.remove("is-over"));
    }
  });
  dropTarget.addEventListener("drop", (event) => {
    const target = event.target.closest(".tier-drop, #restaurant-pool");
    if (!target) return;
    event.preventDefault();
    dropTarget.querySelectorAll(".is-over").forEach((element) => element.classList.remove("is-over"));
    handleDrop(target, event.dataTransfer?.getData("text/plain"));
  });
}

document.querySelector("#save-button").addEventListener("click", savePng);
document.querySelector("#copy-link-button").addEventListener("click", copyShortLink);
document.querySelector("#share-button").addEventListener("click", shareOnX);
document.querySelector("#reset-button").addEventListener("click", () => {
  if (!Object.keys(assignments).length) {
    showToast("ما فيه ترتيب محفوظ لإعادة ضبطه.");
    return;
  }
  if (!window.confirm("ترجع كل المطاعم إلى قائمة الاختيار؟")) return;
  for (const restaurantId of Object.keys(assignments)) delete assignments[restaurantId];
  selectedId = null;
  persist();
  render();
  showToast("تمت إعادة القائمة.");
});
