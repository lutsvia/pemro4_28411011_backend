const secured = [{ bearerAuth: [] }];
const json = (properties, required) => ({
  required: true,
  content: { "application/json": { schema: { type: "object", properties, required } } },
});

module.exports = {
  tag: { name: "Auth", description: "Registrasi, login, dan profil" },
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Daftar akun baru",
        requestBody: json(
          {
            nama: { type: "string", example: "Budi" },
            email: { type: "string", example: "budi@mail.com" },
            password: { type: "string", minLength: 6, example: "rahasia123" },
          },
          ["nama", "email", "password"],
        ),
        responses: {
          201: { description: "Akun dibuat" },
          400: { description: "Input tidak valid" },
          409: { description: "Email sudah terdaftar" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login, mengembalikan token JWT",
        requestBody: json(
          {
            email: { type: "string", example: "budi@mail.com" },
            password: { type: "string", example: "rahasia123" },
          },
          ["email", "password"],
        ),
        responses: {
          200: { description: "Login berhasil" },
          401: { description: "Email atau password salah" },
          429: { description: "Terlalu banyak percobaan" },
        },
      },
    },
    "/api/profile": {
      get: {
        tags: ["Auth"],
        summary: "Lihat profil",
        security: secured,
        responses: { 200: { description: "OK" }, 401: { description: "Token tidak valid" } },
      },
      put: {
        tags: ["Auth"],
        summary: "Ubah nama dan email",
        security: secured,
        requestBody: json(
          { nama: { type: "string" }, email: { type: "string" } },
          ["nama", "email"],
        ),
        responses: { 200: { description: "Profil diperbarui" }, 409: { description: "Email sudah dipakai" } },
      },
    },
    "/api/profile/password": {
      put: {
        tags: ["Auth"],
        summary: "Ganti password",
        security: secured,
        requestBody: json(
          { password_lama: { type: "string" }, password_baru: { type: "string", minLength: 6 } },
          ["password_lama", "password_baru"],
        ),
        responses: { 200: { description: "Password diperbarui" }, 400: { description: "Password lama salah / baru terlalu pendek" } },
      },
    },
  },
};
