const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./docs/swagger");
const { requireAuth } = require("./middleware/auth");
const { loginLimiter } = require("./middleware/rateLimit");
const { errorHandler } = require("./middleware/errorHandler");

const authHandler = require("./handlers/authHandler");
const servisHandler = require("./handlers/servisHandler");
const kategoriHandler = require("./handlers/kategoriHandler");
const transaksiHandler = require("./handlers/transaksiHandler");

const app = express();

app.use(cors());
app.use(express.json());
// Express 5: req.body bernilai undefined kalau klien tidak mengirim body.
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

// Auth
app.post("/api/auth/register", authHandler.register);
app.post("/api/auth/login", loginLimiter, authHandler.login);

// Profile
app.get("/api/profile", requireAuth, authHandler.profile);
app.put("/api/profile", requireAuth, authHandler.updateProfile);
app.put("/api/profile/password", requireAuth, authHandler.updatePassword);

// Route servis
app.get("/api/servis", requireAuth, servisHandler.list);
app.get("/api/servis/:id", requireAuth, servisHandler.detail);
app.post("/api/servis", requireAuth, servisHandler.create);
app.put("/api/servis/:id", requireAuth, servisHandler.update);
app.delete("/api/servis/:id", requireAuth, servisHandler.remove);

// Route kategori
app.get("/api/kategori", requireAuth, kategoriHandler.list);
app.get("/api/kategori/:id", requireAuth, kategoriHandler.detail);
app.post("/api/kategori", requireAuth, kategoriHandler.create);
app.put("/api/kategori/:id", requireAuth, kategoriHandler.update);
app.delete("/api/kategori/:id", requireAuth, kategoriHandler.remove);

// Route transaksi
app.get("/api/transaksi", requireAuth, transaksiHandler.list);
app.get("/api/transaksi/:id", requireAuth, transaksiHandler.detail);
app.post("/api/transaksi", requireAuth, transaksiHandler.create);
app.put("/api/transaksi/:id", requireAuth, transaksiHandler.update);
app.delete("/api/transaksi/:id", requireAuth, transaksiHandler.remove);

// Laporan
app.get("/api/laporan/ringkasan", requireAuth, transaksiHandler.ringkasan);

// Health check
app.get("/healthz", (req, res) => res.sendStatus(200));

// Dokumentasi Swagger
app.get("/swagger/index.html", (req, res) => res.redirect("/swagger/"));

app.use(
  "/swagger",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  }),
);

// Route yang tidak dikenal
app.use((req, res) => {
  res
    .status(404)
    .json({ error: { message: "route tidak ditemukan", code: "NOT_FOUND" } });
});

// Error handler harus paling akhir
app.use(errorHandler);

module.exports = app;
