import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchUserRequests } from '../services/requestService'
import { setRequests } from '../Redux/requestSlice'
import '../style (2).css' 

export const UserRequests = () => {
    const dispatch = useDispatch()
    const currentUser = useSelector(state => state.user.current)
    const allRequests = useSelector(state => state.request.list)

    // מושך את הנתונים מהשרת ברגע שהדף עולה
    useEffect(() => {
        const loadMyRequests = async () => {
            if (currentUser && currentUser.tz) {
                try {
                    const data = await fetchUserRequests(currentUser.tz);
                    dispatch(setRequests(data));
                } catch (error) {
                    console.error("שגיאה בשליפת בקשות:", error);
                }
            }
        };
        loadMyRequests();
    }, [currentUser, dispatch]);

    // פונקציה להצגת תיאור הסטטוס המלא בעברית (כמו ב-ViewRequests)
    const getStatusLabel = (status) => {
        switch (status) {
            case 'waiting': return 'ממתין לאישור'
            case 'reject': return 'נדחה'
            case 'allow': return 'אושר'
            default: return 'לא ידוע'
        }
    }

    if (!currentUser) {
        // **עיצוב: מציג כרטיס ממוקד הדורש התחברות**
        return (
            <div className="app-view-wrapper">
                <div className="view-card no-user-card">
                    <span className="no-user-icon">👤</span>
                    <h2 className="no-user-title">אנא היכנסי לחשבון</h2>
                    <p className="no-user-message">כדי לצפות בבקשות שהגשת, עליך להיות מחוברת למערכת.</p>
                    <Link to="/login" className="view-btn primary-btn">
                        מעבר למסך כניסה
                    </Link>
                </div>
            </div>
        )
    }

    const userTz = String(currentUser.tz).trim()
    const userRequests = allRequests.filter(r => String(r.tz).trim() === userTz)

    return (
        // **עיצוב: עטיפה כללית**
        <div className="app-view-wrapper">
            <div className="view-card">
                <div className="section-header">
                    <br /><br />
                    <h1>📝 הבקשות שלי</h1><br />
                    <p>סה"כ בקשות שהוגשו על ידך: {userRequests.length}</p>
                </div>

                {userRequests.length === 0 ? (
                    // **עיצוב: הודעת אין בקשות**
                    <div className="alert-message success-alert">
                        לא נמצאו בקשות עבור המשתמש הזה.
                    </div>
                ) : (
                    // **עיצוב: טבלה מעוצבת**
                    <table className="requests-table"> 
                        <thead>
                            <tr>
                                <th>קוד בקשה</th>
                                <th>תאריך הגשה</th>
                                <th>סטטוס</th>
                                <th>פעולה</th>
                            </tr>
                        </thead>

                        <tbody>
                            {userRequests.map(req => (
                                <tr key={req.code || req._id}>
                                    <td>{req.code || (req._id && req._id.substring(0,6))}</td>
                                    <td>{req.createdAt ? new Date(req.createdAt).toLocaleDateString('he-IL') : 'לא ידוע'}</td>
                                    <td>
                                        {/* שימוש בקלאס הסטטוס המעוצב לציון הצבע */}
                                        <span className={`status-tag ${req.status}`}> 
                                            {getStatusLabel(req.status)}
                                        </span>
                                    </td>
                                    <td>
                                        <Link to={`/request-details/${req.code}`} className="action-link">
                                            צפה בפרטים
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}

export default UserRequests