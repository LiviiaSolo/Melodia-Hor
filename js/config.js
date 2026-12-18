// config.js — NASTAVENIA

/* ---------- 1. Kontakty hotela ----------
   POZOR: telefónne čísla sú iba PRÍKLADY. Nahraďte ich skutočnými číslami hotela. */
const HOTEL = {
  name: "Hotel Melódia Hôr",
  street: "Ulica Gaiusova",
  city: "974 01 Banská Bystrica",
  country: "Slovensko",
  phones: {
    hotel: "+421 48 XXX XX XX",      // recepcia
    restaurant: "+421 48 XXX XX XX", // reštaurácia
    spa: "+421 48 XXX XX XX",        // SPA
  },
  email: "info@melodiahor.sk",
  whatsapp: "https://wa.me/",
  facebook: "https://facebook.com/",
  instagram: "https://instagram.com/",
  mapQuery: "Banská Bystrica, Slovakia", // čo zobrazuje Google mapa na stránke „Kontakt“
  checkIn: "14:00",
  checkOut: "12:00",
};

/* ---------- 2. Pravidlá rezervácie ----------
   Používajú sa na kontrolu formulára rezervácie. */
const MAX_STAY_NIGHTS = 30;   // maximum nocí online
const MAX_GUESTS = 5;         // koľko hostí je možné zvoliť vo formulári izby

/* Balíček → v ktorej izbe sa rezervuje
   (kľúče sú "slug" balíčkov a izieb v js/data.js) */
const PACKAGE_ROOM = {
  romantic: "deluxe",
  wellness: "superior",
  family: "family",
  ski: "standard",
};

/* Fotografie izieb a balíčkov. V js/data.js má každá izba pole image_key
   a tu je uvedené, ktorý súbor z priečinka images/ mu zodpovedá. */
const IMAGES = {
  "room-standard": "images/room-standard.jpg",
  "room-superior": "images/room-superior.jpg",
  "room-deluxe": "images/room-deluxe.jpg",
  "room-family": "images/room-family.jpg",
  "spa-pool": "images/wellnspa.jpg",
  "spa-sauna": "images/spa-sauna.jpg",
  "hotel-dusk": "images/romantik.jpg",
  "hiking": "images/dovolenka.jpg",
  "mountains": "images/víkendlyžy.jpg",
};
