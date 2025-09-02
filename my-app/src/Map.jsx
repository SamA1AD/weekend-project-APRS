import {useState} from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents  } from "react-leaflet";
import "leaflet/dist/leaflet.css"
import L from "leaflet";


const Map = ({ info, center, line, setLine, draw }) => {

  function ClickHandler() {
        useMapEvents({
          click(e) {
            setLine(prev => [...prev, [e.latlng.lat, e.latlng.lng]]);
          },
        });
        return null;
      }

    return (
      <MapContainer
        center={center}
        zoom={7}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />


        {info.map((packet, index) => (
            <Marker key={index} position={[packet.info.event.data.latitude, packet.info.event.data.longitude]}>
              <Popup>{packet.info.event.from.call}</Popup>
            </Marker>
        ))}
        {draw && <Polyline positions={line} color="black" />}
        <ClickHandler />
      </MapContainer>
    )


}

export default Map


