import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"

export const AdminRoute = ({ Component }) => {
    const current = useSelector(state => state.user?.current)
    const isAdmin = current?.tz === '111111111' 
    if (!isAdmin){
        return <Navigate to="/login" replace />;
    } 
    return <Component />;
}
export default AdminRoute