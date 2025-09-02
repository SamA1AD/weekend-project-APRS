/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    .createTable("callsigns", (table) => {
      table.increments("id").primary();
      table.string("call").notNullable();
      table.string("ssid");
    })
    .createTable("aprs_messages", (table) => {
      table.increments("id").primary();
      table.integer("from_id").references("id").inTable("callsigns").notNullable();
      table.integer("to_id").references("id").inTable("callsigns");
      table.text("raw").notNullable();
      table.float("latitude");
      table.float("longitude");
      table.string("symbol");
      table.string("symbol_icon");
      table.text("comment");
      table.timestamp("timestamp");
      table.boolean("msg_enabled").defaultTo(false);
    })
    .createTable("aprs_via", (table) => {
      table.increments("id").primary();
      table.integer("message_id").references("id").inTable("aprs_messages").onDelete("CASCADE");
      table.integer("callsign_id").references("id").inTable("callsigns");
      table.integer("order");
    })
    .createTable("course_speed", (table) => {
      table.increments("id").primary();
      table.integer("message_id").references("id").inTable("aprs_messages").onDelete("CASCADE").unique();
      table.integer("course_deg");
      table.float("speed_mps");
    })
    .createTable("weather", (table) => {
      table.increments("id").primary();
      table.integer("message_id").references("id").inTable("aprs_messages").onDelete("CASCADE").unique();
      table.float("wind_gust");
      table.float("temperature_c");
      table.float("rain_1h");
      table.float("rain_24h");
      table.float("rain_since_midnight");
      table.float("humidity");
      table.float("pressure");
      table.float("luminosity");
    })
    .createTable("phg", (table) => {
      table.increments("id").primary();
      table.integer("message_id").references("id").inTable("aprs_messages").onDelete("CASCADE").unique();
      table.integer("height_ft");
      table.integer("gain_db");
      table.integer("directivity_deg");
      table.integer("power_watts");
    });
}



/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema
    .dropTableIfExists("phg")
    .dropTableIfExists("weather")
    .dropTableIfExists("course_speed")
    .dropTableIfExists("aprs_via")
    .dropTableIfExists("aprs_messages")
    .dropTableIfExists("callsigns");
};
