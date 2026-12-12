import { db, doc, getDoc } from "./firebase.js";

const wadah = document.getElementById("cv-isi");
const status = document.getElementById("cv-status");
const tombolCv = document.getElementById("tombol-cv");

function el(tag, kelas, teks) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks) e.textContent = teks;
  return e;
}

function daftar(items, kelas) {
  const ul = el("ul", kelas);
  items.forEach((t) => ul.append(el("li", "", t)));
  return ul;
}

function tautan(teks, href, luar) {
  const a = el("a", "", teks);
  a.href = href;
  if (luar) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  return a;
}

function baris(label, isi) {
  const b = el("div", "baris");
  const dd = el("dd");
  dd.append(...isi);
  b.append(el("dt", "", label), dd);
  return b;
}

const ada = (a) => Array.isArray(a) && a.length > 0;

async function muat() {
  try {
    const snap = await getDoc(doc(db, "profil", "cv"));
    if (!snap.exists()) { status.textContent = "CV lagi disiapin."; return; }
    const d = snap.data();
    const rows = [];

    if (d.nama) rows.push(baris("Identitas", [document.createTextNode(d.nama)]));

    const kontak = [];
    const wa = (d.wa || "").replace(/\D/g, "");
    if (/^\d{8,15}$/.test(wa)) kontak.push(tautan("WhatsApp: +" + wa, "https://wa.me/" + wa, true));
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || "")) {
      if (kontak.length) kontak.push(document.createElement("br"));
      kontak.push(tautan(d.email, "mailto:" + d.email));
    }
    if (kontak.length) rows.push(baris("Kontak", kontak));

    if (d.lokasi) rows.push(baris("Lokasi", [document.createTextNode(d.lokasi)]));
    if (d.profil) rows.push(baris("Profil singkat", [document.createTextNode(d.profil)]));
    if (ada(d.pendidikan)) rows.push(baris("Pendidikan", [daftar(d.pendidikan, "polos")]));
    if (ada(d.pengalaman)) rows.push(baris("Pengalaman kerja", [daftar(d.pengalaman, "polos")]));

    const skill = [];
    if (ada(d.skillTeknis)) skill.push(el("p", "sublabel", "Teknis"), daftar(d.skillTeknis, "chips"));
    if (ada(d.skillSoft)) skill.push(el("p", "sublabel", "Interpersonal"), daftar(d.skillSoft, "chips"));
    if (skill.length) rows.push(baris("Keterampilan", skill));

    if (ada(d.bahasa)) rows.push(baris("Bahasa", [daftar(d.bahasa, "polos")]));
    if (ada(d.sertifikat)) rows.push(baris("Sertifikat", [daftar(d.sertifikat, "polos")]));

    // portofolio: selalu ada, link ke dua halaman karya
    const porto = el("ul", "polos");
    [["Hasil animasi", "animasi/"], ["Hasil web", "web/"]].forEach(([t, h]) => {
      const li = el("li");
      li.append(tautan(t, h));
      porto.append(li);
    });
    rows.push(baris("Portofolio", [porto]));

    status.hidden = true;
    rows.forEach((r) => wadah.append(r));
    tombolCv.hidden = false;

    // nama file PDF default = judul halaman saat dicetak
    const judulAsli = document.title;
    window.addEventListener("beforeprint", () => { document.title = "CV " + (d.nama || "Muhammad Danil"); });
    window.addEventListener("afterprint", () => { document.title = judulAsli; });
  } catch (err) {
    status.textContent = "Gagal memuat CV.";
    console.error(err);
  }
}

tombolCv.addEventListener("click", () => window.print());
muat();