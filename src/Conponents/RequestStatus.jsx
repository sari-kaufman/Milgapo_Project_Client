import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchUserRequests } from '../services/requestService'
import { setRequests } from '../Redux/requestSlice'

export const RequestStatus = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const currentUser = useSelector(state => state.user?.current)
  const currentRequest = useSelector(state => state.request?.current)
  const allRequests = useSelector(state => state.request?.list || [])

// --- משיכת הנתונים מהשרת ברגע שהדף עולה ---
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


  if (!currentUser) {
    return (
      <div className="app-view-wrapper">
        <div className="view-card no-user-card"> {/* קלאס ייעודי לכרטיס זה */}
            <div className="no-user-icon">🔒</div> {/* אייקון בולט */}
            <h2 className="no-user-title">אזור אישי סגור</h2>
            <p className="no-user-message">
                נא להתחבר למערכת כדי לצפות בסטטוס הבקשות שלך.
            </p>
            <button 
                onClick={() => navigate('/login')}
                className="view-btn primary-btn" /* שימוש בכפתור CTA שעיצבנו */
            >
                מעבר לכניסה / הרשמה
            </button>
        </div>
      </div>
    )
  }

  // סינון בקשות לפי ת.ז של המשתמש הנוכחי
  const userTz = String(currentUser.tz).trim()
  const userRequests = allRequests.filter(r => String(r.tz).trim() === userTz)

  // בחירת הבקשה האחרונה: לפי createdAt אם קיים 
  const lastByDate = userRequests
    .slice()
    .sort((a, b) => {
      if (a.createdAt && b.createdAt) return new Date(b.createdAt) - new Date(a.createdAt)
    })[0]

    const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'לא ידוע'
    try {
        //  תצוגה קריאה יותר
        return new Date(timestamp).toLocaleDateString('he-IL', {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    } catch {
        return timestamp // אם נכשל בפרמוט, מחזיר את הגולמי
    }
}


  const lastRequest = lastByDate || (currentRequest && String(currentRequest.tz ).trim() === userTz ? currentRequest : null)

  const getStatusLabel = (status) => {
    switch (status) {
      case 'waiting': return 'בהמתנה'
      case 'allow': return 'אושרה'
      case 'reject': return 'דחויה'
      default: return 'לא ידוע'
    }
  }

  return (
    <div className="app-view-wrapper">
      {/* שימוש בקלאס הייעודי לעיצוב הצר והנקי */}
      <div className="view-card status-page-card">

        {!lastRequest ? (
          <div className="alert-message info">
            לא נמצאה בקשה עבור המשתמש הזה. 
            <button 
              className="view-btn primary-btn" 
              onClick={() => navigate('/Student')}
              style={{ marginTop: '15px' }}
            >
              הגשת בקשה חדשה
            </button>
          </div>
        ) : (
          <>
            <div className="status-page-header">
                <h1>סטטוס הבקשות שלך</h1>
                <p>הבקשה האחרונה המעודכנת מתוך המערכת לפי ת.ז.</p>
            </div>

            <div className="status-divider"></div>

            <div className="status-request-info">
                <h2>בקשה מספר: #{lastRequest.code || (lastRequest._id && lastRequest._id.substring(0,6))}</h2>
                <p className="status-date">תאריך הגשה: {formatTimestamp(lastRequest.createdAt)}</p>
            </div>

            <div className="status-badge-container">
                <span>סטטוס:</span>
                <span className={`status-tag ${lastRequest.status}`}>
                    {getStatusLabel(lastRequest.status)}
                </span>
            </div>

            <div className="status-actions-group">
                {/* כפתור 1: הגשת בקשה חדשה */}
                <button className="btn-outline-clean" onClick={() => navigate('/Student')}>
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    הגשת בקשה חדשה
                </button>

                {/* כפתור 2: כל הבקשות שלי */}
                <button className="btn-outline-clean" onClick={() => navigate('/user-request')}>
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="8" y1="6" x2="21" y2="6"></line>
                        <line x1="8" y1="12" x2="21" y2="12"></line>
                        <line x1="8" y1="18" x2="21" y2="18"></line>
                        <line x1="3" y1="6" x2="3.01" y2="6"></line>
                        <line x1="3" y1="12" x2="3.01" y2="12"></line>
                        <line x1="3" y1="18" x2="3.01" y2="18"></line>
                    </svg>
                    כל הבקשות שלי
                </button>

                {/* כפתור 3: צפה בפרטים */}
                <button className="btn-solid-clean" onClick={() => navigate(`/request-details/${lastRequest.code || lastRequest._id}`)}>
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    צפה בפרטים
                </button>
            </div>
          </>
        )}

      </div>
    </div>
  )

}

export default RequestStatus