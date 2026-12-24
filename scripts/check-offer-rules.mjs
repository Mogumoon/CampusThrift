// Cek aturan negosiasi terhadap server yang sedang berjalan (npm run dev).
// Jalankan: npm run check   (butuh database sudah di-seed)
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const base = process.env.APP_URL ?? "http://localhost:3000";
const prisma = new PrismaClient();

function decode(value) {
  return value
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

async function login(email, password = "password123") {
  const html = await (await fetch(`${base}/login`)).text();
  const form = new FormData();
  for (const match of html.matchAll(/<input[^>]*name="([^"]+)"(?: value="([^"]*)")?[^>]*>/g)) {
    if (match[1].startsWith("$ACTION")) form.append(match[1], decode(match[2] ?? ""));
  }
  form.append("email", email);
  form.append("password", password);

  const response = await fetch(`${base}/login`, {
    method: "POST",
    body: form,
    redirect: "manual",
    headers: { Accept: "text/html" },
  });
  const cookie = response.headers
    .getSetCookie()
    .map((item) => item.split(";")[0])
    .join("; ");
  assert.equal(response.status, 303, `login gagal untuk ${email}`);
  assert.ok(cookie, `cookie sesi kosong untuk ${email}`);
  return cookie;
}

function extractForm(html, needle) {
  const forms = [...html.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g)].map((match) => match[1]);
  return forms.find((form) => form.includes(needle));
}

function formData(formHtml) {
  const data = new FormData();
  for (const tag of formHtml.matchAll(/<input\b[^>]*>/g)) {
    const name = tag[0].match(/name="([^"]*)"/)?.[1];
    if (!name) continue;
    const value = tag[0].match(/value="([^"]*)"/)?.[1] ?? "";
    data.append(name, decode(value));
  }
  return data;
}

async function submit(path, cookie, formHtml, overrides = {}) {
  const body = formData(formHtml);
  for (const [name, value] of Object.entries(overrides)) body.set(name, value);

  const response = await fetch(`${base}${path}`, {
    method: "POST",
    body,
    redirect: "manual",
    headers: { cookie, Accept: "text/html" },
  });
  return { status: response.status, location: response.headers.get("location") ?? "" };
}

async function threadHtml(offerId, cookie) {
  const response = await fetch(`${base}/tawaran/${offerId}`, { headers: { cookie } });
  assert.equal(response.status, 200, `thread ${offerId} tidak bisa dibuka`);
  return response.text();
}

async function productHtml(productId, cookie) {
  const response = await fetch(`${base}/produk/${productId}`, { headers: { cookie } });
  assert.equal(response.status, 200, `produk ${productId} tidak bisa dibuka`);
  return response.text();
}

const OFFER = "offer-kalkulus-pending";
const PRODUCT = "prod-kalkulus";
const RACE_PRODUCT = "prod-jas-lab";
const RACE_OFFERS = ["offer-jaslab-bagas", "offer-jaslab-nadia"];
const CANCEL_OFFER = "offer-panci-cancel";
const EXPIRED_OFFER = "offer-helm-expired";
const COUNTER_SOURCE = "offer-akuntansi-counter";

