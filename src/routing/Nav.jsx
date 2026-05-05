import {Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser, logoutUser } from '../Redux/userSlice'
import { useContext, useState, useEffect } from 'react'
import { AuthContext } from '../context/AuthContext'
import { resetRequest } from '../Redux/requestSlice'
import './nav.css'
import logoImg from '../pic/Logo3.png'

export const Nav = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const student = useSelector(state => state.user.current)
    // שולפים את פונקציית ההתנתקות שמוחקת את הטוקן
    const { logout } = useContext(AuthContext)
    // בדיקה אם קיים משתמש מחובר ויש לו שם משתמש
    const isManager = student && student.tz === '111111111'
    
    // ניהול מצב לילה
    const [isDarkMode, setIsDarkMode] = useState(() => {
        return localStorage.getItem('darkMode') === 'true';
    });
    // כשהסטייט משתנה, מוסיפים או מסירים את הקלאס מה-body
    useEffect(() => {
        if (isDarkMode) {
            document.body.classList.add('dark-theme');
            localStorage.setItem('darkMode', 'true');
        } else {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('darkMode', 'false');
        }
    }, [isDarkMode]);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    // פונקציה להתנתקות
    const exit = () => {
        logout() // מוחק את הטוקן מהדפדפן
        dispatch(logoutUser(null)) // איפוס המשתמש המחובר
        dispatch(resetRequest()) // איפוס הבקשה הנוכחית כדי לנקות את הטופס
        navigate('/') // ניתוב לדף הבית לאחר יציאה
    }

    return (
        <nav className="navbar">
            <div className="nav-container">
                <Link to="/" className="nav-logo">
                    <img 
                        src={logoImg} 
                        alt="milgapo מלגה בקליק" 
                        className="nav-logo-img" 
                    />
                </Link>
                <ul className="nav-menu">

                    {/* כפתור שמש/ירח למצב לילה */}
                    <li className="nav-item">
                        <button onClick={toggleDarkMode} className="dark-mode-toggle" title={isDarkMode ? 'מעבר למצב יום' : 'מעבר למצב לילה'}>
                            {isDarkMode ? (
                                // אייקון שמש
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sun-icon"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                            ) : (
                                // אייקון ירח
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="moon-icon"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                            )}
                        </button>
                    </li>

                    <li className="nav-item">
                        <Link to="/" className="nav-link">דף הבית</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/login" className="nav-link">כניסה</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="student" className="nav-link">הגשת בקשה</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/request/status" className="nav-link">צפיה בסטטוס</Link>
                    </li>
                    {!student ? (
                        // אם לא מחובר: הצג כפתור כניסה/הרשמה
                        <li className="nav-item">
                            <Link to="/login" className="nav-link nav-btn"> התחבר/י / הירשם/י</Link>
                        </li>
                    ) : (
                        // אם מחובר: הצג שם משתמש וכפתור התנתקות
                        <>
                            {/* <li className="nav-item user-info">
                                שלום ל - {student.firstName || student.username}!
                            </li> */}
             {/* --- העיגול עם השם המלא ב-title --- */}
                             <li className="nav-item">
                               <div 
                                   className="user-avatar-circle" 
                                     // כאן אנחנו מוודאים שהשם המלא יופיע בבלון הצף
                                    title={`${student.firstName || student.username || ''} ${student.lastName || ''}`}
                                >
                                    {/* לקיחת האות הראשונה מהשם הפרטי או משם המשתמש */}
                                     {(student.firstName || student.username || "U").charAt(0).toUpperCase()}
                                </div>
                            </li>
                            <li className="nav-item">
                                <button onClick={exit} className="nav-link nav-btn-logout">
                                    התנתק/י
                                </button>
                            </li>
                        </>
                    )}
                    {isManager && (
                         <li className="nav-item">
                            <Link to="/view-requests" className="nav-link admin">🔐 הצגת הבקשות</Link>
                        </li>
                    )}
                </ul>
            </div>
        </nav>
    )
}
export default Nav