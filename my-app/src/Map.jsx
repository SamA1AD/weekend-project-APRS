import {useState, useRef} from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents, Circle, LayerGroup, LayersControl, useMap} from "react-leaflet";
import "leaflet/dist/leaflet.css"
import L from "leaflet";


const Map = ({ info, center, line, setLine, draw, circle, team, handleCenter }) => {

  function ClickHandler() {
        useMapEvents({
          click(e) {
            setLine(prev => [...prev, [e.latlng.lat, e.latlng.lng]]);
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

        {info.map((packet, index) => (
          <Marker
            key={index}
            position={[
              packet.info.event.data.latitude,
              packet.info.event.data.longitude,
            ]}
          >
            <Popup>{packet.info.event.from.call}</Popup>
          </Marker>
        ))}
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
      { center && <PanTo coords={center} /> }
      </MapContainer>

    );


}

export default Map


