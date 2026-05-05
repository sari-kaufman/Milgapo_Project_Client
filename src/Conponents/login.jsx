import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { loginUser } from '../Redux/userSlice'
import swal from 'sweetalert'
import { login as loginService } from '../services/userService';
import { AuthContext } from '../context/AuthContext';
// ייבוא קובץ ה-CSS החדש
import './login_register.css'; 
// ייבוא תמונת הלוגו
import MilgapoLogo from '../pic/Logo3.png';

export const Login = () => {

    const [user, setUser] = useState({})
    const navigate = useNavigate()
    //לצורך קבלת המשתמשים מהסטור
    const dispatch = useDispatch()

    const { setIsLoggedIn } = useContext(AuthContext);

    // שליחה לשרת
    const send = async () => {
        if (!user.username || !user.password) {
             swal({
                 title: "שגיאה",
                 text: "נא להזין ת.ז. וסיסמה",
                 icon: "error",
                 buttons: false,
                 timer: 2000
             });
             return
        }

        try {
            // קריאה לשרת במקום חיפוש מקומי
            const data = await loginService(user.username, user.password);
            
            //  שמירת הטוקן ב-LocalStorage כדי שהמערכת תזהה 
            localStorage.setItem('token', data.token);

            // שמירת פרטי המשתמש כדי שישרדו גם את הרענון 
            localStorage.setItem('user', JSON.stringify(data.user));
            setIsLoggedIn(true);
            // עדכון הסטור עם המשתמש שחזר מהשרת 
            dispatch(loginUser(data.user));

            swal({
                title: "נכנסת בהצלחה!",
                text: `שלום ${data.user.firstName}`,
                icon: "success",
                buttons: false,
                timer: 1500
            }).then(() => {
                navigate('/'); // ניתוב לדף הבית רק אחרי שההודעה נעלמת
            });

        } catch (error) {
            // הצגת הודעת שגיאה שמגיעה מהשרת
            swal({
                title: "שגיאה",
                text: error.message || 'שם משתמש או סיסמה שגויים',
                icon: "error",
                buttons: false,
                timer: 2000
            }).then(() => {
                // אם המשתמש לא קיים, מפנה להרשמה אחרי שהשגיאה מוצגת
                navigate('/Register'); 
            }); 
        }
    }

    const send_new = () => {
        
            // לאח - עם סלש
            // לילד - בלי סלש
            navigate('/Register')
        }
       
        return (
        <div className="auth-page-wrapper">
            <div className="auth-card">
                
                {/* לוגו בחלק העליון של הטופס */}
                <img src={MilgapoLogo} alt="Milgapo Logo" className="auth-logo" />
                
                <h1 className="auth-title">כניסה למערכת</h1>

                {/* שדה ת.ז. */}
                <div className="input-group">
                    <input 
                        id='UN' 
                        placeholder="מספר זהות" 
                        onBlur={(e) => setUser({ ...user, username: e.target.value })}
                        className="auth-input"
                    />
                </div>
                
                {/* שדה סיסמה */}
                <div className="input-group">
                    <input 
                        type={'password'} 
                        id='PW' 
                        placeholder="סיסמה" 
                        onBlur={(e) => setUser({ ...user, password: e.target.value })}
                        className="auth-input"
                    />
                </div>
                
                {/* אזור פעולות נוספות (זכור אותי, שכחתי סיסמה) */}
                <div className="auth-options">
                    <label className="remember-me">
                        <input type="checkbox" />
                        זכור אותי
                    </label>
                    <a href="#" className="forgot-password">שכחת סיסמה?</a>
                </div>

                {/* כפתור כניסה */}
                <button onClick={send} className="auth-button">
                    התחבר
                </button>
                
                {/* ניתוב להרשמה (אין לך חשבון? צור אותו עכשיו [cite: 32]) */}
                <div className="auth-footer">
                    <span>אין לך חשבון?</span>
                    <button onClick={send_new} className="register-link-button">
                        צור אותו עכשיו
                    </button>
                </div>
            </div>
        </div>
    )
}
