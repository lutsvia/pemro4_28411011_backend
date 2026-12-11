const { InvalidInputError } = require("../error");

function parseId(id) {
  const value = String(id ?? "");

  if (!/^[1-9]\d*$/.test(value)) {
    throw new InvalidInputError("ID harus berupa angka bulat positif");
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed)) {
    throw new InvalidInputError("ID tidak valid");
  }

  return parsed;
}

function isTanggalValid(nilai) {
  if (typeof nilai !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    return false;
  }
  const [tahun, bulan, hari] = nilai.split("-").map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 1, hari));
  return (
    d.getUTCFullYear() === tahun &&
    d.getUTCMonth() === bulan - 1 &&
    d.getUTCDate() === hari
  );
}

// Untuk filter query string (opsional). Kosong -> undefined.
function parseTanggal(nilai, nama) {
  if (nilai === undefined || nilai === "") return undefined;
  if (!isTanggalValid(nilai)) {
    throw new InvalidInputError(`${nama} harus menggunakan format YYYY-MM-DD`);
  }
  return new Date(`${nilai}T00:00:00.000Z`);
}

function validate(body, aturan) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new InvalidInputError("Data harus berupa objek");
  }

  const data = {};

  for (const [kolom, rule] of Object.entries(aturan)) {
    const nilai = body[kolom];

    // Kolom wajib tidak boleh kosong atau tidak dikirim.
    if (
      rule.wajib &&
      (nilai === undefined ||
        nilai === null ||
        (typeof nilai === "string" && nilai.trim() === ""))
    ) {
      throw new InvalidInputError(`${kolom} wajib diisi`);
    }

    // Kolom opsional yang tidak dikirim tidak perlu divalidasi.
    if (nilai === undefined || nilai === null) {
      if (rule.wajib) {
        throw new InvalidInputError(`${kolom} wajib diisi`);
      }

      continue;
    }

    if (rule.tipe === "teks") {
      if (typeof nilai !== "string" || nilai.trim() === "") {
        throw new InvalidInputError(`${kolom} harus berupa teks`);
      }

      const teks = nilai.trim();

      if (rule.max !== undefined && teks.length > rule.max) {
        throw new InvalidInputError(`${kolom} maksimal ${rule.max} karakter`);
      }

      data[kolom] = teks;
    } else if (rule.tipe === "angka") {
      if (typeof nilai !== "number" && typeof nilai !== "string") {
        throw new InvalidInputError(`${kolom} harus berupa angka`);
      }

      if (typeof nilai === "string" && nilai.trim() === "") {
        throw new InvalidInputError(`${kolom} harus berupa angka`);
      }

      const angka = Number(nilai);

      if (!Number.isFinite(angka)) {
        throw new InvalidInputError(`${kolom} harus berupa angka`);
      }

      if (rule.min !== undefined && angka < rule.min) {
        throw new InvalidInputError(`${kolom} minimal ${rule.min}`);
      }

      if (rule.max !== undefined && angka > rule.max) {
        throw new InvalidInputError(`${kolom} maksimal ${rule.max}`);
      }

      data[kolom] = angka;
    } else if (rule.tipe === "tanggal") {
      if (typeof nilai !== "string") {
        throw new InvalidInputError(`${kolom} harus berupa tanggal`);
      }

      if (!isTanggalValid(nilai)) {
        throw new InvalidInputError(
          `${kolom} harus menggunakan format YYYY-MM-DD`,
        );
      }

      // Prisma butuh objek Date untuk kolom DateTime/@db.Date.
      data[kolom] = new Date(`${nilai}T00:00:00.000Z`);
    } else if (rule.tipe === "bilangan") {
      const n = typeof nilai === "string" && nilai.trim() !== "" ? Number(nilai) : nilai;
      if (!Number.isSafeInteger(n) || n < (rule.min ?? 1)) {
        throw new InvalidInputError(`${kolom} harus berupa bilangan bulat`);
      }
      data[kolom] = n;
    } else if (rule.tipe === "pilihan") {
      const v = typeof nilai === "string" ? nilai.trim().toLowerCase() : "";
      if (!rule.pilihan.includes(v)) {
        throw new InvalidInputError(
          `${kolom} harus salah satu dari: ${rule.pilihan.join(", ")}`,
        );
      }
      data[kolom] = v;
    } else if (rule.tipe === "boolean") {
      if (typeof nilai !== "boolean") {
        throw new InvalidInputError(`${kolom} harus berupa boolean`);
      }

      data[kolom] = nilai;
    } else {
      throw new Error(`Tipe validasi tidak dikenal: ${rule.tipe}`);
    }
  }

  return data;
}

module.exports = { validate, parseId, parseTanggal };
