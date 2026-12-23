'use strict';

const seed = require('../data/seed-content.json');

const CONTENT = [
  ['api::recipe.recipe', 'recipes'],
  ['api::faq.faq', 'faqs'],
  ['api::hero-slide.hero-slide', 'heroSlides'],
];

// The website reads these without logging in, so the public role gets
// read-only access (find / findOne). Nothing here allows writing.
async function allowPublicRead(strapi) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!role) return;
  const permissions = strapi.db.query('plugin::users-permissions.permission');
  for (const [uid] of CONTENT) {
    for (const action of [`${uid}.find`, `${uid}.findOne`]) {
      // eslint-disable-next-line no-await-in-loop
      const exists = await permissions.findOne({ where: { action, role: role.id } });
      // eslint-disable-next-line no-await-in-loop
      if (!exists) await permissions.create({ data: { action, role: role.id } });
    }
  }
}

// Only fills an empty collection, so existing content is never overwritten.
async function seedContent(strapi) {
  for (const [uid, key] of CONTENT) {
    // eslint-disable-next-line no-await-in-loop
    if ((await strapi.documents(uid).count({})) > 0) continue;
    for (const entry of seed[key]) {
      // eslint-disable-next-line no-await-in-loop
      await strapi.documents(uid).create({ data: entry, status: 'published' });
    }
    strapi.log.info(`Seeded ${seed[key].length} entries for ${uid}`);
  }
}

module.exports = {
  register() {},
  async bootstrap({ strapi }) {
    await allowPublicRead(strapi);
    if (process.env.SEED_CONTENT !== 'false') await seedContent(strapi);
  },
};
