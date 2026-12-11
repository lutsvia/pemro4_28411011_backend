const prisma = require("../db");

const kolom = { id: true, nama: true, tipe: true };

async function findAll(tipe) {
  return prisma.kategori.findMany({
    where: tipe ? { tipe } : undefined,
    orderBy: [{ tipe: "asc" }, { nama: "asc" }],
    select: kolom,
  });
}

async function findById(id) {
  return prisma.kategori.findUnique({ where: { id }, select: kolom });
}

async function create(data) {
  return prisma.kategori.create({ data, select: kolom });
}

async function update(id, data) {
  return prisma.kategori.update({ where: { id }, data, select: kolom });
}

async function remove(id) {
  await prisma.kategori.delete({ where: { id } });
}

module.exports = { findAll, findById, create, update, remove };
