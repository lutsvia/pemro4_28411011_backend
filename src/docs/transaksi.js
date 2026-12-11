const crudDocs = require("./crud");

const docs = crudDocs({
  tag: "Transaksi",
  path: "transaksi",
  properties: {
    kategori_id: { type: "integer", example: 1 },
    keterangan: { type: "string", maxLength: 255, example: "Beli oli 10 botol" },
    nominal: { type: "number", example: 500000 },
    tanggal: { type: "string", format: "date", example: "2026-11-27" },
  },
  required: ["kategori_id", "keterangan", "nominal", "tanggal"],
  listParams: [
    { name: "q", in: "query", description: "Cari keterangan", schema: { type: "string" } },
    { name: "tipe", in: "query", schema: { type: "string", enum: ["pemasukan", "pengeluaran"] } },
    { name: "kategori_id", in: "query", schema: { type: "integer" } },
    { name: "dari", in: "query", schema: { type: "string", format: "date" } },
    { name: "sampai", in: "query", schema: { type: "string", format: "date" } },
  ],
});

docs.tag.description = "Pemasukan dan pengeluaran bengkel";

docs.paths["/api/laporan/ringkasan"] = {
  get: {
    tags: ["Transaksi"],
    summary: "Ringkasan pemasukan, pengeluaran, dan saldo",
    security: [{ bearerAuth: [] }],
    parameters: [
      { name: "dari", in: "query", schema: { type: "string", format: "date" } },
      { name: "sampai", in: "query", schema: { type: "string", format: "date" } },
    ],
    responses: {
      200: { description: "Ringkasan berhasil ditampilkan" },
      400: { description: "Format tanggal tidak valid" },
      401: { description: "Token tidak ditemukan / tidak valid" },
    },
  },
};

module.exports = docs;
