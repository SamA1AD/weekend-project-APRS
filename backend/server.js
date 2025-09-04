const express = require("express");
const { createServer } = require("http");
const aprs = require("aprs-parser");
const app = express();
const port = 8080;
const cors = require("cors");
app.use(cors());
const knex = require("knex")(require("./knexfile.js")["development"]);
app.use(express.json());
const getOrCreateCallsign = require("./getOrCreateCallsign.js");

//aprs parsing
const { APRSISConnector, APRSParser } = aprs;
const conn = new APRSISConnector();
const parser = new APRSParser();
//front end comms
const httpServer = createServer(app);
const { Server } = require("socket.io");
const io = new Server(httpServer, {
  cors: {
    origin: ["http://127.0.0.1:5173", "http://localhost:5173"],
    methods: ["GET", "POST"],
  },
});
// [36.1, -86.9] = SW corner

// [36.3, -86.7] = NE corner
const CALLSIGN = "WSDP870";
const PASSCODE = "26838"; //pass code for firehose....i dont think this is needed
const FILTER = "r/36°39/-87°23/20";
let coord = [
  [35.65729624809628, -89.67041015625001],
  [37.43997405227057, -85.55603027343751]
]
app.post("/variable", (req, res) => {
  coord = req.body;
  console.log(coord)
  res.send({ success: true, value: coord });
});


//connecting to aprs firehose
conn.connect();

conn.on("aprs", async (event) => {
  if (event.data && "latitude" in event.data && "longitude" in event.data) {
    let lat = event.data.latitude;
    let lon = event.data.longitude;

    if (lat > coord[0][0] && lat < coord[1][0] && lon > coord[0][1] && lon < coord[1][1]) {
      // console.log(event);

      io.emit("aprsPacket", { event });

      await insertAprsMessage(knex, event);
    }
  }
});

io.on("connection", (socket) => {
  console.log("Frontend connected:", socket.id);
});

async function insertAprsMessage(knex, event) {
  try {
    const packet = event; // keep naming consistent

    // --- from + to callsigns ---
    const fromId = await getOrCreateCallsign(
      knex,
      packet.from?.call,
      packet.from?.ssid
    );
    const toId = packet.to
      ? await getOrCreateCallsign(knex, packet.to?.call, packet.to?.ssid)
      : null;

    // --- insert into aprs_messages ---
    let [msg] = await knex("aprs_messages")
      .insert({
        from_id: fromId,
        to_id: toId,
        raw: packet.raw,
        latitude: packet.data?.latitude || null,
        longitude: packet.data?.longitude || null,
        symbol: packet.data?.symbol || null,
        symbol_icon: packet.data?.symbolIcon || null,
        comment: packet.data?.comment || null,
        timestamp: packet.data?.timestamp || null,
        msg_enabled: packet.data?.msgEnabled || false,
      })
      .returning("id");

    const messageId = msg.id || msg;

    // --- VIA path ---
    if (packet.via && packet.via.length > 0) {
      for (let i = 0; i < packet.via.length; i++) {
        const hop = packet.via[i];
        const hopId = await getOrCreateCallsign(knex, hop.call, hop.ssid);
        await knex("aprs_via").insert({
          message_id: messageId,
          callsign_id: hopId,
          order: i,
        });
      }
    }

    // --- Course/speed ---
    if (
      packet.data?.extension?.courseDeg ||
      packet.data?.extension?.speedMPerS
    ) {
      await knex("course_speed").insert({
        message_id: messageId,
        course_deg: packet.data.extension.courseDeg || null,
        speed_mps: packet.data.extension.speedMPerS || null,
      });
    }

    // --- Weather ---
    if (packet.data?.weather) {
      await knex("weather").insert({
        message_id: messageId,
        wind_gust: packet.data.weather.windGust || null,
        temperature_c: packet.data.weather.temperature || null,
        rain_1h: packet.data.weather.rain1h || null,
        rain_24h: packet.data.weather.rain24h || null,
        rain_since_midnight: packet.data.weather.rainSinceMidnight || null,
        humidity: packet.data.weather.humidity || null,
        pressure: packet.data.weather.pressure || null,
        luminosity: packet.data.weather.luminosity || null,
      });
    }

    // --- PHG ---
    if (packet.data?.extension?.heightFeet !== undefined) {
      await knex("phg").insert({
        message_id: messageId,
        height_ft: packet.data.extension.heightFeet || null,
        gain_db: packet.data.extension.gaindB || null,
        directivity_deg: packet.data.extension.directivityDeg || null,
        power_watts: packet.data.extension.powerWatts || null,
      });
    }

    console.log(` Inserted APRS message ID ${messageId}`);
    return messageId;
  } catch (err) {
    console.error(" Error inserting APRS message:", err);
  }
}

httpServer.listen(port, () =>
  console.log(`Example app listening at http://localhost:${port}`)
);

// APRSMessage {
//   from: Callsign { ssid: '1', call: 'DM2DXG' },
//   to: Callsign { call: 'APMI03' },
//   via: [
//     Callsign { ssid: '2', call: 'WIDE2' },
//     Callsign { call: 'qAR' },
//     Callsign { call: 'DB0HBS' }
//   ],
//   raw: 'DM2DXG-1>APMI03,WIDE2-2,qAR,DB0HBS:@291505z5153.51N/01103.10E-PLXDigi U=18.2V." Digitest W02 ',
//   data: Position {
//     latitude: 51.89183333333333,
//     longitude: 11.051666666666666,
//     symbol: '/-',
//     symbolIcon: 'Home',
//     comment: 'PLXDigi U=18.2V." Digitest W02 ',
//     timestamp: 2025-08-29T15:05:00.000Z,
//     msgEnabled: true
//   }
// }
