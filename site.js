// Vult de pagina's met de inhoud uit content.js (leden, links, teksten, logo).
{
  const data = window.CUPID || {};
  const members = Array.isArray(data.members) ? data.members : [];
  // members without a photo get the sticker icons in turn
  let n = 0;
  const iconOf = new Map(members.filter((m) => !m.photo).map((m) => [m, n++]));
  const all = (sel) => document.querySelectorAll(sel);
  const ICONS = [
    ["star", "#e6f8c9"],
    ["heart", "#c6efcc"],
    ["sparkle", "#d9f3e4"],
    ["clover", "#e6f8c9"],
  ];
  const SOCIALS = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };

  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
  const isFounder = (role) => /oprichter|founder/i.test(role || "");

  function make(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // A member's photo, or a sticker icon when there is none yet.
  function picture(m, photoClass, iconClass) {
    const img = make("img");
    if (m.photo) {
      img.src = m.photo;
      img.alt = m.name || "";
      if (photoClass) img.className = photoClass;
      if (m.focus) img.style.objectPosition = m.focus;
      img.loading = "lazy";
      return { img, tint: "" };
    }
    const [icon, tint] = ICONS[iconOf.get(m) % ICONS.length];
    img.src = `icons/${icon}.svg`;
    img.alt = "";
    if (iconClass) img.className = iconClass;
    return { img, tint };
  }

  function roleBadge(role) {
    return make("span", isFounder(role) ? "role top" : "role", role || "Lid");
  }

  // texts
  for (const [key, value] of Object.entries(data.texts || {})) {
    if (value) all(`[data-text="${key}"]`).forEach((e) => (e.textContent = value));
  }

  // links: a link that is not set hides its button
  for (const [key, value] of Object.entries(data.links || {})) {
    const url = safeUrl(value);
    all(`[data-link="${key}"]`).forEach((a) => {
      if (url) a.href = url;
      else (a.closest("li") || a).hidden = true;
    });
  }

  // logo
  if (data.logo) {
    all('[data-img="logo"]').forEach((img) => {
      img.src = data.logo;
      if (data.logo !== "logo.png") img.classList.add("custom");
    });
  }

  // home: round avatars
  const team = document.getElementById("team");
  if (team) {
    members.forEach((m) => {
      const li = make("li");
      const box = make("div", "avatar");
      const { img, tint } = picture(m, "", "ph");
      if (tint) box.style.setProperty("--tint", tint);
      box.append(img);
      li.append(box, make("h3", "", m.name), make("p", "", m.role));
      team.append(li);
    });
  }

  // members page: cards
  const cards = document.getElementById("members");
  if (cards) {
    members.forEach((m) => {
      const card = make("article", "member");
      const box = make("div", "photo");
      const { img, tint } = picture(m, "real", "");
      if (tint) box.style.setProperty("--tint", tint);
      box.append(img);
      card.append(box, make("h2", "", m.name), roleBadge(m.role));
      cards.append(card);
    });
  }

  // about page: role list
  const roles = document.getElementById("roles");
  if (roles) {
    members.forEach((m) => {
      const li = make("li");
      li.append(make("strong", "", m.name), roleBadge(m.role));
      roles.append(li);
    });
  }

  // contact page: extra socials, only when set
  const socials = document.getElementById("socials");
  if (socials) {
    const row = socials.querySelector(".btn-row");
    for (const [key, label] of Object.entries(SOCIALS)) {
      const url = safeUrl((data.links || {})[key]);
      if (!url) continue;
      const a = make("a", "btn", label);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      row.append(a);
    }
    socials.hidden = !row.children.length;
  }
}
