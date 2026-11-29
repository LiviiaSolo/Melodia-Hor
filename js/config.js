/* =====================================================================
   config.js — NASTAVENIA, ktoré sa menia najčastejšie
   ---------------------------------------------------------------------
   Tento súbor sa načíta ako PRVÝ na každej stránke.
   Upravte údaje tu — a aktualizujú sa na všetkých stránkach naraz.
   ===================================================================== */

/* ---------- 1. Pripojenie k databáze (Lovable Cloud) ----------
   Odtiaľto stránka berie izby, ceny, jedálny lístok a recenzie a sem odosiela
   rezervácie a správy.
   Tento kľúč je VEREJNÝ (publishable). Môže zostať v kóde:
   ochrana údajov je nastavená v samotnej databáze (hosť môže iba odoslať
   žiadosť, ale nemôže čítať cudzie rezervácie ani meniť ceny). */
const DB_URL = "https://c--2975fd7e-a959-46f1-867d-a9e62308af56-prod.lovable.cloud";
const DB_KEY = "sb_publishable_3cOjc1twsksiXQGamHkSnA_5jfmmhsk";

/* ---------- 2. Kontakty hotela ----------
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

/* ---------- 3. Pravidlá rezervácie ----------
   Tie isté pravidlá ešte raz overuje databáza, takže sa nedajú obísť.
   Tu sú potrebné iba na to, aby sa hosťovi hneď zobrazila nápoveda. */
const MAX_STAY_NIGHTS = 30;   // maximum nocí online
const MAX_GUESTS = 5;         // koľko hostí je možné zvoliť vo formulári izby

/* Balíček → v ktorej izbe sa rezervuje
   (kľúče sú "slug" balíčkov a izieb v databáze) */
const PACKAGE_ROOM = {
  romantic: "deluxe",
  wellness: "superior",
  family: "family",
  ski: "standard",
};

/* Fotografie izieb a balíčkov. V databáze má každá izba pole image_key
   a tu je uvedené, ktorý súbor z priečinka images/ mu zodpovedá. */
const IMAGES = {
  "room-standard": "images/room-standard.jpg",
  "room-superior": "images/room-superior.jpg",
  "room-deluxe": "images/room-deluxe.jpg",
  "room-family": "images/room-family.jpg",
  "spa-pool": "images/spa-pool.jpg",
  "spa-sauna": "images/spa-sauna.jpg",
};
