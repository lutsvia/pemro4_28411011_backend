function normalizePagination(rawPage, rawLimit) {
  const pageNumber = Number.parseInt(rawPage, 10);
  const limitNumber = Number.parseInt(rawLimit, 10);

  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  const limit =
    Number.isInteger(limitNumber) && limitNumber > 0
      ? Math.min(limitNumber, 100)
      : 10;

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
}

module.exports = { normalizePagination };
