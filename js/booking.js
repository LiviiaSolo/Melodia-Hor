/* =====================================================================
   booking.js — REZERVÁCIA IZBY (rezervacia.html)
   ---------------------------------------------------------------------
   Ako to funguje:
1. Načítame parametre z adresy (?room=deluxe&checkIn=...)
2. Načítame izby a balíčky z databázy
3. Pri každej zmene dátumov/hostí sa pýtame databázy, koľko izieb je voľných
4. Vykreslíme karty izieb a súhrn s cenou
5. Overíme formulár a odošleme rezerváciu do databázy
   DÔLEŽITÉ: skutočnú cenu a voľné kapacity ešte raz vypočíta samotná databáza
   pri ukladaní — cenu z prehliadača nie je možné sfalšovať.
   ===================================================================== */

/* ---------- Stav stránky (všetko, čo si vybral hosť) ---------- */
const state = {
  rooms: [],
  packages: [],
  pkg: null,            // vybraný balíček (ak prišiel cez ?pkg=)
  roomId: null,         // vybraná izba
  free: {},             // { id_izby: koľko je voľných }
};

const $ = (id) => document.getElementById(id);
const form = $("booking-form");
const checkIn = $("check-in");
const checkOut = $("check-out");
const guests = $("guests");
const today = todayISO();


/* ---------- 1. Parametre z adresy a kalendár Flatpickr ---------- */
const params = new URLSearchParams(window.location.search);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

for (let n = 1; n <= MAX_GUESTS; n++) guests.add(new Option(n, n));
guests.value = Math.min(Number(params.get("guests")) || 2, MAX_GUESTS);

const initialCheckIn = ISO.test(params.get("checkIn") || "") ? params.get("checkIn") : "";
const initialCheckOut = ISO.test(params.get("checkOut") || "") ? params.get("checkOut") : "";

checkIn.min = today;
checkIn.value = initialCheckIn;
checkOut.min = initialCheckIn ? addDays(initialCheckIn, 1) : today;
checkOut.value = initialCheckOut;

let inFp = null;
let outFp = null;

function setCheckInValue(val) {
  checkIn.value = val || "";
  if (inFp) {
    if (val) inFp.setDate(val, false);
    else inFp.clear();
  }
}

function setCheckOutValue(val) {
  checkOut.value = val || "";
  if (outFp) {
    if (val) outFp.setDate(val, false);
    else outFp.clear();
  }
}

