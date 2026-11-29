/* =====================================================================
   common.js — SPOLOČNÝ KÓD pre všetky stránky
   ---------------------------------------------------------------------
   Poradie načítania na každej stránke (v dolnej časti <body>):
1. supabase-js (knižnica na prácu s databázou, z internetu)
2. lucide (ikony, z internetu)
3. js/config.js        — nastavenia
4. js/translations.js  — texty
5. js/common.js        — tento súbor
6. js/<stránka>.js    — kód konkrétnej stránky
   Sekcie súboru:
1. Databáza
2. Jazyk (SK / EN)
3. Pomocné funkcie: ceny, dátumy, bezpečné HTML, hviezdičky
4. Kontakty z config.js → do HTML
5. Hlavička: rolovanie, aktívne menu, mobilné menu
6. Chyby databázy → zrozumiteľný text
7. Spustenie
   ===================================================================== */


/* ---------- 1. Databáza ----------
   db — je „klient“ databázy. Príklady:
     const { data, error } = await db.from("rooms").select("*");
     const { error } = await db.from("reviews").insert({ ... });          */
const db = window.supabase.createClient(DB_URL, DB_KEY);


/* ---------- 2. Jazyk ---------- */
const LANG_KEY = "horsky-sen-lang";            // kde si prehliadač pamätá voľbu jazyka
let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "sk";
const langListeners = [];                     // funkcie, ktoré treba znova spustiť pri zmene jazyka

/** Vráti text podľa kľúča: t("nav.home") → "Úvod".
-  vars dosadí hodnoty: t("book.left", { n: 2 }) → "Zostávajú 2" */
function t(key, vars = {}) {
  let text = TRANSLATIONS[lang][key] ?? TRANSLATIONS.sk[key] ?? key;
  const all = { in: HOTEL.checkIn, out: HOTEL.checkOut, ...vars };
  for (const name in all) text = text.replace(`{${name}}`, all[name]);
  return text;
}

/** Zoberie z riadku databázy pole v potrebnom jazyku: pick(room, "name") → room.name_sk alebo room.name_en */
function pick(row, field) {
  return row[`${field}_${lang}`] || row[`${field}_sk`] || "";
}

/** Prejde všetky prvky s data-i18n a vloží do nich text v aktuálnom jazyku */
function applyTranslations() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nLabel));
  });
  document.querySelectorAll(".lang-switch button").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === lang);
  });
}

function setLang(newLang) {
  lang = newLang;
  localStorage.setItem(LANG_KEY, newLang);
  applyTranslations();
  langListeners.forEach((fn) => fn());   // prekreslíme údaje z databázy v novom jazyku
  refreshIcons();
}

/** Stránka môže požiadať: „keď sa zmení jazyk — zavolaj moju funkciu“ */
function onLangChange(fn) {
  langListeners.push(fn);
}


/* ---------- 3. Pomocné funkcie ---------- */

