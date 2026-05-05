import React, { useState, useContext } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import swal from 'sweetalert'
import { add, clearCurrent } from '../Redux/requestSlice' 
import { AuthContext } from '../context/AuthContext'
import { submitRequest } from '../services/requestService'

export const Send = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [isConfirmed, setIsConfirmed] = useState(false) 
    const [isLoading, setIsLoading] = useState(false);

    // שולפים את משתנה ההתחברות מתוך ה-Context 
    const { isLoggedIn } = useContext(AuthContext)

    const currentRequest = useSelector(state => state.request.current) 
    const currentUser = useSelector(state => state.user.current)

    const handleSubmit = async () => {
        // אם המשתמש לא מחובר (אין לו טוקן), נחסום אותו ונשלח אותו להתחבר
        if (!isLoggedIn) {
            swal('גישה חסומה', 'רק משתמש מחובר יכול להגיש בקשה בפועל. אנא התחברי למערכת.', 'warning')
            navigate('/login')
            return
        }

        //  האם המשתמש אכן מחובר 
        if (!currentUser || !currentUser.tz) {
            swal('שגיאה', 'יש להתחבר כדי לשלוח בקשה.', 'error')
            navigate('/login')
            return
        }

        //  האם אושרה הצהרת הנכונות 
        if (!isConfirmed) {
            swal('אזהרה', 'יש לאשר את הצהרת הנכונות לפני השליחה.', 'warning')
            return
        }

        //  הוספת ת.ז של המשתמש הנוכחי לבקשה 
        const requestWithTz = {
            ...currentRequest,
            tz: currentUser.tz, // הוספת ת.ז של המשתמש המחובר
        }
        
        // נועל את הכפתור של השליחה
        setIsLoading(true);

        try {
            // שולחים את הבקשה לשרת כדי שתישמר ב-MongoDB
            const savedRequest = await submitRequest(requestWithTz);
            
            // שומרים גם ברידקס כדי שהאתר יתעדכן מיד מבלי לרענן את הדף
            dispatch(add(savedRequest));
            
            // איפוס הבקשה הנוכחית כדי לנקות את הטופס
            dispatch(clearCurrent());
            
            swal('הבקשה נשמרה!', 'בקשתך נשלחה בהצלחה ונשמרה במערכת.', 'success');
            navigate('/'); 

        } catch (error) {
            // אם השרת זורק שגיאה (למשל, חסר קובץ חובה), נציג אותה למשתמש
            swal('שגיאה בשליחת הבקשה', error.message || 'אירעה שגיאה, אנא נסי שוב מאוחר יותר.', 'error');
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="send-form-wrapper">
            <h2>שלב 5: הצהרה ושליחה</h2>

            <div className="summary-box">
                <h3>סיכום נתונים </h3>
                <p><strong>מגיש הבקשה:</strong> {currentUser?.username || '---'}  (ת.ז: {currentUser?.tz || '---'})</p>
                <p><strong>מגמה:</strong> {currentRequest?.schoolDetails?.megama || 'לא הוזן'}</p>
                <p><strong>פרטי בנק:</strong> {currentRequest?.bankDetails?.bank || 'לא הוזן'}</p>
            </div>

            <div className="confirm-statement">
                <label>
                    <input 
                        type="checkbox" 
                        checked={isConfirmed} 
                        onChange={(e) => setIsConfirmed(e.target.checked)} 
                    />
                    אני מצהיר/ה בזאת כי כל הפרטים שמילאתי בטופס זה, לרבות פרטים אישיים, משפחתיים, לימודים ובנק, נכונים, מלאים ומעודכנים.
                </label>
            </div>

            <div className="send-buttons-group">
                <button 
                type="button"
                    onClick={() => navigate('/')} 
                >
                    ביטול 
                </button>
                <button 
                    onClick={handleSubmit} 
                    disabled={!isConfirmed || isLoading} 
                >
                   {isLoading ? 'שולח נתונים, אנא המתן...' : 'שליחה סופית'}
                </button>
            </div>
        </div>
    )
}