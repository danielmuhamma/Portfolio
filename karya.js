import { db, collection, getDocs, query, where } from "./firebase.js";

// cuma terima link http/https (nolak "javascript:..." dan sejenisnya)
function aman(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

function el(tag, kelas, teks) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks) e.textContent = teks;
  return e;
}

function tombol(teks, url) {
  const a = el("a", "tombol", teks);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

// ubah link YouTube / Instagram jadi alamat embed
// ubah link jadi data embed
function embed(link) {
  const u = new URL(link);
  const host = u.hostname.replace(/^www\./, "");

  // YouTube
  if (host === "youtu.be" || host.endsWith("youtube.com")) {
    const id = host === "youtu.be"
      ? u.pathname.slice(1)
      : u.searchParams.get("v") || u.pathname.split("/").filter(Boolean)[1] || "";
    if (/^[\w-]{11}$/.test(id)) {
      return { tipe: "yt", src: "https://www.youtube-nocookie.com/embed/" + id };
    }
  }

  // Instagram
  if (host === "instagram.com") {
    const m = u.pathname.match(/^\/(p|reel|tv)\/([\w-]+)/);
    if (m) return { tipe: "ig", src: "https://www.instagram.com/" + m[1] + "/" + m[2] + "/embed" };
  }

  // TikTok (harus link lengkap yang ada /video/angka)
  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    const m = u.pathname.match(/\/video\/(\d+)/);
    if (m) return { tipe: "tiktok", src: "https://www.tiktok.com/player/v1/" + m[1] };
  }

  // Threads
  if (host === "threads.com" || host === "threads.net") {
    const m = u.pathname.match(/^\/(@[\w.]+\/post|t)\/([\w-]+)/);
    if (m) return { tipe: "threads", permalink: "https://www.threads.com" + m[0] };
  }

  return null;
}

// nama platform buat tulisan tombol
function namaPlatform(url) {
  const host = new URL(url).hostname;
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return "YouTube";
  if (/(^|\.)instagram\.com$/.test(host)) return "Instagram";
  if (/(^|\.)tiktok\.com$/.test(host)) return "TikTok";
  if (/(^|\.)threads\.(com|net)$/.test(host)) return "Threads";
  return "link";
}

// script embed Threads harus dimuat SETELAH kartu masuk ke halaman
function muatThreads() {
  const lama = document.getElementById("threads-embed-js");
  if (lama) lama.remove();
  const s = document.createElement("script");
  s.id = "threads-embed-js";
  s.async = true;
  s.src = "https://www.threads.com/embed.js";
  document.body.append(s);
}

// ===== PEMBUAT KARTU PER JENIS =====
const bikin = {
  buku(k) {
    const baris = el("div", "buku-baris");

    const cover = aman(k.cover);
    if (cover) {
      const img = el("img", "cover-kecil");
      img.src = cover;
      img.alt = "Cover " + k.judul;
      img.loading = "lazy";
      baris.append(img);
    } else {
      baris.append(el("div", "cover-kosong"));   // biar sejajar walau nggak ada cover
    }

    const teks = el("div", "buku-teks");
    teks.append(el("h2", "", k.judul));
    if (k.penulis) teks.append(el("p", "sub", k.penulis));
    if (k.catatan) teks.append(el("p", "catatan", k.catatan));
    baris.append(teks);

    return baris;
  },
  animasi(k) {
    const kartu = el("div", "kartu-karya");
    const url = aman(k.link);
    const e = url ? embed(url) : null;

    if (e && e.tipe === "threads") {
      const kotak = el("div", "video threads");
      const bq = el("blockquote", "text-post-media");
      bq.setAttribute("data-text-post-permalink", e.permalink);
      bq.setAttribute("data-text-post-version", "0");
      const a = el("a", "", "Lihat di Threads");   // tampil kalau embed gagal
      a.href = e.permalink;
      bq.append(a);
      kotak.append(bq);
      kartu.append(kotak);
    } else if (e) {
      const kotak = el("div", "video " + e.tipe);
      const f = document.createElement("iframe");
      f.src = e.src;
      f.title = k.judul;
      f.loading = "lazy";
      f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share";
      f.allowFullscreen = true;
      kotak.append(f);
      kartu.append(kotak);
    }

    kartu.append(el("h2", "", k.judul));
    if (k.catatan) kartu.append(el("p", "", k.catatan));
    if (url) kartu.append(tombol("Buka di " + namaPlatform(url), url));
    return kartu;
  },

  web(k) {
    const kartu = el("div", "kartu-karya");
    const url = aman(k.link);
    if (url) {
      const a = el("a", "preview");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const f = document.createElement("iframe");
      f.src = url;
      f.title = "Pratinjau " + k.judul;
      f.loading = "lazy";
      f.tabIndex = -1;
      f.setAttribute("sandbox", "allow-scripts allow-same-origin");
      a.append(f);
      kartu.append(a);
    }
    kartu.append(el("h2", "", k.judul));
    if (k.catatan) kartu.append(el("p", "", k.catatan));
    const gh = aman(k.github);
    if (gh) kartu.append(tombol("GitHub", gh));
    return kartu;
   } 
  };

// ===== DIPANGGIL DARI TIAP HALAMAN =====
export async function tampilkan(jenis, wadah) {
  wadah.textContent = "Memuat...";
  try {
    const snap = await getDocs(query(collection(db, "karya"), where("jenis", "==", jenis)));
    const daftar = snap.docs
      .map((d) => d.data())
      .sort((a, b) => ((b.dibuat && b.dibuat.seconds) || 0) - ((a.dibuat && a.dibuat.seconds) || 0));

    wadah.textContent = "";
    if (!daftar.length) {
      wadah.append(el("p", "sub", "Belum ada karya di sini. Segera hadir."));
      return;
    }
    daftar.forEach((k) => wadah.append(bikin[jenis](k)));
    if (wadah.querySelector(".text-post-media")) muatThreads();
  } catch (err) {
    wadah.textContent = "Gagal memuat data.";
    console.error(err);
  }
  
}