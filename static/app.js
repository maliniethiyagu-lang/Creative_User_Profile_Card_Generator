const form = document.getElementById("profileForm");
const nameInput = document.getElementById("name");
const bioInput = document.getElementById("bio");
const imageInput = document.getElementById("image_url");
const previewName = document.getElementById("previewName");
const previewBio = document.getElementById("previewBio");
const previewImage = document.getElementById("previewImage");
const message = document.getElementById("formMessage");
const grid = document.getElementById("profileGrid");
const emptyState = document.getElementById("emptyState");

function updatePreview() {
  previewName.textContent = nameInput.value.trim() || "Your name";
  previewBio.textContent = bioInput.value.trim() || "Your short bio will appear here. Share what makes you unique.";
  if (imageInput.value.trim()) previewImage.src = imageInput.value.trim();
  else previewImage.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80";
}
[nameInput, bioInput, imageInput].forEach(el => el.addEventListener("input", updatePreview));
bioInput.addEventListener("input", () => document.getElementById("bioCount").textContent = bioInput.value.length);
previewImage.addEventListener("error", () => {
  previewImage.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf3774e9?auto=format&fit=crop&w=300&q=80";
});

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function makeCard(p) {
  const card = document.createElement("article");
  card.className = "saved-card";
  card.dataset.search = `${p.name} ${p.bio}`.toLowerCase();
  card.innerHTML = `<div class="saved-cover"></div>
    <img class="saved-avatar" src="${escapeHTML(p.image_url)}" alt="">
    <div class="saved-content"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.bio)}</p>
    <div class="saved-bottom"><small>${escapeHTML(p.created_at)}</small>
    <button class="delete-btn" data-id="${p.id}" aria-label="Delete profile">Delete</button></div></div>`;
  const img = card.querySelector("img");
  img.addEventListener("error", () => img.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf3774e9?auto=format&fit=crop&w=300&q=80");
  return card;
}
function updateCounts(count) {
  document.getElementById("profileCount").textContent = count;
  document.getElementById("listCount").textContent = count;
  emptyState.style.display = count ? "none" : "block";
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.className = "form-message";
  message.textContent = "";
  const submit = document.getElementById("submitBtn");
  submit.disabled = true;
  submit.textContent = "Creating...";
  try {
    const response = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameInput.value.trim(),
        bio: bioInput.value.trim(),
        image_url: imageInput.value.trim()
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not create profile.");
    grid.prepend(makeCard(result.profile));
    updateCounts(result.count);
    message.textContent = "✓ Your profile card was created successfully!";
    form.reset();
    document.getElementById("bioCount").textContent = "0";
    updatePreview();
  } catch (error) {
    message.className = "form-message error";
    message.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Generate profile card <span>→</span>';
  }
});
form.addEventListener("reset", () => setTimeout(() => {
  document.getElementById("bioCount").textContent = "0";
  updatePreview();
  message.textContent = "";
}, 0));

grid.addEventListener("click", async (event) => {
  const button = event.target.closest(".delete-btn");
  if (!button) return;
  if (!confirm("Delete this profile card?")) return;
  try {
    const response = await fetch(`/api/profiles/${button.dataset.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    button.closest(".saved-card").remove();
    updateCounts(result.count);
  } catch (error) {
    alert(error.message || "Could not delete profile.");
  }
});
document.getElementById("searchInput").addEventListener("input", (event) => {
  const query = event.target.value.toLowerCase().trim();
  grid.querySelectorAll(".saved-card").forEach(card => {
    card.style.display = card.dataset.search.includes(query) ? "" : "none";
  });
});
updatePreview();
