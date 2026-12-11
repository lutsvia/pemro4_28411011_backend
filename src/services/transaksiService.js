const transaksiRepository = require("../repositories/transaksiRepository");
const kategoriRepository = require("../repositories/kategoriRepository");
const { normalizePagination } = require("../utils/pagination");
const { validate, parseTanggal } = require("../utils/validate");
const {
  NotFoundError,
  ForbiddenError,
  InvalidInputError,
} = require("../error");

const TIPE = ["pemasukan", "pengeluaran"];

// Samakan dengan schema.prisma.
const aturan = {
  kategori_id: { tipe: "bilangan", wajib: true, min: 1 },
  keterangan: { tipe: "teks", wajib: true, max: 255 },
  nominal: { tipe: "angka", wajib: true, min: 0.01, max: 9999999999999.99 },
  tanggal: { tipe: "tanggal", wajib: true },
};

// Ubah query string jadi filter yang aman.
function parseFilter(query) {
  const q = typeof query.q === "string" ? query.q.trim() : "";

  let tipe;
  if (query.tipe) {
    if (!TIPE.includes(query.tipe)) {
      throw new InvalidInputError(
        `tipe harus salah satu dari: ${TIPE.join(", ")}`,
      );
    }
    tipe = query.tipe;
  }

  let kategoriId;
  if (query.kategori_id) {
    kategoriId = Number(query.kategori_id);
    if (!Number.isSafeInteger(kategoriId) || kategoriId < 1) {
      throw new InvalidInputError("kategori_id tidak valid");
    }
  }

  const dari = parseTanggal(query.dari, "dari");
  const sampai = parseTanggal(query.sampai, "sampai");
  if (dari && sampai && dari > sampai) {
    throw new InvalidInputError("dari tidak boleh lebih besar dari sampai");
  }

  return { q, tipe, kategoriId, dari, sampai };
}

async function list(userId, query) {
  const filter = parseFilter(query);
  const { page, limit } = normalizePagination(query.page, query.limit);
  const offset = (page - 1) * limit;

  const data = await transaksiRepository.findAllByUser(
    userId,
    filter,
    limit,
    offset,
  );
  const total = await transaksiRepository.countByUser(userId, filter);
  return { data, total, page, limit };
}

// Datanya harus ada (404) dan milik pengguna yang login (403).
async function authorizeOwner(userId, id) {
  const data = await transaksiRepository.findById(id);
  if (!data) throw new NotFoundError("data tidak ditemukan");
  if (data.user_id !== userId)
    throw new ForbiddenError("Anda bukan pemilik data ini");
  return data;
}

async function pastikanKategori(id) {
  const kategori = await kategoriRepository.findById(id);
  if (!kategori) throw new InvalidInputError("kategori_id tidak ditemukan");
}

async function create(userId, body) {
  const data = validate(body, aturan);
  await pastikanKategori(data.kategori_id);
  // user_id diambil dari token, bukan dari isian klien
  return transaksiRepository.create({ ...data, user_id: userId });
}

async function update(userId, id, body) {
  await authorizeOwner(userId, id);
  const data = validate(body, aturan);
  await pastikanKategori(data.kategori_id);
  return transaksiRepository.update(id, data);
}

async function remove(userId, id) {
  await authorizeOwner(userId, id);
  await transaksiRepository.remove(id);
}

// Ringkasan keuangan: total pemasukan, pengeluaran, dan saldo.
async function ringkasan(userId, query) {
  const dari = parseTanggal(query.dari, "dari");
  const sampai = parseTanggal(query.sampai, "sampai");
  if (dari && sampai && dari > sampai) {
    throw new InvalidInputError("dari tidak boleh lebih besar dari sampai");
  }

  const [masuk, keluar] = await Promise.all([
    transaksiRepository.sumByTipe(userId, "pemasukan", dari, sampai),
    transaksiRepository.sumByTipe(userId, "pengeluaran", dari, sampai),
  ]);

  return {
    dari: query.dari || null,
    sampai: query.sampai || null,
    total_pemasukan: masuk.total,
    total_pengeluaran: keluar.total,
    saldo: Math.round((masuk.total - keluar.total) * 100) / 100,
    jumlah_transaksi: masuk.jumlah + keluar.jumlah,
  };
}

module.exports = {
  list,
  detail: authorizeOwner,
  create,
  update,
  remove,
  ringkasan,
};
