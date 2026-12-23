const repo = require("../repositories/transaksiRepository");
const { normalizePagination } = require("../utils/pagination");
const { validate } = require("../utils/validate");
const { InvalidInputError, NotFoundError, ForbiddenError } = require("../error");

const aturan = {
  kategori_id: { tipe: "angka", wajib: true, min: 1, max: 2147483647 },
  keterangan: { tipe: "teks", wajib: true, max: 255 },
  nominal: { tipe: "angka", wajib: true, min: 1, max: 9999999999999 },
  tanggal: { tipe: "tanggal", wajib: true },
};

async function siapkan(body) {
  const data = validate(body, aturan);
  if (
    !Number.isInteger(data.kategori_id) ||
    !(await repo.findKategori(data.kategori_id))
  ) {
    throw new InvalidInputError("kategori tidak ditemukan");
  }
  // Prisma butuh objek Date, bukan teks "YYYY-MM-DD"
  return { ...data, tanggal: new Date(data.tanggal) };
}

async function list(userId, q, rawPage, rawLimit) {
  const { page, limit, offset } = normalizePagination(rawPage, rawLimit);
  const data = await repo.findAllByUser(userId, q, limit, offset);
  const total = await repo.countByUser(userId, q);
  return { data, total, page, limit };
}

async function detail(userId, id) {
  const data = await repo.findById(id);
  if (!data) throw new NotFoundError("data tidak ditemukan");
  if (data.user_id !== userId)
    throw new ForbiddenError("Anda bukan pemilik data ini");
  return data;
}

async function create(userId, body) {
  return repo.create({ ...(await siapkan(body)), user_id: userId });
}

async function update(userId, id, body) {
  await detail(userId, id);
  return repo.update(id, await siapkan(body));
}

async function remove(userId, id) {
  await detail(userId, id);
  await repo.remove(id);
}

module.exports = {
  list, detail, create, update, remove,
  listKategori: repo.findAllKategori,
};