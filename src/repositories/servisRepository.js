const prisma = require("../db");

// Kolom yang dikirim ke klien. created_at sengaja tidak ikut.
const kolom = {
  id: true,
  user_id: true,
  nama_pelanggan: true,
  jenis_servis: true,
  biaya: true,
  tanggal: true,
  lunas: true,
};

// mapRow mengubah tipe dari Prisma menjadi bentuk JSON yang ramah klien:
// Decimal -> angka biasa, tanggal -> teks YYYY-MM-DD.
function mapRow(row) {
  if (!row) return row;
  return {
    ...row,
    biaya: row.biaya === null ? null : Number(row.biaya),
    tanggal: row.tanggal && row.tanggal.toISOString().slice(0, 10),
  };
}

// Selalu dibatasi user_id, supaya pengguna hanya melihat datanya sendiri.
function buildWhere(userId, q) {
  const where = { user_id: userId };
  if (q) where.nama_pelanggan = { contains: q, mode: "insensitive" };
  return where;
}

async function create(data) {
  return mapRow(await prisma.servis.create({ data, select: kolom }));
}

async function findAllByUser(userId, q, limit, offset) {
  const rows = await prisma.servis.findMany({
    where: buildWhere(userId, q),
    orderBy: { id: "desc" },
    take: limit,
    skip: offset,
    select: kolom,
  });
  return rows.map(mapRow);
}

async function countByUser(userId, q) {
  return prisma.servis.count({ where: buildWhere(userId, q) });
}

async function findById(id) {
  return mapRow(
    await prisma.servis.findUnique({ where: { id }, select: kolom }),
  );
}

async function update(id, data) {
  return mapRow(
    await prisma.servis.update({ where: { id }, data, select: kolom }),
  );
}

async function remove(id) {
  await prisma.servis.delete({ where: { id } });
}

module.exports = {
  create,
  findAllByUser,
  countByUser,
  findById,
  update,
  remove,
};
