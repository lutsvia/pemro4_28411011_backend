const prisma = require("../db");

const kolom = {
  id: true,
  user_id: true,
  kategori_id: true,
  keterangan: true,
  nominal: true,
  tanggal: true,
  kategori: { select: { id: true, nama: true, tipe: true } },
};

function mapRow(row) {
  if (!row) return row;
  return {
    ...row,
    nominal: Number(row.nominal),
    tanggal: row.tanggal && row.tanggal.toISOString().slice(0, 10),
  };
}

// Selalu dibatasi user_id. filter: { q, tipe, kategoriId, dari, sampai }
function buildWhere(userId, filter = {}) {
  const where = { user_id: userId };
  if (filter.q) where.keterangan = { contains: filter.q, mode: "insensitive" };
  if (filter.kategoriId) where.kategori_id = filter.kategoriId;
  if (filter.tipe) where.kategori = { tipe: filter.tipe };
  if (filter.dari || filter.sampai) {
    where.tanggal = {};
    if (filter.dari) where.tanggal.gte = filter.dari;
    if (filter.sampai) where.tanggal.lte = filter.sampai;
  }
  return where;
}

async function create(data) {
  return mapRow(await prisma.transaksi.create({ data, select: kolom }));
}

async function findAllByUser(userId, filter, limit, offset) {
  const rows = await prisma.transaksi.findMany({
    where: buildWhere(userId, filter),
    orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    take: limit,
    skip: offset,
    select: kolom,
  });
  return rows.map(mapRow);
}

async function countByUser(userId, filter) {
  return prisma.transaksi.count({ where: buildWhere(userId, filter) });
}

async function findById(id) {
  return mapRow(
    await prisma.transaksi.findUnique({ where: { id }, select: kolom }),
  );
}

async function update(id, data) {
  return mapRow(
    await prisma.transaksi.update({ where: { id }, data, select: kolom }),
  );
}

async function remove(id) {
  await prisma.transaksi.delete({ where: { id } });
}

// Total nominal per tipe kategori dalam rentang tanggal.
async function sumByTipe(userId, tipe, dari, sampai) {
  const r = await prisma.transaksi.aggregate({
    where: buildWhere(userId, { tipe, dari, sampai }),
    _sum: { nominal: true },
    _count: true,
  });
  return { total: Number(r._sum.nominal ?? 0), jumlah: r._count };
}

module.exports = {
  create,
  findAllByUser,
  countByUser,
  findById,
  update,
  remove,
  sumByTipe,
};
