const transaksiService = require("../services/transaksiService");
const { ok, paginated } = require("../utils/response");
const { parseId } = require("../utils/validate");

async function list(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const { data, total, page, limit } = await transaksiService.list(
      req.userId,
      q,
      req.query.page,
      req.query.limit,
    );
    paginated(res, 200, data, page, limit, total);
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    ok(
      res,
      200,
      await transaksiService.detail(req.userId, parseId(req.params.id)),
    );
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    ok(res, 201, await transaksiService.create(req.userId, req.body));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    ok(
      res,
      200,
      await transaksiService.update(req.userId, parseId(req.params.id), req.body),
    );
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await transaksiService.remove(req.userId, parseId(req.params.id));
    ok(res, 200, { message: "data berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}

async function kategori(req, res, next) {
  try {
    ok(res, 200, await transaksiService.listKategori());
  } catch (err) {
    next(err);
  }
}

module.exports = { list, detail, create, update, remove, kategori };
