const { InvalidFileTypeError } = require("../utils/upload");

// errorHandler adalah satu-satunya tempat error diterjemahkan jadi response
// JSON. Service/handler tinggal `throw` instance dari src/errors.js, tidak
// perlu switch-case berulang di tiap endpoint seperti pola errors.Is di
// versi Go -- karena status HTTP & code sudah menempel di objek error itu
// sendiri (lihat AppError).
function errorHandler(err, req, res, next) {
  // Error dari multer (upload foto) ditangani lebih dulu, bentuknya beda
  // dari AppError karena datang dari library pihak ketiga.
  if (err instanceof InvalidFileTypeError) {
    return res
      .status(400)
      .json({ error: { message: err.message, code: "BAD_REQUEST" } });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      error: {
        message: "form tidak valid atau file terlalu besar",
        code: "BAD_REQUEST",
      },
    });
  }

  // Error Prisma yang umum: dibalas rapi, bukan 500.
  if (err.code === "P2002") {
    return res
      .status(409)
      .json({ error: { message: "data sudah ada", code: "CONFLICT" } });
  }
  if (err.code === "P2025") {
    return res.status(404).json({
      error: { message: "data tidak ditemukan", code: "NOT_FOUND" },
    });
  }
  if (err.code === "P2003") {
    return res.status(409).json({
      error: {
        message: "data masih dipakai atau referensi tidak valid",
        code: "CONFLICT",
      },
    });
  }

  if (err.status) {
    return res
      .status(err.status)
      .json({ error: { message: err.message, code: err.code } });
  }

  console.error(err);
  res
    .status(500)
    .json({ error: { message: "kesalahan server", code: "INTERNAL" } });
}

module.exports = { errorHandler };
