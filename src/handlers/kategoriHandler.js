const kategoriService = require("../services/kategoriService");
const { ok } = require("../utils/response");
const { parseId } = require("../utils/validate");

async function list(req, res, next) {
  try {
    const tipe = typeof req.query.tipe === "string" ? req.query.tipe : "";
    ok(res, 200, await kategoriService.list(tipe));
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    ok(res, 200, await kategoriService.detail(parseId(req.params.id)));
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    ok(res, 201, await kategoriService.create(req.body));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    ok(
      res,
      200,
      await kategoriService.update(parseId(req.params.id), req.body),
    );
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await kategoriService.remove(parseId(req.params.id));
    ok(res, 200, { message: "data berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, detail, create, update, remove };
