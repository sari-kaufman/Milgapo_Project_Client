// import { useState } from "react"
// import { useDispatch } from "react-redux"
// import { add } from "./Redux/productSlice"

// export const Addreq = () => {
//     const [request, setrequest] = useState({})
//     const dispatch = useDispatch()

//     const send = () => {
//         dispatch(add(request))
//     }

//     return <>
//         <label htmlFor='D'>תיאור:</label><br></br>
//         <input id='D' placeholder="input desc" onBlur={(e) => setrequest({ ...request, desc: e.target.value })}></input><br></br>
//         <button onClick={send}>הוסף</button>
//     </>
// }
import { useState } from "react"
import { useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { add } from "./Redux/requestSlice" 

export const Addreq = () => {
    const [request, setrequest] = useState({})
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const send = () => {
        dispatch(add(request))
        // ניתוב לאחר הוספה (מתאימה לעמוד סטטוס)
        navigate("/request/status")
    }

    return <>
        <label htmlFor='D'>תיאור:</label><br />
        <input
          id='D'
          placeholder="input desc"
          value={request.desc || ""}
          onChange={(e) => setrequest({ ...request, desc: e.target.value })}
        /><br />
        <button className="btn primary" onClick={send}>הוסף</button>
    </>
}

export default Addreq