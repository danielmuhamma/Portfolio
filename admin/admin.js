import {
  auth, db, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  collection, addDoc, getDocs, getDoc, setDoc, deleteDoc, doc, query, orderBy, serverTimestamp
} from "../firebase.js";

const $ = (id) => document.getElementById(id);

// ===== LOGIN =====
$("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("pesan-login").textContent = "";
  try {
    await signInWithEmailAndPassword(auth, $("email").value, $("password").value);
  } catch (err) {
    $("pesan-login").textContent = "Gagal masuk: " + err.code;
  }
});

$("keluar").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  $("kotak-login").hidden = !!user;
  $("kotak-panel").hidden = !user;
  $("kotak-cv").hidden = !user;
  if (user) { muatDaftar(); muatCv(); }
});

// ===== FORM SESUAI JENIS =====
const labelLink = {
  animasi: "Link YouTube, Instagram, TikTok, atau Threads",
  web: "Link hasil web (yang udah online)"
};

function tampilkanField() {
  const jenis = $("jenis").value;
  document.querySelectorAll("[data-untuk]").forEach((el) => {
    el.hidden = !el.dataset.untuk.split(" ").includes(jenis);
  });
  $("label-link").textContent = labelLink[jenis];
}
$("jenis").addEventListener("change", tampilkanField);
tampilkanField();

// ===== SIMPAN =====
$("form-karya").addEventListener("submit", async (e) => {
  e.preventDefault();
  const jenis = $("jenis").value;
  const data = {
    jenis,
    judul: $("judul").value.trim(),
    link: $("link").value.trim(),
    catatan: $("catatan").value.trim(),
    dibuat: serverTimestamp()
  };
  if (jenis === "web") data.github = $("github").value.trim();

  try {
    await addDoc(collection(db, "karya"), data);
    $("form-karya").reset();
    tampilkanField();
    $("pesan").textContent = "Tersimpan.";
    muatDaftar();
  } catch (err) {
    $("pesan").textContent = "Gagal simpan: " + err.code;
  }
});

// ===== DAFTAR + HAPUS =====
async function muatDaftar() {
  const snap = await getDocs(query(collection(db, "karya"), orderBy("dibuat", "desc")));
  $("daftar").innerHTML = "";
  snap.forEach((d) => {
    const k = d.data();
    const baris = document.createElement("div");
    baris.className = "baris-karya";

    const teks = document.createElement("span");
    teks.textContent = "[" + k.jenis + "] " + k.judul;

    const hapus = document.createElement("button");
    hapus.type = "button";
    hapus.textContent = "Hapus";
    hapus.addEventListener("click", async () => {
      if (!confirm('Hapus "' + k.judul + '"?')) return;
      await deleteDoc(doc(db, "karya", d.id));
      muatDaftar();
    });

    baris.append(teks, hapus);
    $("daftar").appendChild(baris);
  });
}

// ===== EDIT CV =====
const FIELD_TEKS = {
  nama: "cv-nama", wa: "cv-wa", email: "cv-email", lokasi: "cv-lokasi", profil: "cv-profil"
};
const FIELD_DAFTAR = {
  pendidikan: "cv-pendidikan", pengalaman: "cv-pengalaman",
  skillTeknis: "cv-teknis", skillSoft: "cv-soft",
  bahasa: "cv-bahasa", sertifikat: "cv-sertifikat"
};

async function muatCv() {
  const snap = await getDoc(doc(db, "profil", "cv"));
  const d = snap.exists() ? snap.data() : {};
  for (const [k, id] of Object.entries(FIELD_TEKS)) $(id).value = d[k] || "";
  for (const [k, id] of Object.entries(FIELD_DAFTAR)) $(id).value = (d[k] || []).join("\n");
}

$("form-cv").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = { diubah: serverTimestamp() };
  for (const [k, id] of Object.entries(FIELD_TEKS)) data[k] = $(id).value.trim();
  for (const [k, id] of Object.entries(FIELD_DAFTAR)) {
    data[k] = $(id).value.split("\n").map((s) => s.trim()).filter(Boolean);
  }
  try {
    await setDoc(doc(db, "profil", "cv"), data);
    $("pesan-cv").textContent = "CV tersimpan.";
  } catch (err) {
    $("pesan-cv").textContent = "Gagal simpan: " + err.code;
  }
});