if (typeof flatpickr !== "undefined" && checkIn && checkOut) {
  const isEn = () => typeof lang !== "undefined" && lang === "en";
  const getLocale = () => (isEn() ? "default" : "sk");
  const getPh = () => (isEn() ? "Select date" : "Vyberte dátum");

  checkIn.placeholder = getPh();
  checkOut.placeholder = getPh();

  outFp = flatpickr(checkOut, {
    dateFormat: "Y-m-d",
    minDate: checkOut.min || "today",
    disableMobile: true,
    clickOpens: true,
    locale: getLocale(),
    onChange() {
      checkOut.dispatchEvent(new Event("change", { bubbles: true }));
    },
  });

  // inFp = flatpickr(checkIn, {
  //   dateFormat: "Y-m-d",
  //   minDate: "today",
  //   disableMobile: true,
  //   clickOpens: true,
  //   locale: getLocale(),
  //   onChange(selectedDates) {
  //     if (!selectedDates[0]) {
  //       checkIn.dispatchEvent(new Event("change", { bubbles: true }));
  //       return;
  //     }
  //     const nextDay = addDays(checkIn.value, 1);
  //     outFp.set("minDate", nextDay);
  //     if (!checkOut.value || checkOut.value <= checkIn.value) {
  //       outFp.setDate(nextDay, false);
  //       checkOut.value = nextDay;
  //     }
  //     checkIn.dispatchEvent(new Event("change", { bubbles: true }));
  //     checkOut.dispatchEvent(new Event("change", { bubbles: true }));
  //     setTimeout(() => outFp.open(), 120);
  //   },
  // });
inFp = flatpickr(checkIn, {
    dateFormat: "Y-m-d",
    minDate: "today",
    disableMobile: true,
    clickOpens: true,
    locale: getLocale(),
    onChange(selectedDates) {
      if (!selectedDates[0]) {
        checkIn.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
      const nextDay = addDays(checkIn.value, 1);
      if (outFp) {
        outFp.set("minDate", nextDay);
        if (checkOut.value && checkOut.value <= checkIn.value) {
          outFp.clear();
          checkOut.value = "";
        }
      }
      checkIn.dispatchEvent(new Event("change", { bubbles: true }));
    },
  });

  if (initialCheckIn) inFp.setDate(initialCheckIn, false);
  else inFp.clear();

  if (initialCheckOut) outFp.setDate(initialCheckOut, false);
  else outFp.clear();

  if (typeof onLangChange === "function") {
    onLangChange(() => {
      const loc = getLocale();
      inFp.set("locale", loc);
      outFp.set("locale", loc);
      checkIn.placeholder = getPh();
      checkOut.placeholder = getPh();
    });
  }
}


/* ---------- 2. Načítanie údajov ---------- */
async function load() {
  const [r, p] = await Promise.all([
    db.from("rooms").select("*").eq("is_active", true).order("sort_order"),
    db.from("packages").select("*").eq("is_active", true).order("sort_order"),
  ]);
  state.rooms = r.data || [];
  state.packages = p.data || [];

  state.pkg = state.packages.find((x) => x.slug === params.get("pkg")) || null;
  const slug = params.get("room") || (state.pkg && PACKAGE_ROOM[state.pkg.slug]);
  state.roomId = state.rooms.find((x) => x.slug === slug)?.id || null;
  if (state.pkg) {
    if (!params.get("checkOut") && checkIn.value) {
      setCheckOutValue(addDays(checkIn.value, state.pkg.nights || 2));
    }
    $("note").value = pick(state.pkg, "name");
  }
  await loadAvailability();
}


/* ---------- 3. Voľné izby na vybrané dátumy ---------- */
async function loadAvailability() {
  state.free = {};
  if (checkIn.value && checkOut.value && checkOut.value > checkIn.value) {
    const { data } = await db.rpc("room_availability", { _check_in: checkIn.value, _check_out: checkOut.value });
    (data || []).forEach((row) => (state.free[row.room_id] = row.available));
  }
  render();
}


/* ---------- Kontrola dátumov a hostí (rovnaké pravidlá ako v databáze) ---------- */
function checkStay(room) {
  if (!checkIn.value || !checkOut.value) return "book.err.dates";
  if (checkIn.value < today) return "book.err.past";
  const nights = nightsBetween(checkIn.value, checkOut.value);
  if (nights < 1) return "book.err.dates";
  if (nights > MAX_STAY_NIGHTS) return "book.err.tooLong";
  if (Number(guests.value) > room.capacity) return "book.err.guests";
  return null;
}


/* ---------- 4. Vykreslenie ---------- */
function render() {
  const g = Number(guests.value);

  $("room-options").innerHTML = state.rooms.map((room) => {
    const free = state.free[room.id];
    const soldOut = free === 0;
    const tooSmall = g > room.capacity;
    let freeText = "";
    if (free !== undefined) freeText = soldOut ? t("book.soldOut") : free <= 2 ? t("book.left", { n: free }) : t("book.available");
    return `
      <button type="button" class="room-option ${room.id === state.roomId ? "is-selected" : ""}"
              data-id="${room.id}" ${soldOut || tooSmall ? "disabled" : ""}>
        <img src="${imageFor(room.image_key)}" alt="" loading="lazy" />
        <span class="room-option__body">
          <span class="room-option__name">${esc(pick(room, "name"))}</span>
          <span class="room-option__cap">${t("common.upTo")} ${room.capacity} ${t("common.persons")}</span>
          <span class="room-option__foot">
            <span><strong>${formatEUR(room.price_per_night)}</strong> ${t("common.perNight")}</span>
            <span class="free ${soldOut ? "free--none" : ""}">${freeText}</span>
          </span>
        </span>
      </button>`;
  }).join("");

  const room = state.rooms.find((x) => x.id === state.roomId);
  const nights = checkIn.value && checkOut.value ? nightsBetween(checkIn.value, checkOut.value) : 0;
  const total = room && nights > 0 ? nights * Number(room.price_per_night) : 0;

  $("sum-room").textContent = room ? pick(room, "name") : t("book.noRoom");
  $("sum-photo").hidden = !room;
  if (room) $("sum-photo").src = imageFor(room.image_key);
  $("sum-pkg").hidden = !state.pkg;
  if (state.pkg) $("sum-pkg").textContent = pick(state.pkg, "name");
  $("sum-in").textContent = checkIn.value ? formatDate(checkIn.value) : "—";
  $("sum-out").textContent = checkOut.value ? formatDate(checkOut.value) : "—";
  $("sum-guests").textContent = g;
  $("sum-calc-row").hidden = !(room && nights > 0);
  if (room && nights > 0) {
    $("sum-calc").textContent = `${nights} × ${formatEUR(room.price_per_night)}`;
    $("sum-subtotal").textContent = formatEUR(total);
  }
  $("sum-total").textContent = formatEUR(total);

  const issue = room ? checkStay(room) : null;
  $("stay-issue").hidden = !issue;
  if (issue) $("stay-issue").textContent = t(issue);

  refreshIcons();
}


/* ---------- Udalosti: zmena dátumov, hostí, výber izby ---------- */
// checkIn.addEventListener("change", () => {
//   if (!checkIn.value) {
//     loadAvailability();
//     return;
//   }
//   const minOut = addDays(checkIn.value, 1);
//   checkOut.min = minOut;
//   if (outFp) outFp.set("minDate", minOut);
//   if (!checkOut.value || checkOut.value <= checkIn.value) {
//     setCheckOutValue(minOut);
//   }
//   loadAvailability();
// });
checkIn.addEventListener("change", () => {
  if (!checkIn.value) {
    loadAvailability();
    return;
  }
  const minOut = addDays(checkIn.value, 1);
  checkOut.min = minOut;
  if (outFp) {
    outFp.set("minDate", minOut);
    if (checkOut.value && checkOut.value <= checkIn.value) {
      outFp.clear();
      checkOut.value = "";
    }
  }
  loadAvailability();
});

checkOut.addEventListener("change", loadAvailability);
guests.addEventListener("change", render);

$("room-options").addEventListener("click", (event) => {
  const card = event.target.closest(".room-option");
  if (!card || card.disabled) return;
  state.roomId = card.dataset.id;
  render();
});


/* ---------- 5. Odoslanie rezervácie ---------- */
function showError(key) {
  $("booking-error").hidden = !key;
  if (key) $("booking-error").textContent = t(key);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError(null);

  const room = state.rooms.find((x) => x.id === state.roomId);
  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const phone = $("phone").value.trim();

  if (!room) return showError("book.noRoom");
  const issue = checkStay(room);
  if (issue) return showError(issue);
  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || phone.length < 6) return showError("book.err.contact");
  if (!$("consent").checked) return showError("book.err.consent");

  const button = $("booking-submit");
  setBusy(button, true);
  const { error } = await db.from("room_bookings").insert({
    room_id: room.id,
    check_in: checkIn.value,
    check_out: checkOut.value,
    guests: Number(guests.value),
    guest_name: name,
    email,
    phone,
    note: $("note").value.trim(),
  });
  setBusy(button, false);

  if (error) {
    showError(dbErrorKey(error.message));
    loadAvailability();
    return;
  }

  const nights = nightsBetween(checkIn.value, checkOut.value);
  form.hidden = true;
  $("hero-lead").hidden = true;
  $("hero-title").dataset.i18n = "book.successTitle";
  $("hero-title").textContent = t("book.successTitle");
  $("done-text").textContent = t("book.successText", { email });
  $("done-room").textContent = pick(room, "name");
  $("done-stay").textContent = `${formatDate(checkIn.value)} – ${formatDate(checkOut.value)}`;
  $("done-nights").textContent = nights;
  $("done-total").textContent = formatEUR(nights * Number(room.price_per_night));
  $("booking-done").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

if (typeof onLangChange === "function") {
  onLangChange(render);
}
load();





document.addEventListener("DOMContentLoaded", () => {
  const staybar = document.getElementById("staybar");
  if (!staybar || typeof flatpickr === "undefined") return;

  const checkInInput = staybar.querySelector('input[name="checkIn"]');
  const checkOutInput = staybar.querySelector('input[name="checkOut"]');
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
});





/* Naplnenie select#guests možnosťami 1..MAX_GUESTS */
const maxGuestsCount = typeof MAX_GUESTS !== "undefined" ? MAX_GUESTS : 5;
if (guests) {
  if (guests.options.length === 0) {
    for (let n = 1; n <= maxGuestsCount; n++) {
      guests.add(new Option(n, n));
    }
  }
  const urlGuests = Number(params.get("guests"));
  guests.value = String(urlGuests >= 1 && urlGuests <= maxGuestsCount ? urlGuests : Math.min(2, maxGuestsCount));
}

/* Tmavozelený panel výberu hostí so zlatým aktívnym tlačidlom */
document.querySelectorAll("[data-guests-dropdown]").forEach((dropdown) => {
  const trigger = dropdown.querySelector(".booking-guests__trigger");
  const valueEl = dropdown.querySelector("[data-guests-value]");
  const panel = dropdown.querySelector("[data-guests-panel]") || dropdown.querySelector(".booking-guests__menu");
  const nativeSelect = dropdown.querySelector("select") || guests;
  if (!trigger || !valueEl || !panel || !nativeSelect) return;

  panel.innerHTML = "";
  for (let n = 1; n <= maxGuestsCount; n++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "booking-guests__option";
    btn.setAttribute("role", "option");
    btn.dataset.value = String(n);
    btn.textContent = String(n);
    panel.appendChild(btn);
  }

  const options = panel.querySelectorAll('[role="option"]');

  const syncUI = (val) => {
    const strVal = String(val);
    valueEl.textContent = strVal;
    nativeSelect.value = strVal;
    options.forEach((item) => {
      const active = item.dataset.value === strVal;
      item.setAttribute("aria-selected", String(active));
      item.classList.toggle("is-selected", active);
    });
  };

  syncUI(nativeSelect.value || 2);

  const closeMenu = () => {
    dropdown.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
  };

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle("is-open");
    trigger.setAttribute("aria-expanded", String(isOpen));
  });

  options.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      syncUI(btn.dataset.value);
      nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));
      closeMenu();
    });
  });

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) closeMenu();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
});