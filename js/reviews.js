/* =====================================================================
   reviews.js — stránka „Recenzie“ (recenzie.html)
1. Zoznam zverejnených recenzií + priemerné hodnotenie
2. Formulár novej recenzie (hviezdičky 1–5)
   Nové recenzie sa ukladajú ako „nezverejnené“ — schvaľuje ich správca.
   ===================================================================== */

let reviews = [];

async function load() {
  const { data } = await db
    .from("reviews")
    .select("id, author_name, rating, body, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  reviews = data || [];
  render();
}

function render() {
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  document.getElementById("avg-rating").textContent = avg.toFixed(1);
  document.getElementById("avg-stars").innerHTML = starsHtml(avg);
  document.getElementById("review-count").textContent = t("reviews.count", { n: reviews.length });

  const list = document.getElementById("reviews-list");
  list.innerHTML = reviews.length
    ? reviews.map((r) => `
        <figure class="card review-card">
          <div class="review-card__top">${starsHtml(r.rating)}<span>${formatDate(r.created_at, { month: "long", year: "numeric" })}</span></div>
          <blockquote style="font-size: 1.3rem">„${esc(r.body)}“</blockquote>
          <figcaption>${esc(r.author_name)}</figcaption>
        </figure>`).join("")
    : `<p class="muted">${t("reviews.empty")}</p>`;
  refreshIcons();
}


/* ---------- Formulár ---------- */
let rating = 5;
const picker = document.getElementById("star-picker");

function renderStars() {
  picker.innerHTML = [1, 2, 3, 4, 5].map((i) =>
    `<button type="button" data-value="${i}" class="${i <= rating ? "is-on" : ""}" aria-label="${i}"><i data-lucide="star"></i></button>`).join("");
  refreshIcons();
}
picker.addEventListener("click", (event) => {
  const star = event.target.closest("button");
  if (!star) return;
  rating = Number(star.dataset.value);
  renderStars();
});

document.getElementById("review-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("r-name").value.trim();
  const body = document.getElementById("r-body").value.trim();
  const errorBox = document.getElementById("r-error");
  errorBox.hidden = true;
  if (name.length < 2 || body.length < 10) {
    errorBox.hidden = false;
    return;
  }

  const button = document.getElementById("r-submit");
  setBusy(button, true);
  const { error } = await db.from("reviews").insert({ author_name: name, rating, body });
  setBusy(button, false);
  if (error) {
    errorBox.hidden = false;
    return;
  }
  document.getElementById("review-form").hidden = true;
  document.getElementById("review-done").hidden = false;
});

onLangChange(render);
renderStars();
load();