// Dokumentasi API dalam format OpenAPI 3.
// Swagger UI membaca objek ini lalu membuat halamannya.
const spec = {
  openapi: "3.0.3",
  info: {
    title: "API Sistem Keuangan Bengkel",
    version: "1.0.0",
    description:
      "Login lewat /api/auth/login, lalu tekan tombol Authorize dan tempel token.",
  },
  // Path di bawah sudah diawali /api, jadi server cukup "/".
  servers: [{ url: "/" }],
  tags: [],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths: {},
};

// Daftar modul dokumentasi, tinggal tambah di sini kalau ada modul baru.
for (const modul of ["auth", "servis", "kategori", "transaksi"]) {
  const docs = require(`./${modul}`);
  spec.tags.push(docs.tag);
  Object.assign(spec.paths, docs.paths);
}

module.exports = spec;
