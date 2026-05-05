import { Route, Routes } from "react-router-dom"
import  Home  from "../Conponents/home"
import { Login } from "../Conponents/login"
import { Student } from "../Conponents/student"
import { Register } from "../Conponents/Register"
import RequestStatus from "../Conponents/RequestStatus"
import UserRequests from "../Conponents/userRequest"
import AdminRoute from "./AdmitRoute"
import ViewRequests from "../Conponents/ViewRequests" 
import RequestDetails from "../Conponents/RequestDetails"

export const Routing = () => {
    return <>
        <Routes>
            <Route path="/" element={<Home></Home>}></Route>
            <Route path="/login" element={<Login></Login>}></Route>
            <Route path="/register" element={<Register></Register>}></Route>
            <Route path="/student" element={<Student></Student>}></Route>
            <Route path="/request/status" element={<RequestStatus></RequestStatus>}></Route>
            <Route path="/user-request" element={<UserRequests></UserRequests>}></Route>
            {/* טבלה של הבקשות הממתינות לאישור */}
            <Route path="/view-requests" element={
                <AdminRoute Component={ViewRequests} />
            } />
            
            {/*  פרטי בקשה עם אותו id */}
            <Route path="/request-details/:id" element={<RequestDetails />} />
        </Routes>
    </>
}

