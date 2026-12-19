// Vult de pagina's met de inhoud uit content.js (leden, links, teksten, logo, aankondiging).
{
  const data = window.CUPID || {};
  const members = Array.isArray(data.members) ? data.members : [];
  // "core" = core team (home, Core team, Over ons); "lid" = gewone leden (pagina Leden)
  const core = members.filter((m) => m.group !== "lid");
  const regular = members.filter((m) => m.group === "lid");
  // members without a photo get the sticker icons in turn
  let n = 0;
  const iconOf = new Map(members.filter((m) => !m.photo).map((m) => [m, n++]));
  const all = (sel) => document.querySelectorAll(sel);
  const ICONS = [
    ["star", "var(--mint-2)"],
    ["heart", "var(--mint)"],
    ["sparkle", "var(--mint-2)"],
    ["clover", "var(--mint)"],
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

  // Easter egg: a member with "secret" (a GIF) jumpscares whoever clicks them.
  function jumpscare(m, el) {
    const src = /^easter\/[\w-]+\.gif$/.test(m.secret || "") ? m.secret : "";
    if (!src) return;
    new Image().src = src; // preload, so it is instant
    el.addEventListener("click", () => {
      if (document.querySelector(".jumpscare")) return;
      const box = make("div", "jumpscare");
      const img = make("img");
      img.src = `${src}?${Date.now()}`; // restart the GIF every time
      img.alt = "";
      box.append(img);
      document.body.append(box);
      const close = () => {
        box.remove();
        document.removeEventListener("keydown", close);
      };
      box.addEventListener("click", close);
      document.addEventListener("keydown", close);
      setTimeout(close, 2600);
    });
  }

  function roleBadge(role) {
    return make("span", isFounder(role) ? "role top" : "role", role || "Lid");
  }

  // texts
  for (const [key, value] of Object.entries(data.texts || {})) {
    if (value && key !== "marquee") all(`[data-text="${key}"]`).forEach((e) => (e.textContent = value));
  }

  // scrolling band: words separated by commas
  const words = String((data.texts || {}).marquee || "")
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean);
  if (words.length) {
    all(".marquee .track > span").forEach((span) => {
      span.textContent = "";
      for (let round = 0; round < 2; round++) {
        for (const word of words) {
          span.append(/^cup!?d$/i.test(word) ? make("b", "title-font", word) : word, " ");
          const star = make("img");
          star.src = "icons/sparkle.svg";
          star.alt = "";
          span.append(star, " ");
        }
      }
    });
  }

  // announcement bar at the top of every page
  const note = data.announcement || {};
  if (note.text) {
    const bar = make("div", "announce");
    const wrap = make("div", "wrap");
    wrap.append(make("span", "", note.text));
    const url = safeUrl(note.link);
    if (url) {
      const a = make("a", "", "Meer info →");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      wrap.append(" ", a);
    }
    bar.append(wrap);
    document.body.prepend(bar);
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
    core.forEach((m) => {
      const li = make("li");
      const box = make("div", "avatar");
      const { img, tint } = picture(m, "", "ph");
      if (tint) box.style.setProperty("--tint", tint);
      box.append(img);
      li.append(box, make("h3", "", m.name), make("p", "", m.role));
      jumpscare(m, li);
      team.append(li);
    });
  }

  // Core team and Leden pages: cards
  function cardsInto(el, list) {
    list.forEach((m) => {
      const card = make("article", "member");
      const box = make("div", "photo");
      const { img, tint } = picture(m, "real", "");
      if (tint) box.style.setProperty("--tint", tint);
      box.append(img);
      card.append(box, make("h2", "", m.name), roleBadge(m.role));
      if (m.bio) card.append(make("p", "bio", m.bio));
      jumpscare(m, card);
      el.append(card);
    });
  }
  const cards = document.getElementById("members");
  if (cards) cardsInto(cards, core);
  const regularCards = document.getElementById("regular");
  if (regularCards) {
    cardsInto(regularCards, regular);
    const empty = document.getElementById("regular-empty");
    if (empty) empty.hidden = regular.length > 0;
  }

  // about page: role list
  const roles = document.getElementById("roles");
  if (roles) {
    core.forEach((m) => {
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
