import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import swal from 'sweetalert'
import { useDispatch, useSelector } from 'react-redux'
import { add, loginUser } from '../Redux/userSlice'
import { register as registerService } from '../services/userService';
import { AuthContext } from '../context/AuthContext';
// ייבוא קובץ ה-CSS החדש
import './login_register.css'; 
// ייבוא תמונת הלוגו
import MilgapoLogo from '../pic/Logo3.png';

export const Register = () => {
     const [user, setUser] = useState({})
     const [errors, setErrors] = useState({});

    const navigate = useNavigate()
    const dispatch = useDispatch()
    const users = useSelector(s => s.user.list)

    const { setIsLoggedIn } = useContext(AuthContext);
    // ----------------------------------------------------------------
    // פונקציות בדיקת תקינות 
    // ----------------------------------------------------------------

    // -------- CHECK USERNAME ----------
    const checkUsername = (value) => {
        let error = '';
        if (!value || value.trim().length < 3) {
            error = 'שם משתמש חייב להיות לפחות 3 תווים';
        } else if (!/^[A-Za-zא-ת\s]+$/.test(value)) { // הוספתי \s בשביל רווחים בין שם פרטי למשפחה
            error = 'רק אותיות מותרות בשם משתמש';
        }

        setErrors(prevErrors => ({ ...prevErrors, username: error }));
        setUser(prevUser => ({ ...prevUser, username: error ? '' : value }));
    };

    // -------- CHECK PASSWORD ----------
    const checkPassword = (value) => {
        let error = '';
        if (!value || value.trim().length < 4) {
            error = 'סיסמה חייבת להיות לפחות 4 תווים';
        }

        setErrors(prevErrors => ({ ...prevErrors, password: error }));
        setUser(prevUser => ({ ...prevUser, password: error ? '' : value }));
    };

    // -------- CHECK TZ (כולל אלגוריתם) ----------
    const checkTZ = (value) => {
        let error = '';
        
        // רק ספרות
        if (!/^\d*$/.test(value)) {
            error = 'רק מספרים מותרים בתעודת זהות';
        }
        // אורך חייב להיות 9
        else if (value.length !== 9) {
            error = 'ת.ז חייבת להכיל 9 ספרות';
        }
        // , בודק רק אם זה לא המנהל. בדיקת תקינות (אלגוריתם)
        else if (value !== '111111111'){
            let sum = 0;
            for (let i = 0; i < 9; i++) {
                let inc = Number(value[i]) * ((i % 2) + 1);
                sum += inc > 9 ? inc - 9 : inc;
            }
            if (sum % 10 !== 0) {
                error = 'ת.ז לא תקינה';
            }
        }

        setErrors(prevErrors => ({ ...prevErrors, tz: error }));
        setUser(prevUser => ({ ...prevUser, tz: error ? '' : value }));
    };

    // -------- CHECK EMAIL (אופציונלי) ----------
    const checkEmail = (value) => {
        let error = '';
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            error = 'מייל לא תקין!';
        }

        setErrors(prevErrors => ({ ...prevErrors, email: error }));
        setUser(prevUser => ({ ...prevUser, email: error ? '' : value }));
    };

    //     const send = () => {
    //     // בדיקה אחרונה: אם יש שגיאות ב-state או שדות חובה חסרים
    //     const hasErrors = Object.values(errors).some(err => err);
    //     if (hasErrors || !user.username || !user.password || !user.tz) {
    //         swal("שגיאה", "יש למלא את כל שדות החובה בצורה תקינה", "error");
    //         return;
    //     }

    //     const tz = String(user.tz).trim()
    //     const exists = users.some(u => String(u.tz).trim() === tz)
    //     if (exists) {
    //         swal('שגיאה', `ת.ז ${tz} כבר קיימת`, 'error')
    //         return
    //     }

    //     // הרדיוסר מבצע בדיקה נוספת ומעדכן  lastError אם יש
    //     dispatch(add(user))
    //     //אחרי שנרשמו-שומרים את שם המשתמש החדש
    //     dispatch(loginUser(user))
    //     swal(`Hello ${user.username}`, 'משתמש נוסף בהצלחה', 'success')
    //     navigate('/')
    // }


    // שליחה לשרת
    const send = async () => {
    // בדיקה אם יש שגיאות ב-state או שדות חובה חסרים
    const hasErrors = Object.values(errors).some(err => err);
    if (hasErrors || !user.username || !user.password || !user.tz) {
        swal({
            title: "שגיאה",
            text: "יש למלא את כל שדות החובה בצורה תקינה",
            icon: "error",
            buttons: false,
            timer: 2000
        });
        return;
    }

    try {
        // מכינים את השמות לשרת
        const nameParts = user.username.trim().split(' ');
        let fName = nameParts[0];
        // השרת דורש שם משפחה של לפחות 2 אותיות.
        // אם המשתמש לא הקליד רווח ושם נוסף, נשלח לו את המילה "לא ידוע" כדי שלא יקרוס.
        let lName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : "לא ידוע";

        const userData = {
            tz: String(user.tz).trim(),
            firstName: fName,
            lastName: lName,
            email: user.email || "",
            password: user.password
        };

        // שליחה לשרת האמיתי
        const data = await registerService(userData);

        // שמירת הטוקן
        localStorage.setItem('token', data.token);

        // שמירת פרטי המשתמש כדי שישרדו גם את הרענון 
        localStorage.setItem('user', JSON.stringify(data.user));

        setIsLoggedIn(true);

        dispatch(add(data.user));
        dispatch(loginUser(data.user));
        
        swal({
            title: `Hello ${user.username}`, 
            text: 'משתמש נוסף בהצלחה', 
            icon: 'success',
            buttons: false,
            timer: 1500
        }).then(() => {
            navigate('/');
        });

    } catch (err) {
        // הצגת השגיאה שמגיעה מהשרת (למשל ת"ז כפולה)
        swal({
            title: 'שגיאה', 
            text: err.message || 'ההרשמה נכשלה', 
            icon: 'error',
            buttons: false,
            timer: 2000
        });
    }
}

    return (
        <div className="auth-page-wrapper">
            <div className="auth-card">
                 
                <img src={MilgapoLogo} alt="Milgapo Logo" className="auth-logo" />
                
                <h1 className="auth-title">הרשמה למערכת</h1>
                
                {/* שדה שם משתמש */}
                {/* <div className="input-group">
                    <input id='UN' placeholder="שם פרטי ומשפחה" onBlur={(e) => setUser({ ...user, username: e.target.value })} className="auth-input"/>
                </div> */}
                <div className="input-group">
                    {/* שילוב ה-onChange עם פונקציית checkUsername */}
                    <input 
                      id='UN' 
                      placeholder="שם פרטי ומשפחה" 
                      onChange={(e) => checkUsername(e.target.value)} 
                      className={`auth-input ${errors.username ? 'input-error' : ''}`} // <--- הוספת קלאס שגיאה אם יש
                    />
                    {/* הצגת שגיאה מתחת לשדה */}
                    {errors.username && <p className="error-message">{errors.username}</p>} 
                </div>

                {/* שדה סיסמה */}
                {/* <div className="input-group">
                    <input type={'password'} id='PW' placeholder="סיסמה" onBlur={(e) => setUser({ ...user, password: e.target.value })} className="auth-input"/>
                </div> */}
                <div className="input-group">
                    {/* שילוב ה-onChange עם פונקציית checkPassword */}
                    <input 
                      type={'password'} 
                      id='PW' 
                      placeholder="סיסמה" 
                      onChange={(e) => checkPassword(e.target.value)} 
                      className={`auth-input ${errors.password ? 'input-error' : ''}`}
                    />
                    {errors.password && <p className="error-message">{errors.password}</p>}
                </div>
                
                {/* שדה ת.ז. */}
                {/* <div className="input-group">
                    <input id='TZ' placeholder="מספר זהות (ת.ז.)" onBlur={(e) => setUser({ ...user, tz: e.target.value })} className="auth-input"/>
                </div> */}
                <div className="input-group">
                    {/* שילוב ה-onChange עם פונקציית checkTZ */}
                    <input 
                      id='TZ' 
                      placeholder="מספר זהות (ת.ז.)" 
                      onChange={(e) => checkTZ(e.target.value)} 
                      className={`auth-input ${errors.tz ? 'input-error' : ''}`}
                      maxLength={9} // <--- הוספתי מגבלת אורך מקסימלית
                    />
                    {errors.tz && <p className="error-message">{errors.tz}</p>}
                </div>

                {/* שדה אימייל (אופציונלי) */}
                {/* <div className="input-group">
                    <input id='EM' placeholder="דוא''ל (אופציונלי)" onBlur={(e) => setUser({ ...user, email: e.target.value })} className="auth-input"/>
                </div> */}
                <div className="input-group">
                    {/* שילוב ה-onChange עם פונקציית checkEmail */}
                    <input 
                      id='EM' 
                      placeholder="דוא''ל (אופציונלי)" 
                      onChange={(e) => checkEmail(e.target.value)} 
                      className={`auth-input ${errors.email ? 'input-error' : ''}`}
                    />
                    {errors.email && <p className="error-message">{errors.email}</p>}
                </div>

                {/* כפתור שליחה */}
                <button onClick={send} className="auth-button register-button">
                    הרשמה ושליחה
                </button>
            </div>
        </div>
    )
    
    // return <>
    //     <br /><br /><br />
    //     <h1>Register</h1>
    //      <label htmlFor='UN'>שם משתמש:</label><br></br>
    //     <input id='UN' placeholder="input username" onBlur={(e) => setUser({ ...user, username: e.target.value })}></input><br></br>
    //     <label htmlFor='PW'>סיסמה:</label><br></br>
    //     <input type={'password'} id='PW' placeholder="input password" onBlur={(e) => setUser({ ...user, password: e.target.value })}></input><br></br>
    //     <label htmlFor='TZ'>ת.ז:</label><br></br>
    //     <input id='TZ' placeholder="input tz" onBlur={(e) => setUser({ ...user, tz: e.target.value })}></input><br></br>
    //     <label htmlFor='EM'>אימייל (אופציונלי):</label><br></br>
    //     <input id='EM' placeholder="input email" onBlur={(e) => setUser({ ...user, email: e.target.value })}></input><br></br>
    //     <button onClick={send}>שלח</button>
    // </>
    
}