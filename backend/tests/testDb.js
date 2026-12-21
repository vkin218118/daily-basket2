// Every suite drops its database, so refuse anything not clearly a test database.
function resolveTestUri(env = process.env) {
  const source = env.MONGO_URI_TEST || env.MONGO_URI;
  if (!source) throw new Error('Set MONGO_URI_TEST to a dedicated test database');
  const url = new URL(source);
  if (!env.MONGO_URI_TEST) url.pathname = '/dailybasket_test';
  const name = url.pathname.slice(1);
  if (!/_test$/i.test(name)) {
    throw new Error(`Refusing to run tests: database "${name}" does not end in "_test"`);
  }
  return url.toString();
}

module.exports = { resolveTestUri };
