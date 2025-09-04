import { useState, useEffect } from 'react'
import Map from './Map.jsx'
import { io } from 'socket.io-client';
const socket = io("http://localhost:8080")


import './App.css'

function App() {
  //MAP STATE
  const [aprs, setAprs] = useState([])
  const [center, setCenter] = useState();
  //TEAM STATE
  const [newMember, setNewMember] = useState("");
  const [team, setTeam] = useState([]);
  const [id, setId] = useState(1)
  const [remove, setRemove] = useState('');
  const [filter, setFilter] = useState(false);
  const [fAprs, setFAprs] = useState([])
  const [info, setInfo] = useState(aprs)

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
  const [distance, setDistance] = useState()
  const [circle, setCircle] = useState([]);

  useEffect(() => {
    if (!fAprs) return;
     const newCircles = fAprs.map(each => [
    each.info.event.data.latitude,
    each.info.event.data.longitude
     ]);
    setCircle(newCircles)
  }, [team])


    function getDistanceMiles(lat1, lon1, lat2, lon2) {
      const R = 3958.8; // radius of Earth in miles
      const toRad = (deg) => deg * Math.PI / 180;

      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);

      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      setDistance(Math.floor(R * c))
    }


  useEffect(() => {
    socket.on("connect", () => {
      console.log("connected", socket.id)
    })

    socket.on("aprsPacket", (packet) => {

        var time = new Date().toLocaleTimeString()
      setAprs((prev) => [...prev, { info: packet, time: time }])

        if (
      team.some(member => member.name === packet.event.from.call)
    ) {
      setFAprs((prev) => [...prev, { info: packet, time: time }])
    }
    })
  }, [])


  useEffect(() => {
    filter ? setInfo(fAprs) : setInfo(aprs);
  },[filter, aprs, fAprs])




  //SET TEAM
    function handleTeam() {
      setTeam((prev) => [...prev, { id: id, name: newMember }])
      setId((prev) => prev + 1)
      let result = []
      for (let i = 0; i < aprs.length; i++){
        aprs[i].info.event.from.call == newMember ? result.push(aprs[i]) : undefined;
      }
      setFAprs((prev) => [...prev, ...result])
      setNewMember('')
    }

  function handleRemove() {
      if(team.length == -1) setFAprs([])
      let newTeam = team.filter(obj => obj.name != remove);
      setTeam(newTeam);
      let filteredfaprs = fAprs.filter(packet => packet.info.event.from.call != remove)
      setFAprs(filteredfaprs)
      if(team.length == -1) setFAprs([])
      setRemove('');
    }

  function handleFilter() {
    if (filter == true) {
        setFilter(false)
    } else (
      setFilter(true)
      )
  }

  function handleDraw() {
    if (draw == true) {
        setDraw(false)
    } else (
      setDraw(true)
      )
  }

  function handleErase() {
    setLine([]);
    setDistance()
  }

  function handleCenter(call) {
    for (let each of fAprs) {
      if (each.info.event.from.call == call) {
        setCenter([each.info.event.data.latitude, each.info.event.data.longitude])
      }
    }
  }

  function handleResetCenter() {
    setCenter()
  }


  return (
     <div className="app-layout">
      <Map info={info} center={center} setCenter={setCenter} line={line} setLine={setLine} draw={draw} circle={circle} team={team} handleCenter={handleCenter} filter={filter} />

      <div className="sidebar">
         <div>
        <input type="text" placeholder="Add team member..." value={newMember} onChange={(e) =>setNewMember(e.target.value) } />
        <button onClick={handleTeam} >Add</button>
        <div>
          <input type="text" placeholder="Team member to remove...." value={remove} onChange={(e)=>setRemove(e.target.value)} />
            <button onClick={handleRemove} >Remove</button>
            <div>
              <button onClick={handleDraw} >Draw</button>
              <h6>{draw.toString()}</h6>
              <button onClick={() => getDistanceMiles(line[0][0], line[0][1], line[1][0], line[1][1])} >Measure</button>
              <h6>{distance && `${distance} Miles`}</h6>
              <button onClick={() => handleErase()} >Erase</button>
              <button onClick={handleResetCenter} >Unfocus</button>
            </div>
          </div>
          <button onClick={handleFilter} >Show Team</button>

    </div>
      </div>

    </div>
  )
}

export default App
