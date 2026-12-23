const prisma = require("../db");

const kolom = {
  id: true,
  kategori_id: true,
  keterangan: true,
  nominal: true,
  tanggal: true,
  user_id: true,
  kategori: { select: { id: true, nama: true, tipe: true } },
};

function mapRow(row) {
  if (!row) return row;
  return {
    ...row,
    nominal: Number(row.nominal),
    tanggal: row.tanggal.toISOString().slice(0, 10),
  };
}

function buildWhere(userId, q) {
  const where = { user_id: userId };
  if (q) where.keterangan = { contains: q, mode: "insensitive" };
  return where;
}

async function findAllByUser(userId, q, limit, offset) {
  const rows = await prisma.transaksi.findMany({
    where: buildWhere(userId, q),
    orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    take: limit,
    skip: offset,
    select: kolom,
  });
  return rows.map(mapRow);
}

const countByUser = (userId, q) =>
  prisma.transaksi.count({ where: buildWhere(userId, q) });

const findById = async (id) =>
  mapRow(await prisma.transaksi.findUnique({ where: { id }, select: kolom }));

const create = async (data) =>
  mapRow(await prisma.transaksi.create({ data, select: kolom }));

const update = async (id, data) =>
  mapRow(await prisma.transaksi.update({ where: { id }, data, select: kolom }));

const remove = (id) => prisma.transaksi.delete({ where: { id } });

const findKategori = (id) => prisma.kategori.findUnique({ where: { id } });

const findAllKategori = () =>
  prisma.kategori.findMany({ orderBy: [{ tipe: "asc" }, { nama: "asc" }] });

module.exports = {
  findAllByUser,
  countByUser,
  findById,
  create,
  update,
  remove,
  findKategori,
  findAllKategori,
};
