/* ===================
  contact.js — stránka
   ==================== */

document.getElementById("map").src = `https://maps.google.com/maps?q=${encodeURIComponent(HOTEL.mapQuery)}&z=12&output=embed`;
document.getElementById("country").textContent = HOTEL.country;

document.getElementById("contact-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const errorBox = document.getElementById("c-error");
  const name = document.getElementById("c-name").value.trim();
  const message = document.getElementById("c-message").value.trim();
  errorBox.hidden = true;

  if (name.length < 2 || message.length < 5) {
    errorBox.textContent = t("common.error");
    errorBox.hidden = false;
    return;
  }

  const button = document.getElementById("c-submit");
  setBusy(button, true);
  const { error } = await db.from("contact_messages").insert({
    name,
    email: document.getElementById("c-email").value.trim(),
    phone: document.getElementById("c-phone").value.trim(),
    message,
  });
  setBusy(button, false);

  if (error) {
    errorBox.textContent = t("common.error");
    errorBox.hidden = false;
    return;
  }
  document.getElementById("contact-form").hidden = true;
  document.getElementById("contact-done").hidden = false;
});
