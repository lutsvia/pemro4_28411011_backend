const secured = [{ bearerAuth: [] }];

const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer" },
};

const res401 = { description: "Token tidak ditemukan / tidak valid" };
const res404 = { description: "Data tidak ditemukan" };

// Membuat dokumentasi OpenAPI untuk satu modul CRUD.
// Mengembalikan { tag, paths } yang digabung di swagger.js.
module.exports = function crudDocs({
  tag,
  path,
  properties,
  required = [],
  listParams = [],
}) {
  const body = {
    required: true,
    content: {
      "application/json": {
        schema: { type: "object", properties, required },
      },
    },
  };

  return {
    tag: { name: tag },
    paths: {
      [`/api/${path}`]: {
        get: {
          tags: [tag],
          summary: `Menampilkan daftar ${path}`,
          security: secured,
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10, maximum: 100 },
            },
            ...listParams,
          ],
          responses: { 200: { description: "Data berhasil ditampilkan" }, 401: res401 },
        },
        post: {
          tags: [tag],
          summary: `Menambahkan ${path}`,
          security: secured,
          requestBody: body,
          responses: {
            201: { description: "Data berhasil ditambahkan" },
            400: { description: "Input tidak valid" },
            401: res401,
          },
        },
      },
      [`/api/${path}/{id}`]: {
        get: {
          tags: [tag],
          summary: `Menampilkan detail ${path}`,
          security: secured,
          parameters: [idParam],
          responses: {
            200: { description: "Data ditemukan" },
            401: res401,
            403: { description: "Bukan pemilik data" },
            404: res404,
          },
        },
        put: {
          tags: [tag],
          summary: `Mengubah ${path}`,
          security: secured,
          parameters: [idParam],
          requestBody: body,
          responses: {
            200: { description: "Data berhasil diubah" },
            400: { description: "Input tidak valid" },
            401: res401,
            403: { description: "Bukan pemilik data" },
            404: res404,
          },
        },
        delete: {
          tags: [tag],
          summary: `Menghapus ${path}`,
          security: secured,
          parameters: [idParam],
          responses: {
            200: { description: "Data berhasil dihapus" },
            401: res401,
            403: { description: "Bukan pemilik data" },
            404: res404,
          },
        },
      },
    },
  };
};
