require('dotenv').config();

function getOrDefault(key, def) {
  const v = process.env[key];
  return v && v !== '' ? v : def;
}

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET belum diisi di .env");
  process.exit(1);
}

module.exports = {
  jwtSecret: process.env.JWT_SECRET,
  port: getOrDefault('PORT', '8080'),
  uploadDir: getOrDefault('UPLOAD_DIR', './uploads'),
};