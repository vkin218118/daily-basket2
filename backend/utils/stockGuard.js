const { badRequest, conflict } = require('./errors');
const { integer } = require('./validate');

/** A stock change must say which value it replaces, so sales are not overwritten. */
function stockFilter(body, values) {
  if (values.stock === undefined) return {};
  const expected = integer(body.expectedStock, 'expectedStock', { min: 0, required: true });
  return { stock: expected };
}

const staleStock = () => conflict('Stock changed while you were editing. Reload the product and try again.');

module.exports = { stockFilter, staleStock };
