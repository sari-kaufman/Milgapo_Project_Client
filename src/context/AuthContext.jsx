import { createContext, useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { loginUser, logoutUser } from '../Redux/userSlice';
import { resetRequest } from '../Redux/requestSlice';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // המשתנה שיגיד לנו בכל האתר אם יש משתמש מחובר או לא
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const dispatch = useDispatch(); 
    // ברגע שהאתר עולה (או כשמרעננים את הדף), בודקים אם יש טוקן שמור ב-cookies/LocalStorage
    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (token && savedUser) {
            try {
                // זמן התפוגה של הטוקן
                const payload = JSON.parse(atob(token.split('.')[1]));
                const expirationTime = payload.exp * 1000;

                if (Date.now() >= expirationTime) {
                    // אם עברה שעה - מתנתקים אוטומטית
                    logout();
                } else {
                    //   משאירים מחובר ומחזירים את המשתמש לרידקס
                    setIsLoggedIn(true);
                    dispatch(loginUser(JSON.parse(savedUser)));

                    // טיימר שיתנתק אוטומטית כשהשעה נגמרת
                    const timeRemaining = expirationTime - Date.now();
                    setTimeout(() => {
                        logout();
                    }, timeRemaining);
                }
            } catch (error) {
                logout(); // במקרה של שגיאה, מתנתקים ליתר ביטחון
            }
        }
    }, [dispatch]);;

    // פונקציה להתנתקות מהמערכת 
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLoggedIn(false);
        dispatch(logoutUser());
        dispatch(resetRequest());
    };

    return (
        <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, logout }}>
            {children}
        </AuthContext.Provider>
    );
};