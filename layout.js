// alamat akar web, otomatis bener di laptop maupun di GitHub Pages
const root = new URL("./", import.meta.url).href;

// ===== DATA: ubah di sini, semua halaman ikut =====
const NAMA = "Muhammad Danil";

const SOSMED = [
  { teks: "Instagram", href: "https://www.instagram.com/kelorsk/" },
  { teks: "Threads", href: "https://www.threads.com/kelorsk" },
  { teks: "GitHub", href: "https://github.com/danielmuhamma" }
];

const MENU = [
  { teks: "Home", href: "" },
  { teks: "Animasi", href: "./animasi/animasi.html" },
  { teks: "Web", href: "./web/web.html" }
];

// ===== SOSMED (yang masih tertulis USERNAME otomatis disembunyiin) =====
function isiSosmed(wadah) {
  SOSMED.filter((s) => !s.href.includes("USERNAME")).forEach((s) => {
    const a = document.createElement("a");
    a.href = s.href;
    a.textContent = s.teks;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    wadah.append(a);
  });
}

document.querySelectorAll("[data-sosmed]").forEach(isiSosmed);

// ===== MENU TOGGLE =====
const wadahMenu = document.querySelector("[data-menu]");
if (wadahMenu) {
  const btn = document.createElement("button");
  btn.className = "menu-btn";
  btn.type = "button";
  btn.textContent = "☰";
  btn.setAttribute("aria-label", "Menu");
  btn.setAttribute("aria-expanded", "false");

  const panel = document.createElement("nav");
  panel.className = "menu-panel";
  panel.hidden = true;

  const sini = location.pathname.replace(/index\.html$/, "");
  MENU.forEach((m) => {
    const a = document.createElement("a");
    a.href = root + m.href;
    a.textContent = m.teks;
    if (new URL(a.href).pathname === sini) a.setAttribute("aria-current", "page");
    panel.append(a);
  });

  function atur(buka) {
    panel.hidden = !buka;
    btn.setAttribute("aria-expanded", String(buka));
    btn.textContent = buka ? "✕" : "☰";
  }

  btn.addEventListener("click", () => atur(panel.hidden));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") atur(false); });
  document.addEventListener("click", (e) => { if (!wadahMenu.contains(e.target)) atur(false); });

  wadahMenu.append(btn, panel);
}

// ===== FOOTER =====
const footer = document.querySelector("[data-footer]");
if (footer) {
  const s = document.createElement("div");
  s.className = "sosmed";
  isiSosmed(s);

  const p = document.createElement("p");
  p.textContent = "© " + new Date().getFullYear() + " " + NAMA;

  footer.append(s, p);
}

// ===== YANG MATIIN ANIMASI DI PENGATURANNYA: VIDEO JANGAN AUTOPLAY =====
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll("video").forEach((v) => v.pause());
}