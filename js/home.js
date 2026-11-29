/* =====================================================================
   home.js — HLAVNÁ stránka (index.html)
1. Formulár vyhľadávania dátumov → presmerovanie na rezervacia.html
2. Načítanie z databázy: izby, balíčky, recenzie
3. Vykreslenie kariet
   ===================================================================== */

const GUEST_PHOTOS = ["images/guest-1.jpg", "images/guest-2.jpg", "images/guest-3.jpg"];
let rooms = [];
let packages = [];
let reviews = [];


/* ---------- 1. Formulár vyhľadávania ---------- */
const staybar = document.getElementById("staybar");
const today = todayISO();

if (staybar) {
  if (staybar.checkIn) {
    staybar.checkIn.min = today;
    staybar.checkIn.value = "";
  }
  if (staybar.checkOut) {
    staybar.checkOut.min = today;
    staybar.checkOut.value = "";
  }

  // Ak dátum príchodu posunieme za dátum odchodu — odchod nastavíme na nasledujúci deň
  staybar.checkIn?.addEventListener("change", () => {
    if (!staybar.checkIn.value) return;
    const minOut = addDays(staybar.checkIn.value, 1);
    staybar.checkOut.min = minOut;
    if (staybar.checkOut.value && staybar.checkOut.value <= staybar.checkIn.value) {
      staybar.checkOut.value = minOut;
    }
  });

  staybar.addEventListener("submit", (event) => {
    event.preventDefault();   // nenačítať stránku znova
    const params = new URLSearchParams({
      checkIn: staybar.checkIn?.value || "",
      checkOut: staybar.checkOut?.value || "",
      guests: staybar.guests?.value || "2",
    });
    window.location.href = `rezervacia.html?${params}`;
  });
}


/* ---------- 2. Načítanie z databázy ---------- */
async function load() {
  // Tri dopyty naraz
  const [r, p, v] = await Promise.all([
    db.from("rooms").select("*").eq("is_active", true).order("sort_order"),
    db.from("packages").select("*").eq("is_active", true).order("sort_order"),
    db.from("reviews").select("id, author_name, rating, body, created_at").eq("is_published", true).order("created_at", { ascending: false }),
  ]);
  rooms = r.data || [];
  packages = p.data || [];
  reviews = v.data || [];
  render();
}


/* ---------- 3. Vykreslenie ---------- */
function render() {
  // 3.1 Karty izieb
  document.getElementById("rooms-grid").innerHTML = rooms.map((room) => `
    <a href="rezervacia.html?room=${room.slug}" class="room-card">
      <div class="room-card__photo">
        <img src="${imageFor(room.image_key)}" alt="${esc(pick(room, "name"))}" loading="lazy" />
        <span class="room-card__price">${t("common.from")} ${formatEUR(room.price_per_night)} ${t("common.perNight")}</span>
      </div>
      <div class="room-card__body">
        <h3>${esc(pick(room, "name"))}</h3>
        <p>${esc(pick(room, "description"))}</p>
        <div class="room-card__meta">
          <span><i data-lucide="users"></i>${room.capacity}</span>
          ${room.size_m2 ? `<span><i data-lucide="maximize-2"></i>${room.size_m2} m²</span>` : ""}
          <span><i data-lucide="bed-double"></i>${t("common.bookRoom")}</span>
        </div>
      </div>
    </a>`).join("");
  document.getElementById("stat-rooms").textContent = rooms.length;

  // 3.2 Balíčky
  document.getElementById("packages-grid").innerHTML = packages.map((p) => `
    <div class="package-card">
      <img src="${imageFor(p.image_key)}" alt="" loading="lazy" />
      <div class="package-card__body">
        <h3>${esc(pick(p, "name"))}</h3>
        <p>${esc(pick(p, "description"))}</p>
        <div class="package-card__foot">
          <span class="price">${t("common.from")} ${formatEUR(p.price_from)}</span>
          <a href="rezervacia.html?pkg=${p.slug}">${t("rooms.bookPackage")}</a>
        </div>
      </div>
    </div>`).join("");

  // 3.3 Tri najnovšie recenzie + priemerné hodnotenie
  document.getElementById("reviews-grid").innerHTML = reviews.slice(0, 3).map((review, i) => `
    <figure class="card review-card">
      ${starsHtml(review.rating)}
      <blockquote>„${esc(review.body)}“</blockquote>
      <figcaption><img src="${GUEST_PHOTOS[i % 3]}" alt="" loading="lazy" />${esc(review.author_name)}</figcaption>
    </figure>`).join("");

  const avg = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  document.getElementById("avg-rating").textContent = avg.toFixed(1);
  document.getElementById("avg-stars").innerHTML = starsHtml(avg);

  refreshIcons();
}

onLangChange(render);   // pri zmene jazyka prekreslíme
load();




// Krátky JS na otvorenie, výber a zatvorenie kliknutím mimo ponuky
// pre výber počtu hostí (používame data-guests-dropdown, data-guests-value, data-value)

document.querySelectorAll('[data-guests-dropdown]').forEach((dropdown) => {
  const trigger = dropdown.querySelector('.staybar__trigger');
  const valueEl = dropdown.querySelector('[data-guests-value]');
  const options = dropdown.querySelectorAll('[role="option"]');
  const nativeSelect = dropdown.querySelector('select[name="guests"]');

  const closeMenu = () => {
    dropdown.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  };

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });

  options.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = btn.dataset.value;
      valueEl.textContent = val;
      if (nativeSelect) {
        nativeSelect.value = val;
        nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      options.forEach((item) => item.setAttribute('aria-selected', String(item === btn)));
      closeMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
});



// JS pre staybar
(() => {
  const staybarEl = document.getElementById("staybar");
  if (!staybarEl || typeof flatpickr === "undefined") return;

  const checkInInput = staybarEl.querySelector('input[name="checkIn"]');
  const checkOutInput = staybarEl.querySelector('input[name="checkOut"]');
  if (!checkInInput || !checkOutInput) return;

  const isEn = () => typeof lang !== "undefined" && lang === "en";
  const getLocale = () => (isEn() ? "default" : "sk");
  const getPh = () => (isEn() ? "Select date" : "Vyberte dátum");

  const commonConfig = {
    dateFormat: "Y-m-d",
    minDate: "today",
    disableMobile: true,
    clickOpens: true,
    locale: getLocale(),
  };

  const outPicker = flatpickr(checkOutInput, commonConfig);
  const inPicker = flatpickr(checkInInput, {
    ...commonConfig,
    onChange(selectedDates) {
      if (!selectedDates[0]) return;
      const nextDay = new Date(selectedDates[0]);
      nextDay.setDate(nextDay.getDate() + 1);
      outPicker.set("minDate", nextDay);

      if (outPicker.selectedDates[0] && outPicker.selectedDates[0] <= selectedDates[0]) {
        outPicker.clear();
        checkOutInput.value = "";
      }
    },
  });

  inPicker.clear();
  outPicker.clear();
  checkInInput.value = "";
  checkOutInput.value = "";
  checkInInput.placeholder = getPh();
  checkOutInput.placeholder = getPh();

  if (typeof onLangChange === "function") {
    onLangChange(() => {
      const loc = getLocale();
      inPicker.set("locale", loc);
      outPicker.set("locale", loc);
      checkInInput.placeholder = getPh();
      checkOutInput.placeholder = getPh();
    });
  }
})();