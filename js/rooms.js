/* =====================================================================
   rooms.js — stránka „Izby a balíčky“ (izby.html)
   Načíta izby a balíčky z databázy a vykreslí ich.
   Zvyšok stránky (čo je v cene, otázky) — bežné HTML.
   ===================================================================== */

let rooms = [];
let packages = [];

async function load() {
  const [r, p] = await Promise.all([
    db.from("rooms").select("*").eq("is_active", true).order("sort_order"),
    db.from("packages").select("*").eq("is_active", true).order("sort_order"),
  ]);
  rooms = r.data || [];
  packages = p.data || [];
  render();
}

function render() {
  // Izby: fotografia vľavo/vpravo striedavo (riadi CSS: .room-row:nth-child(even))
  document.getElementById("rooms-list").innerHTML = rooms.map((room) => {
    const amenities = (lang === "en" ? room.amenities_en : room.amenities_sk) || [];
    return `
      <article class="room-row" id="${room.slug}">
        <img src="${imageFor(room.image_key)}" alt="${esc(pick(room, "name"))}" loading="lazy" />
        <div>
          <p class="eyebrow">${t("rooms.capacity")}: ${t("common.upTo")} ${room.capacity} ${t("common.persons")}${room.size_m2 ? ` · ${room.size_m2} m²` : ""}</p>
          <h2>${esc(pick(room, "name"))}</h2>
          <p class="room-row__desc">${esc(pick(room, "description"))}</p>
          <ul class="check-list">
            ${amenities.map((a) => `<li><i data-lucide="check"></i>${esc(a)}</li>`).join("")}
          </ul>
          <div class="room-row__foot">
            <p><span class="price-big">${formatEUR(room.price_per_night)}</span> <span class="muted">${t("common.perNight")}</span></p>
            <a href="rezervacia.html?room=${room.slug}" class="btn btn--gold btn--lg">${t("rooms.book")}</a>
          </div>
        </div>
      </article>`;
  }).join("");

  document.getElementById("packages-list").innerHTML = packages.map((p) => `
    <div class="package-row">
      <img src="${imageFor(p.image_key)}" alt="" loading="lazy" />
      <div class="package-row__body">
        <h3>${esc(pick(p, "name"))}</h3>
        <p>${esc(pick(p, "description"))}</p>
        <div class="package-row__foot">
          <span class="price">${t("common.from")} ${formatEUR(p.price_from)}</span>
          <a href="rezervacia.html?pkg=${p.slug}" class="btn btn--outline">${t("rooms.bookPackage")}</a>
        </div>
      </div>
    </div>`).join("");

  refreshIcons();
}

onLangChange(render);
load();