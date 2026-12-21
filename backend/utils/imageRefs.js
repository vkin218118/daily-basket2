const { badRequest } = require('./errors');

function assertImageRefs(values) {
  const refs = [values.imageUrl, values.logoUrl, values.coverUrl, ...(values.images || [])].filter(Boolean);
  for (const ref of refs) {
    if (!ref.startsWith('/uploads/') && !/^https:\/\//i.test(ref)) {
      throw badRequest('Images must use an uploaded file or a secure https URL');
    }
  }
}

module.exports = { assertImageRefs };