/** 120 → "120 €" (formát závisí od jazyka) */
function formatEUR(value) {
  const n = Number(value);
  return new Intl.NumberFormat(lang === "sk" ? "sk-SK" : "en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  }).format(n);
}

/** Dátum → "2026-12-20" (formát, ktorému rozumejú <input type="date"> a databáza) */
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "2026-12-20" → objekt Date (bez posunu časového pásma) */
function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function todayISO() {
  return toISODate(new Date());
}

/** addDays("2026-12-20", 3) → "2026-12-23" */
function addDays(iso, days) {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** Počet nocí medzi dátumom príchodu a odchodu */
function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const diff = (parseISODate(checkOut) - parseISODate(checkIn)) / 86400000;
  return Math.max(0, Math.round(diff));
}

/** "2026-12-20" → "20. 12. 2026" / "20 Dec 2026" */
function formatDate(iso, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "—";
  const date = iso.length === 10 ? parseISODate(iso) : new Date(iso);
  return date.toLocaleDateString(lang === "sk" ? "sk-SK" : "en-GB", options);
}

/** OCHRANA: text od hostí (meno, recenzia) pred vložením do HTML
-  preženieme cez esc(), aby nikto nemohol vložiť vlastný kód na stránku. */
function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** HTML piatich hviezdičiek: starsHtml(4) → ★★★★☆ */
function starsHtml(value) {
  let html = `<span class="stars" aria-label="${value} / 5">`;
  for (let i = 1; i <= 5; i++) {
    html += `<i data-lucide="star" class="${i <= Math.round(value) ? "is-on" : ""}"></i>`;
  }
  return html + "</span>";
}

/** Cesta k fotografii podľa image_key z databázy */
function imageFor(key) {
  return IMAGES[key] || IMAGES["room-standard"];
}

/** Premení všetky <i data-lucide="..."> na ikony. Voláme po každom vykreslení. */
function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

/** Telefón → odkaz tel: (bez medzier) */
function telHref(phone) {
  return "tel:" + phone.replace(/\s+/g, "");
}

/** Krátke vyskakovacie oznámenie v dolnej časti obrazovky (používa sa v administrácii) */
function toast(message, type = "ok") {
  const box = document.createElement("div");
  box.className = `toast toast--${type}`;
  box.textContent = message;
  document.body.append(box);
  setTimeout(() => box.remove(), 3000);
}

/** Tlačidlo „Odosielam…“ kým sa formulár odosiela */
function setBusy(button, busy) {
  button.disabled = busy;
  if (busy) {
    button.dataset.label = button.textContent;
    button.textContent = t("common.sending");
  } else if (button.dataset.label) {
    button.textContent = button.dataset.label;
  }
}


/* ---------- 4. Kontakty z config.js → do HTML ----------
   V HTML píšeme napríklad:  <a data-phone="hotel"></a>
   a sem sa automaticky dosadí číslo a odkaz z config.js. */
function fillContacts() {
  document.querySelectorAll("[data-phone]").forEach((el) => {
    const phone = HOTEL.phones[el.dataset.phone];
    if (el.tagName === "A") el.href = telHref(phone);
    const target = el.querySelector(".js-text") || el;
    target.textContent = phone;
  });
  document.querySelectorAll("[data-phone-link]").forEach((el) => {
    el.href = telHref(HOTEL.phones[el.dataset.phoneLink]);   // iba odkaz, text je vlastný
  });
  document.querySelectorAll("[data-email]").forEach((el) => {
    el.href = `mailto:${HOTEL.email}`;
    (el.querySelector(".js-text") || el).textContent = HOTEL.email;
  });
  document.querySelectorAll("[data-address]").forEach((el) => {
    el.textContent = `${HOTEL.street}, ${HOTEL.city}`;
  });
  document.querySelectorAll("[data-social]").forEach((el) => {
    el.href = HOTEL[el.dataset.social];
  });
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}


/* ---------- 5. Hlavička ---------- */
function setupHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  // 5.1 Priehľadná hlavička nad fotkou → tmavá, keď sa stránka posunie.
  //     Na stránkach s <body data-solid-header> je vždy tmavá.
  const alwaysSolid = document.body.hasAttribute("data-solid-header");
  const update = () => header.classList.toggle("is-solid", alwaysSolid || window.scrollY > 40);
  update();
  window.addEventListener("scroll", update, { passive: true });

  // 5.2 Zvýrazníme položku menu aktuálnej stránky (<body data-page="rooms"> ↔ <a data-nav="rooms">)
  const page = document.body.dataset.page;
  document.querySelectorAll(`[data-nav="${page}"]`).forEach((a) => a.classList.add("is-active"));

  // 5.3 Mobilné menu (tlačidlo ☰ a tlačidlo ✕)
  const panel = document.querySelector(".mobile-menu");
  const setOpen = (open) => {
    panel.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
  };
  header.querySelector(".menu-toggle")?.addEventListener("click", () => setOpen(true));
  panel?.querySelector(".mobile-menu__close")?.addEventListener("click", () => setOpen(false));
  panel?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));

  // 5.4 Prepínač jazyka SK / EN
  document.querySelectorAll(".lang-switch button").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });
}


/* ---------- 6. Chyby databázy → zrozumiteľný text ----------
   Databáza sama overuje rezerváciu a vracia kódy chýb
   (NOT_AVAILABLE, DATE_IN_PAST ...). Tu ich prekladáme pre hosťa. */
function dbErrorKey(message = "") {
  if (message.includes("NOT_AVAILABLE")) return "book.err.notAvailable";
  if (message.includes("DATE_IN_PAST")) return "book.err.past";
  if (message.includes("STAY_TOO_LONG")) return "book.err.tooLong";
  if (message.includes("TOO_MANY_GUESTS") || message.includes("INVALID_GUESTS")) return "book.err.guests";
  if (message.includes("INVALID_DATES")) return "book.err.dates";
  if (message.includes("OUTSIDE_HOURS")) return "rest.err.hours";
  if (/INVALID_(NAME|EMAIL|PHONE)/.test(message)) return "book.err.contact";
  return "common.error";
}



/* ---------- Zobrazovanie prvkov pri posúvaní ---------- */
function setupScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const targets = document.querySelectorAll("main section .container, .room-card, .review-card, .package-card");
  
  if (!targets.length || !("IntersectionObserver" in window)) return;

  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  const toAnimate = [];

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    // Prvky, ktoré sú už viditeľné alebo takmer viditeľné na začiatku, neskrývame
    if (rect.top > viewHeight * 0.92) {
      el.setAttribute("data-reveal", "pending");
      toAnimate.push(el);
    }
  });

  if (!toAnimate.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-reveal", "visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  toAnimate.forEach((el) => observer.observe(el));
}



/* ---------- 7. Spustenie (vykoná sa na každej stránke) ---------- */
fillContacts();
applyTranslations();
setupHeader();
refreshIcons();




// Animácia akordeónu
function setupFaqScrollStagger() {
  const faq = document.querySelector('[data-page="rooms"] .faq');
  const items = faq ? faq.querySelectorAll("details") : [];
  if (!faq || !items.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-inview"));
    return;
  }

  let lastScrollY = window.scrollY;
  let scrollDir = "down";

  const syncDirection = () => {
    const currentY = window.scrollY;
    if (Math.abs(currentY - lastScrollY) < 2) return;
    scrollDir = currentY > lastScrollY ? "down" : "up";
    faq.classList.toggle("is-scroll-up", scrollDir === "up");
    lastScrollY = currentY;
  };

  window.addEventListener("scroll", syncDirection, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      syncDirection();
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
        } else {
          entry.target.classList.remove("is-inview");
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

setupFaqScrollStagger();