try {
  const raka = await login("raka@student.gunadarma.ac.id"); // penjual kalkulus
  const bagas = await login("bagas@student.gunadarma.ac.id"); // pengaju kalkulus, penjual helm
  const nadia = await login("nadia@student.gunadarma.ac.id"); // pembeli
  const sinta = await login("sinta@student.gunadarma.ac.id"); // penjual jas lab

  const sellerView = await threadHtml(OFFER, raka);
  const acceptForm = extractForm(sellerView, "Terima");
  assert.ok(acceptForm, "form Terima tidak ditemukan di thread");

  // 0. Upload: tipe gambar ditentukan dari isi file, bukan Content-Type kiriman klien.
  const fakeUpload = new FormData();
  fakeUpload.append(
    "files",
    new File([Buffer.from("ini bukan gambar")], "palsu.jpg", { type: "image/jpeg" }),
  );
  const fakeResponse = await fetch(`${base}/api/upload`, {
    method: "POST",
    body: fakeUpload,
    headers: { cookie: bagas },
  });
  assert.equal(fakeResponse.status, 400, "file non-gambar lolos validasi magic bytes");

  const onePixelPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
  const realUpload = new FormData();
  realUpload.append("files", new File([onePixelPng], "asli.png", { type: "image/png" }));
  const realResponse = await fetch(`${base}/api/upload`, {
    method: "POST",
    body: realUpload,
    headers: { cookie: bagas },
  });
  assert.equal(realResponse.status, 200, "gambar valid ditolak");
  const uploaded = await realResponse.json();
  for (const url of uploaded.urls) {
    rmSync(join(process.cwd(), "public", url), { force: true });
  }

  // 0b. Verifikasi email: kode benar menandai user terverifikasi.
  const testEmail = `verifikasi-${Date.now()}@student.gunadarma.ac.id`;
  const testUser = await prisma.user.create({
    data: {
      name: "Tes Verifikasi",
      npm: String(Date.now()).slice(-10),
      email: testEmail,
      passwordHash: "tidak-dipakai",
    },
  });
  await prisma.verificationToken.create({
    data: {
      userId: testUser.id,
      codeHash: createHash("sha256").update("123456").digest("hex"),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const verifyPage = await (
    await fetch(`${base}/verifikasi?email=${encodeURIComponent(testEmail)}`)
  ).text();
  const verifyForm = extractForm(verifyPage, "Verifikasi");
  assert.ok(verifyForm, "form verifikasi tidak ditemukan");

  const verified = await submit(
    `/verifikasi?email=${encodeURIComponent(testEmail)}`,
    "",
    verifyForm,
    { email: testEmail, code: "123456" },
  );
  assert.equal(verified.status, 303, `verifikasi gagal: ${verified.location}`);
  assert.ok(
    (await prisma.user.findUnique({ where: { id: testUser.id } }))?.emailVerifiedAt,
    "user tidak ditandai terverifikasi",
  );
  await prisma.user.delete({ where: { id: testUser.id } });

  // 0c. Admin bisa menghapus akun; produk miliknya ikut terhapus.
  const campus = await prisma.campus.findFirst();
  const category = await prisma.category.findFirst();
  const doomed = await prisma.user.create({
    data: {
      name: "Uji Hapus",
      npm: String(Date.now()).slice(-10),
      email: `hapus-${Date.now()}@gmail.com`,
      passwordHash: "tidak-dipakai",
      campusId: campus.id,
      products: {
        create: {
          categoryId: category.id,
          campusId: campus.id,
          title: "Produk Uji Hapus",
          description: "Produk untuk menguji hapus akun oleh admin.",
          price: 10000,
        },
      },
    },
  });

  const adminCookie = await login("admin@gunadarma.ac.id", "admin12345");
  const adminPage = await (
    await fetch(`${base}/admin?tab=pengguna`, { headers: { cookie: adminCookie } })
  ).text();
  const deleteUserForm = [...adminPage.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g)]
    .map((match) => match[1])
    .find((form) => form.includes(`value="${doomed.id}"`) && form.includes("Hapus akun"));
  assert.ok(deleteUserForm, "tombol hapus akun tidak ada di panel admin");

  const deletedUser = await submit("/admin?tab=pengguna", adminCookie, deleteUserForm);
  assert.match(deletedUser.location, /saved=/, `hapus akun gagal: ${deletedUser.location}`);
  assert.equal(
    await prisma.user.findUnique({ where: { id: doomed.id } }),
    null,
    "akun tidak terhapus",
  );
  assert.equal(
    await prisma.product.count({ where: { sellerId: doomed.id } }),
    0,
    "produk akun tidak terhapus",
  );

  // 0d. Laporan produk masuk ke panel admin dan bisa ditandai selesai.
  const nadiaUser = await prisma.user.findUnique({
    where: { email: "nadia@student.gunadarma.ac.id" },
  });
  const sellerProductPage = await productHtml(PRODUCT, nadia);

  const reportForm = extractForm(sellerProductPage, 'name="reason"');
  assert.ok(reportForm, "form laporan tidak ditemukan di halaman produk");
  await prisma.productReport.deleteMany({
    where: { productId: PRODUCT, reporterId: nadiaUser.id },
  });
  await submit(`/produk/${PRODUCT}`, nadia, reportForm, {
    reason: "Barang terlarang",
    note: "",
  });

  const report = await prisma.productReport.findFirst({
    where: { productId: PRODUCT, reporterId: nadiaUser.id },
  });
  assert.ok(report, "laporan tidak tersimpan");

  const reportTab = await (
    await fetch(`${base}/admin?tab=laporan`, { headers: { cookie: adminCookie } })
  ).text();
  assert.ok(reportTab.includes("Barang terlarang"), "laporan tidak tampil di panel admin");

  const resolveForm = extractForm(reportTab, "Selesai");
  assert.ok(resolveForm, "tombol selesai laporan tidak ditemukan");
  const resolved = await submit("/admin?tab=laporan", adminCookie, resolveForm);
  assert.match(resolved.location, /saved=/, `gagal menandai laporan: ${resolved.location}`);
  assert.ok(
    (await prisma.productReport.findUnique({ where: { id: report.id } })).resolvedAt,
    "laporan tidak ditandai selesai",
  );
  await prisma.productReport.delete({ where: { id: report.id } });

  // 0e. Blokir menyembunyikan produk penjual dan menolak tawaran baru.
  const blockForm = extractForm(sellerProductPage, "Blokir penjual");
  assert.ok(blockForm, "tombol blokir tidak ditemukan");
  const blockedRes = await submit(`/produk/${PRODUCT}`, nadia, blockForm);
  assert.match(blockedRes.location, /blokir=/, `blokir gagal: ${blockedRes.location}`);

  const catalogAfterBlock = await (
    await fetch(base, { headers: { cookie: nadia } })
  ).text();
  assert.ok(
    !catalogAfterBlock.includes(`/produk/${PRODUCT}`),
    "produk penjual terblokir masih tampil di katalog",
  );

  const offerForm = extractForm(sellerProductPage, "Kirim tawaran");
  assert.ok(offerForm, "form tawaran tidak ditemukan");
  const offersBefore = await prisma.offer.count({
    where: { productId: PRODUCT, buyerId: nadiaUser.id },
  });
  await submit(`/produk/${PRODUCT}`, nadia, offerForm, { amount: "50000", message: "" });
  assert.equal(
    await prisma.offer.count({ where: { productId: PRODUCT, buyerId: nadiaUser.id } }),
    offersBefore,
    "tawaran dari pengguna terblokir tetap dibuat",
  );

  await prisma.userBlock.deleteMany({ where: { blockerId: nadiaUser.id } });

  // 1. Tawaran kedaluwarsa ditutup saat dibuka dan ditolak saat diterima.
  const expiredView = await threadHtml(EXPIRED_OFFER, bagas);
  assert.ok(expiredView.includes("Kedaluwarsa"), "tawaran kedaluwarsa tidak ditandai");
  const expiredAccept = await submit(`/tawaran/${EXPIRED_OFFER}`, bagas, acceptForm, {
    offerId: EXPIRED_OFFER,
  });
  assert.match(expiredAccept.location, /error=/, "tawaran kedaluwarsa masih bisa diterima");
  assert.match(
    decodeURIComponent(expiredAccept.location),
    /kedaluwarsa/i,
    "pesan tawaran kedaluwarsa tidak muncul",
  );

  // 2. Pengaju tidak boleh menerima tawarannya sendiri.
  const selfAccept = await submit(`/tawaran/${OFFER}`, bagas, acceptForm);
  assert.match(selfAccept.location, /error=/, "pengaju berhasil menerima tawaran sendiri");
  assert.ok((await productHtml(PRODUCT, raka)).includes("Tersedia"), "stok berubah oleh pengaju");

  // 3. Orang di luar negosiasi tidak boleh menerima.
  const outsiderAccept = await submit(`/tawaran/${OFFER}`, nadia, acceptForm);
  assert.match(outsiderAccept.location, /error=/, "orang luar berhasil menerima tawaran");
  assert.ok((await productHtml(PRODUCT, raka)).includes("Tersedia"), "stok berubah oleh orang luar");

  // 4. Penjual menerima: tawaran ACCEPTED dan produk BOOKED.
  const accepted = await submit(`/tawaran/${OFFER}`, raka, acceptForm);
  assert.match(accepted.location, /saved=/, `terima gagal: ${accepted.location}`);
  assert.ok((await productHtml(PRODUCT, raka)).includes("Booked"), "produk tidak menjadi Booked");
  assert.ok(
    (await threadHtml(OFFER, raka)).includes("Diterima"),
    "status tawaran tidak menjadi Diterima",
  );

  // 5. Tawaran yang sudah final tidak bisa diterima ulang.
  const sellerViewAgain = await threadHtml(OFFER, raka);
  const replayForm = extractForm(sellerViewAgain, "Batalkan") ?? acceptForm;
  const replay = await submit(`/tawaran/${OFFER}`, bagas, replayForm);
  assert.match(replay.location, /error=/, "tawaran final masih bisa diubah");

  // 6. Counter-offer: lahir tawaran baru dengan parentOfferId, sumber jadi COUNTERED.
  const counterView = await threadHtml(COUNTER_SOURCE, nadia);
  const counterForm = extractForm(counterView, "Kirim harga balik");
  assert.ok(counterForm, "form counter tidak ditemukan");
  const counter = await submit(`/tawaran/${COUNTER_SOURCE}`, nadia, counterForm, {
    amount: 55000,
    message: "Nego jadi 55rb ya.",
  });
  assert.match(counter.location, /saved=/, `counter gagal: ${counter.location}`);
  const counterOfferId = counter.location.match(/\/tawaran\/([^?]+)/)?.[1];
  assert.ok(counterOfferId, "id counter-offer tidak ditemukan di redirect");
  assert.notEqual(counterOfferId, COUNTER_SOURCE, "counter tidak membuat tawaran baru");

  const [counterOffer, sourceOffer] = await Promise.all([
    prisma.offer.findUnique({ where: { id: counterOfferId } }),
    prisma.offer.findUnique({ where: { id: COUNTER_SOURCE } }),
  ]);
  assert.equal(counterOffer?.parentOfferId, COUNTER_SOURCE, "parentOfferId tidak terhubung");
  assert.equal(counterOffer?.amount, 55000, "nominal counter salah");
  assert.equal(sourceOffer?.status, "COUNTERED", "tawaran sumber tidak menjadi COUNTERED");

  // 7. Cancel hanya oleh pengaju.
  const cancelView = await threadHtml(CANCEL_OFFER, bagas);
  const cancelForm = extractForm(cancelView, "Batalkan");
  assert.ok(cancelForm, "form Batalkan tidak ditemukan");

  const cancelBySeller = await submit(`/tawaran/${CANCEL_OFFER}`, sinta, cancelForm);
  assert.match(cancelBySeller.location, /error=/, "bukan pengaju berhasil membatalkan");
  assert.equal(
    (await prisma.offer.findUnique({ where: { id: CANCEL_OFFER } }))?.status,
    "PENDING",
    "tawaran batal oleh bukan pengaju",
  );

  const cancelByProposer = await submit(`/tawaran/${CANCEL_OFFER}`, bagas, cancelForm);
  assert.match(cancelByProposer.location, /saved=/, "pengaju gagal membatalkan tawarannya");
  assert.equal(
    (await prisma.offer.findUnique({ where: { id: CANCEL_OFFER } }))?.status,
    "CANCELLED",
    "tawaran tidak berubah menjadi CANCELLED",
  );

  // 8. Dua penerimaan paralel: tepat satu menang, stok BOOKED, sisanya REJECTED.
  const raceForms = [];
  for (const offerId of RACE_OFFERS) {
    const html = await threadHtml(offerId, sinta);
    const form = extractForm(html, "Terima");
    assert.ok(form, `form Terima tidak ditemukan untuk ${offerId}`);
    raceForms.push({ offerId, form });
  }

  const results = await Promise.all(
    raceForms.map(({ offerId, form }) =>
      submit(`/tawaran/${offerId}`, sinta, form, { redirectTo: `/tawaran/${offerId}` }),
    ),
  );
  const winners = results.filter((result) => /saved=/.test(result.location));
  assert.equal(winners.length, 1, "dua penerimaan paralel sama-sama berhasil");

  const raceOffers = await prisma.offer.findMany({
    where: { id: { in: RACE_OFFERS } },
    select: { id: true, status: true },
  });
  assert.equal(
    raceOffers.filter((offer) => offer.status === "ACCEPTED").length,
    1,
    "jumlah tawaran ACCEPTED bukan satu",
  );
  assert.equal(
    raceOffers.filter((offer) => offer.status === "REJECTED").length,
    1,
    "tawaran pesaing tidak ditolak",
  );
  assert.equal(
    (await prisma.product.findUnique({ where: { id: RACE_PRODUCT } }))?.status,
    "BOOKED",
    "produk tidak menjadi BOOKED setelah balapan",
  );

  console.log("✓ Semua aturan negosiasi lolos.");
} finally {
  await prisma.$disconnect();
  console.log("Mengembalikan data demo…");
  execSync("npm run db:seed", { stdio: "inherit", shell: true });
}
