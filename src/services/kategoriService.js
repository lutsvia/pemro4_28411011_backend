const kategoriRepository = require("../repositories/kategoriRepository");
const { validate } = require("../utils/validate");
const { NotFoundError, InvalidInputError } = require("../error");

const TIPE = ["pemasukan", "pengeluaran"];

// Samakan dengan schema.prisma.
const aturan = {
  nama: { tipe: "teks", wajib: true, max: 100 },
  tipe: { tipe: "pilihan", wajib: true, pilihan: TIPE },
};

async function list(tipe) {
  if (tipe && !TIPE.includes(tipe)) {
    throw new InvalidInputError(`tipe harus salah satu dari: ${TIPE.join(", ")}`);
  }
  return kategoriRepository.findAll(tipe);
}

async function detail(id) {
  const data = await kategoriRepository.findById(id);
  if (!data) throw new NotFoundError("kategori tidak ditemukan");
  return data;
}

async function create(body) {
  // nama + tipe harus unik -> pelanggaran dibalas 409 oleh errorHandler
  return kategoriRepository.create(validate(body, aturan));
}

async function update(id, body) {
  await detail(id);
  return kategoriRepository.update(id, validate(body, aturan));
}

async function remove(id) {
  await detail(id);
  // masih dipakai transaksi -> ditolak database (Restrict), dibalas 409
  await kategoriRepository.remove(id);
}

module.exports = { list, detail, create, update, remove };
