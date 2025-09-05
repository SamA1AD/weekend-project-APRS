import {useState, useRef} from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents, Circle, LayerGroup, LayersControl, useMap, Rectangle} from "react-leaflet";
import "leaflet/dist/leaflet.css"
import L from "leaflet";


const Map = ({ info, center, setCenter, line, setLine, draw, circle, team, handleCenter, filter, bounds, setBounds, newArea }) => {
  const [messages, setMessages] = useState(false);

  function handleMessages() {
    if (messages) {
      setMessages(false)
    } else {
      setMessages(true)
    }
  }

  function ClickHandler() {
        useMapEvents({
          click(e) {
            setLine(prev => [...prev, [e.latlng.lat, e.latlng.lng]]);
          },
        });
        return null;
  }

    function BoundsHandler() {
        useMapEvents({
          click(e) {
            setBounds(prev => [...prev, [e.latlng.lat, e.latlng.lng]]);
          },
        });
        return null;
  }

   function PanTo({ coords }) {
    const map = useMap();
    if (coords) {
      map.setView(coords, map.getZoom(), { animate: true });
    }
    return null;
   }

  function handleSearch(call) {
      for (let each of info) {
      if (each.info.event.from.call == call) {
        setCenter([each.info.event.data.latitude, each.info.event.data.longitude])
      }
    }
  }

  const weatherIcon = new L.Icon({
  iconUrl: "/weather.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});


  // const animateRef = useRef(center)


  const fillRedOptions = { fillColor: 'red' }
  const fillBlueOptions = { fillColor: 'blue' }



  return (

      <MapContainer center={[36.1627, -86.7816]} zoom={7}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
      />
        <LayersControl position="topright">

          <LayersControl.Overlay checked name="Btech UvPro Range">
            <LayerGroup>
              {circle.map((coord, idx) => (
                <LayerGroup>
                  <Circle
                    center={coord}
                    pathOptions={fillRedOptions}
                    radius={10000}
                  />
                  <Circle
                    center={coord}
                    pathOptions={fillBlueOptions}
                    radius={5000}
                  />
                </LayerGroup>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>

          <LayersControl.Overlay checked name="Btech UvPro Urban Range ">
            <LayerGroup>
              {circle.map((coord, idx) => (
                <LayerGroup>
                  <Circle
                    center={coord}
                    pathOptions={fillRedOptions}
                    radius={1500}
                  />
                  <Circle
                    center={coord}
                    pathOptions={fillBlueOptions}
                    radius={500}
                  />
               </LayerGroup>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>
        </LayersControl>

      {info.map((packet, index) => {
        if (packet.info.event.data.weather) {
          return (<Marker
          icon={weatherIcon}
          key={index}
          position={[
            packet.info.event.data.latitude,
            packet.info.event.data.longitude,
          ]}
        >
            <Popup>
              temperature: {Math.floor((packet.info.event.data.weather.temperature* 9/5) + 32)}°F<br />
              humidity: {packet.info.event.data.weather.humidity}<br />
              wind gust: {packet.info.event.data.weather.windGust}<br />
              rain in the hour: {packet.info.event.data.weather.rain1h}<br />
              rain in the last day: {packet.info.event.data.weather.rain24h}

                </Popup>
        </Marker>)
        } else {
           return( <Marker
          key={index}
          position={[
            packet.info.event.data.latitude,
            packet.info.event.data.longitude,
          ]}
        >
          <Popup>{packet.info.event.from.call}</Popup>
        </Marker>)
          }


      })}
      {newArea && <Rectangle bounds={bounds} pathOptions={{ color: "black" }} />}
        <BoundsHandler/>
        {draw && <Polyline positions={line} color="black" />}
        <ClickHandler />
          <div className="teamContainer">
        <ul>
          <h3>Team</h3>
          {team.map(individual => (
            <li key={individual.id} onClick={() => handleCenter(individual.name)} >{individual.name}

            </li>
          ))}
            </ul>
      </div>
      <div className="messages" >
          <h4 className='message-title' > {filter ? 'Team' : 'Global' }</h4>
        { info.map(packet => (
        <li onClick={()=>handleSearch(packet.info.event.from.call)} >{`${packet.info.event.from.call}-- ${packet.info.event.data.comment}`}</li>
   ))}
      </div>
      { center && <PanTo coords={center} /> }
      </MapContainer>

    );


}

export default Map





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

//   data: Position {
//     latitude: 37.213,
//     longitude: -89.52933333333333,
//     symbol: '/_',
//     symbolIcon: 'WX Station',
//     extension: CourseSpeed { courseDeg: 253, speedMPerS: 0 },
//     weather: {
//       windGust: 0,
//       temperature: 18.333333333333332,
//       rain1h: 0,
//       rain24h: 0.762,
//       rainSinceMidnight: 0.762,
//       humidity: 96,
//       pressure: 1011,
//       luminosity: 0
//     },
//     comment: 'AmbientCWOP.com',
//     timestamp: 2025-09-05T02:34:00.000Z,
//     msgEnabled: true
//   }
// }