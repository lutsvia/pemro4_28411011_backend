const crudDocs = require("./crud");

module.exports = crudDocs({
  tag: "Servis",
  path: "servis",
  properties: {
    nama_pelanggan: { type: "string", maxLength: 100, example: "Budi" },
    jenis_servis: { type: "string", maxLength: 100, example: "Ganti oli" },
    biaya: { type: "number", example: 75000 },
    tanggal: { type: "string", format: "date", example: "2026-11-27" },
    lunas: { type: "boolean", example: false },
  },
  required: ["nama_pelanggan", "jenis_servis", "biaya", "tanggal"],
  listParams: [
    { name: "q", in: "query", description: "Cari nama pelanggan", schema: { type: "string" } },
  ],
});
