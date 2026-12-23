const servisRepository = require("../repositories/servisRepository");
const { normalizePagination } = require("../utils/pagination");
const { validate } = require("../utils/validate");
const { NotFoundError, ForbiddenError } = require("../error");

// Aturan tiap kolom. Samakan dengan schema.prisma.
const aturan = {
  nama_pelanggan: { tipe: "teks", wajib: true, max: 100 },
  jenis_servis: { tipe: "teks", wajib: true, max: 100 },
  biaya: { tipe: "angka", wajib: true, min: 0, max: 9999999999.99 },
  tanggal: { tipe: "tanggal", wajib: true },
  lunas: { tipe: "boolean", wajib: false },
};

async function list(userId, q, rawPage, rawLimit) {
  const { page, limit } = normalizePagination(rawPage, rawLimit);
  const offset = (page - 1) * limit;

  const data = await servisRepository.findAllByUser(userId, q, limit, offset);
  const total = await servisRepository.countByUser(userId, q);
  return { data, total, page, limit };
}

// authorizeOwner: datanya harus ada (404) dan milik pengguna yang login (403).
async function authorizeOwner(userId, id) {
  const data = await servisRepository.findById(id);
  if (!data) throw new NotFoundError("data tidak ditemukan");
  if (data.user_id !== userId)
    throw new ForbiddenError("Anda bukan pemilik data ini");
  return data;
}

async function create(userId, body) {
  const data = validate(body, aturan);
  return servisRepository.create({
    ...data,
    tanggal: new Date(data.tanggal),
    user_id: userId,
  });
}

async function update(userId, id, body) {
  await authorizeOwner(userId, id);
  const data = validate(body, aturan);
  return servisRepository.update(id, {
    ...data,
    tanggal: new Date(data.tanggal),
  });
}

async function remove(userId, id) {
  await authorizeOwner(userId, id);
  await servisRepository.remove(id);
}

module.exports = { list, detail: authorizeOwner, create, update, remove };
