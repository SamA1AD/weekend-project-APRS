async function getOrCreateCallsign(knex, call, ssid = null) {
  if (!call) return null;

  let existing = await knex("callsigns")
    .where({ call, ssid })
    .first();

  if (existing) return existing.id;

  let [id] = await knex("callsigns")
    .insert({ call, ssid })
    .returning("id");

  return id.id || id;
}

module.exports = getOrCreateCallsign;
