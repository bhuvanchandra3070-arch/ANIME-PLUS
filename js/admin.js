(() => {
  const API = window.API_BASE_URL || ((location.hostname === "localhost" || location.hostname === "127.0.0.1") ? "http://localhost:5000/api" : "/api");
  const token = () => localStorage.getItem("animeplus_token") || localStorage.getItem("crunchy_token") || "";
  const $ = (id) => document.getElementById(id);
  const message = (text, error = false) => { $("adminMessage").textContent = text; $("adminMessage").style.color = error ? "#ff7777" : "#72dfa5"; };
  async function api(path, options = {}) {
    const response = await fetch(API + path, {
      ...options,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token(), ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }
  function render(episodes) {
    const root = $("episodeRows");
    root.innerHTML = "";
    if (!episodes.length) { root.innerHTML = '<p class="empty">No episodes added yet.</p>'; return; }
    episodes.forEach(ep => {
      const item = document.createElement("article");
      item.className = "episode-row";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = ep.animeTitle + " · S" + ep.seasonNumber + " E" + ep.episodeNumber;
      const meta = document.createElement("p");
      meta.textContent = (ep.episodeTitle || "Untitled episode") + " · " + ep.language + " · " + ep.status;
      info.append(title, meta);
      const actions = document.createElement("div");
      actions.className = "actions";
      if (ep.status !== "published") actions.append(action("Publish", () => update(ep._id, "published")));
      if (ep.status !== "rejected") actions.append(action("Reject", () => update(ep._id, "rejected")));
      actions.append(action("Delete", () => remove(ep._id), true));
      item.append(info, actions); root.append(item);
    });
  }
  function action(label, handler, danger = false) {
    const button = document.createElement("button"); button.type = "button"; button.textContent = label;
    if (danger) button.className = "danger";
    button.addEventListener("click", handler); return button;
  }
  async function load() { try { const data = await api("/admin/episodes"); render(data.episodes || []); } catch (e) { message(e.message, true); } }
  async function update(id, status) { try { await api("/admin/episodes/" + id + "/status", { method: "PATCH", body: JSON.stringify({ status }) }); message("Episode status updated."); load(); } catch (e) { message(e.message, true); } }
  async function remove(id) { if (!confirm("Delete this episode record?")) return; try { await api("/admin/episodes/" + id, { method: "DELETE" }); message("Episode deleted."); load(); } catch (e) { message(e.message, true); } }
  $("episodeForm").addEventListener("submit", async event => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await api("/admin/episodes", { method: "POST", body: JSON.stringify(payload) });
      event.currentTarget.reset(); message("Episode submitted to pending review."); load();
    } catch (e) { message(e.message, true); }
  });
  if (!token()) message("Sign in with the account configured as ADMIN_EMAIL, then open this page.", true);
  else load();
})();
