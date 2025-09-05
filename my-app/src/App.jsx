import { useState, useEffect } from "react";
import Map from "./Map.jsx";
import { io } from "socket.io-client";
const socket = io("http://localhost:8080");

import "./App.css";

function App() {
  //MAP STATE
  const [aprs, setAprs] = useState([]);
  const [center, setCenter] = useState();
  //TEAM STATE
  const [newMember, setNewMember] = useState("");
  const [team, setTeam] = useState([]);
  const [id, setId] = useState(1);
  const [remove, setRemove] = useState("");
  const [filter, setFilter] = useState(false);
  const [fAprs, setFAprs] = useState([]);
  const [info, setInfo] = useState(aprs);

  //APRS INFORMATION
  // useEffect(() => {
  //   if (!team) return
  //    const filtered = aprs.filter(packet =>
  //   team.some(member =>
  //     member.name.toUpperCase() === packet.info.from.call.toUpperCase()
  //   )
  // );
  //   setFAprs(filtered)

  // },[aprs])

  const [line, setLine] = useState([]);
  const [draw, setDraw] = useState(false);
  const [distance, setDistance] = useState();
  const [circle, setCircle] = useState([]);
  const [bounds, setBounds] = useState([]);
  const [newArea, setNewArea] = useState(false);

  useEffect(() => {
    if (!fAprs) return;
    const newCircles = fAprs.map((each) => [
      each.info.event.data.latitude,
      each.info.event.data.longitude,
    ]);
    setCircle(newCircles);
  }, [team]);

  function getDistanceMiles(lat1, lon1, lat2, lon2) {
    const R = 3958.8; // radius of Earth in miles
    const toRad = (deg) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    setDistance(Math.floor(R * c));
  }

 function sendData() {
  fetch("http://localhost:8080/variable", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bounds.slice(-2)),
  })
    .catch((error) => {
      console.error( error);
    });
}

  useEffect(() => {
    socket.on("connect", () => {
      console.log("connected", socket.id);
    });

    socket.on("aprsPacket", (packet) => {
      var time = new Date().toLocaleTimeString();
      setAprs((prev) => [...prev, { info: packet, time: time }]);

      if (team.some((member) => member.name === packet.event.from.call)) {
        setFAprs((prev) => [...prev, { info: packet, time: time }]);
      }
    });
  }, []);

  useEffect(() => {
    filter ? setInfo(fAprs) : setInfo(aprs);
  }, [filter, aprs, fAprs]);

  //SET TEAM
  function handleTeam() {
    setTeam((prev) => [...prev, { id: id, name: newMember }]);
    setId((prev) => prev + 1);
    let result = [];
    for (let i = 0; i < aprs.length; i++) {
      aprs[i].info.event.from.call == newMember
        ? result.push(aprs[i])
        : undefined;
    }
    setFAprs((prev) => [...prev, ...result]);
    setNewMember("");
  }

  function handleRemove() {
    if (team.length == -1) setFAprs([]);
    let newTeam = team.filter((obj) => obj.name != remove);
    setTeam(newTeam);
    let filteredfaprs = fAprs.filter(
      (packet) => packet.info.event.from.call != remove
    );
    setFAprs(filteredfaprs);
    if (team.length == -1) setFAprs([]);
    setRemove("");
  }

  function handleFilter() {
    if (filter == true) {
      setFilter(false);
    } else setFilter(true);
  }

  function handleDraw() {
    if (draw == true) {
      setDraw(false);
    } else setDraw(true);
  }

  function handleNewArea() {
    if (bounds.length < 2) {
       return
    } else {
       if (newArea == true) {
      setNewArea(false);
    } else setNewArea(true);
     }

  }

  function handleErase() {
    setLine([]);
    setDistance();
  }
  function handleEraseBounds() {
    setNewArea(false)
    setBounds([]);
  }

  function handleCenter(call) {
    for (let each of fAprs) {
      if (each.info.event.from.call == call) {
        setCenter([
          each.info.event.data.latitude,
          each.info.event.data.longitude,
        ]);
      }
    }
  }

  function handleResetCenter() {
    setCenter();
  }

  function handleClearTeam() {
    setTeam([]);
    setFAprs([]);
  }

  return (
    <div className="app-layout">
      <Map
        info={info}
        center={center}
        setCenter={setCenter}
        line={line}
        setLine={setLine}
        draw={draw}
        circle={circle}
        team={team}
        handleCenter={handleCenter}
        filter={filter}
        bounds={bounds}
        setBounds={setBounds}
        newArea={newArea}
      />

      <div className="sidebar">
        <div className="team-add" >
          <input
            type="text"
            placeholder="Add team member..."
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
          />
          <button onClick={handleTeam}>Add</button>

            <input
              type="text"
              placeholder="Team member to remove...."
              value={remove}
              onChange={(e) => setRemove(e.target.value)}
            />
          <button onClick={handleRemove}>Remove</button>
          </div>

              <div className="bounds" >
              <button onClick={handleNewArea} >Bounds</button>
              <button onClick={sendData} >Search Bounds</button>
              <button onClick={handleEraseBounds} >Erase Bounds</button>
            </div>
            <div className="draw" >
              <button onClick={handleDraw}>Draw</button>
              <h6 className="check" >{draw ? "✅" : "❌"}</h6>
              <button
                onClick={() =>
                  getDistanceMiles(
                    line[0][0],
                    line[0][1],
                    line[1][0],
                    line[1][1]
                  )
                }
              >
                Measure
          </button>
          <button onClick={() => handleErase()}>Erase</button>
              <h6 className="measure" >{distance && `${distance} Miles`}</h6>

              </div>
              <div className="show-team" >
              <button onClick={handleResetCenter}>Unfocus</button>
          <button onClick={handleFilter}>Show Team</button>
          <button onClick={() => setAprs([]) && setFAprs([])} >Clear</button>
          <button onClick={handleClearTeam} >Clear Team</button>
            </div>
      </div>
    </div>
  );
}

export default App;
