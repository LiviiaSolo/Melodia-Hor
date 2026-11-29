/* ================================
 restaurant.js — (restauracia.html)
1. Menu z databázy + filtrovanie podľa kategórií
2. Formulár na rezerváciu stola
   ================================ */

const CATEGORIES = ["starters", "soups", "mains", "pasta", "desserts", "drinks"];
let menu = [];
let activeCategory = "all";


/* ---------- 1. Menu ---------- */
async function loadMenu() {
  const { data } = await db
    .from("menu_items")
    .select("*")
    .eq("is_available", true)      
    .order("category")
    .order("sort_order");
  menu = data || [];
  renderMenu();
}

function renderMenu() {
  // Tlačidlá kategórií
  document.getElementById("menu-chips").innerHTML = ["all", ...CATEGORIES].map((c) => `
    <button type="button" class="chip ${c === activeCategory ? "is-active" : ""}" data-cat="${c}">${t("rest.cat." + c)}</button>`).join("");

  // Riad
  const items = activeCategory === "all" ? menu : menu.filter((m) => m.category === activeCategory);
  document.getElementById("menu-list").innerHTML = items.map((m) => `
    <li class="menu-item">
      <div class="menu-item__head">
        <h3>${esc(pick(m, "name"))}</h3>
        <span class="menu-item__dots"></span>
        <span class="menu-item__price">${formatEUR(m.price)}</span>
      </div>
      <p>${esc(pick(m, "description"))}</p>
      <div class="menu-item__tags">
        ${m.portion ? `<span>${esc(m.portion)}</span>` : ""}
        ${m.is_hit ? `<span class="badge badge--gold"><i data-lucide="star"></i>${t("rest.hit")}</span>` : ""}
        ${(m.tags || []).map((tag) => `<span class="badge">${t("rest.tag." + tag)}</span>`).join("")}
      </div>
    </li>`).join("");
  refreshIcons();
}

document.getElementById("menu-chips").addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  activeCategory = chip.dataset.cat;
  renderMenu();
});


/* ---------- 2. Rezervácia stola ---------- */
const $ = (id) => document.getElementById(id);
const today = todayISO();

// Čas: každých 30 minút od 11:00 do 21:30
for (let h = 11; h <= 21; h++) {
  for (const m of ["00", "30"]) {
    const slot = `${String(h).padStart(2, "0")}:${m}`;
    $("t-time").add(new Option(slot, slot));
  }
}
$("t-time").value = "19:00";
for (let n = 1; n <= 12; n++) $("t-guests").add(new Option(n, n));
$("t-guests").value = 2;
$("t-date").min = today;
$("t-date").value = today;

function showTableError(key) {
  $("t-error").hidden = !key;
  if (key) $("t-error").textContent = t(key);
}

$("table-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showTableError(null);
  const name = $("t-name").value.trim();
  const phone = $("t-phone").value.trim();
  if (!$("t-date").value || $("t-date").value < today) return showTableError("rest.err.past");
  if (name.length < 2 || phone.length < 6) return showTableError("book.err.contact");

  setBusy($("t-submit"), true);
  const { error } = await db.from("table_reservations").insert({
    reservation_date: $("t-date").value,
    reservation_time: $("t-time").value,
    guests: Number($("t-guests").value),
    guest_name: name,
    phone,
    email: $("t-email").value.trim(),
    note: $("t-note").value.trim(),
  });
  setBusy($("t-submit"), false);
  if (error) return showTableError(dbErrorKey(error.message));

  $("table-form").hidden = true;
  $("table-done").hidden = false;
});

// Čistenie formulára
$("t-again").addEventListener("click", () => {
  $("table-form").reset();
  $("t-date").value = today;
  $("t-time").value = "19:00";
  $("t-guests").value = 2;
  $("t-time").dispatchEvent(new Event("change", { bubbles: true }));
  $("t-guests").dispatchEvent(new Event("change", { bubbles: true }));
  $("table-done").hidden = true;
  $("table-form").hidden = false;
});

