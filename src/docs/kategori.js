const crudDocs = require("./crud");

const docs = crudDocs({
  tag: "Kategori",
  path: "kategori",
  properties: {
    nama: { type: "string", maxLength: 100, example: "Servis kendaraan" },
    tipe: { type: "string", enum: ["pemasukan", "pengeluaran"], example: "pemasukan" },
  },
  required: ["nama", "tipe"],
  listParams: [
    { name: "tipe", in: "query", schema: { type: "string", enum: ["pemasukan", "pengeluaran"] } },
  ],
});

// Daftar kategori tidak dipaginasi, buang parameter page/limit.
docs.paths["/api/kategori"].get.parameters =
  docs.paths["/api/kategori"].get.parameters.filter(
    (p) => p.name !== "page" && p.name !== "limit",
  );

module.exports = docs;