onLangChange(renderMenu);
loadMenu();


// Kalendár, čas a počet hostí
(() => {
  const tableForm = document.getElementById("table-form");
  if (!tableForm) return;

  const dateInput = document.getElementById("t-date");
  const timeSelect = document.getElementById("t-time");
  const guestsSelect = document.getElementById("t-guests");

  const isEn = () => typeof lang !== "undefined" && lang === "en";
  const getLocale = () => (isEn() ? "default" : "sk");
  const getPh = () => (isEn() ? "Select date" : "Vyberte dátum");

  /* 1. Kalendár Dátum */
  let dateFp = null;
  if (dateInput && typeof flatpickr !== "undefined") {
    const initialVal = dateInput.value || "";
    dateInput.placeholder = getPh();

    dateFp = flatpickr(dateInput, {
      dateFormat: "Y-m-d",
      minDate: "today",
      disableMobile: true,
      clickOpens: true,
      locale: getLocale(),
      defaultDate: initialVal || null,
      onChange() {
        dateInput.dispatchEvent(new Event("change", { bubbles: true }));
      },
    });

    if (initialVal) {
      dateFp.setDate(initialVal, false);
    } else {
      dateFp.clear();
      dateInput.value = "";
    }

    if (typeof onLangChange === "function") {
      onLangChange(() => {
        dateFp.set("locale", getLocale());
        dateInput.placeholder = getPh();
      });
    }
  }

  /* Panel <select> */
  function initPanelDropdown({ dropdownSelector, valueSelector, panelSelector, selectEl }) {
    const dropdown = tableForm.querySelector(dropdownSelector);
    if (!dropdown || !selectEl) return;

    const trigger = dropdown.querySelector(".booking-dropdown__trigger");
    const valueEl = dropdown.querySelector(valueSelector);
    const panel = dropdown.querySelector(panelSelector);
    if (!trigger || !valueEl || !panel) return;

    const rebuild = () => {
      const opts = Array.from(selectEl.options);
      panel.innerHTML = "";

      opts.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "booking-dropdown__option";
        btn.setAttribute("role", "option");
        btn.dataset.value = opt.value;
        btn.textContent = opt.textContent;
        btn.disabled = opt.disabled;

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (btn.disabled) return;
          syncUI(btn.dataset.value);
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          closeMenu();
        });

        panel.appendChild(btn);
      });

      syncUI(selectEl.value || (opts[0] && opts[0].value) || "");
    };

    const syncUI = (val) => {
      const strVal = String(val);
      selectEl.value = strVal;
      const found = Array.from(selectEl.options).find((o) => o.value === strVal);
      valueEl.textContent = found ? found.textContent : strVal;

      panel.querySelectorAll('[role="option"]').forEach((btn) => {
        const active = btn.dataset.value === strVal;
        btn.setAttribute("aria-selected", String(active));
        btn.classList.toggle("is-selected", active);
      });
    };

    const closeMenu = () => {
      dropdown.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    };

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dropdown.classList.contains("is-open");

      tableForm.querySelectorAll(".booking-dropdown.is-open").forEach((other) => {
        if (other !== dropdown) {
          other.classList.remove("is-open");
          const otherTrig = other.querySelector(".booking-dropdown__trigger");
          if (otherTrig) otherTrig.setAttribute("aria-expanded", "false");
        }
      });

      dropdown.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    selectEl.addEventListener("change", () => syncUI(selectEl.value));
    rebuild();
  }

  /* 2. Panel Čas */
  initPanelDropdown({
    dropdownSelector: "[data-time-dropdown]",
    valueSelector: "[data-time-value]",
    panelSelector: "[data-time-panel]",
    selectEl: timeSelect,
  });

  /* 3. Panel Hostia */
  initPanelDropdown({
    dropdownSelector: "[data-guests-dropdown]",
    valueSelector: "[data-guests-value]",
    panelSelector: "[data-guests-panel]",
    selectEl: guestsSelect,
  });
})();