import axios from 'axios';

// הכתובת של השרת    
const API_URL = 'http://localhost:5000/api/auth';

// פונקציה להתחברות - שולחת ת"ז וסיסמה לשרת 
export const login = async (tz, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, { tz, password });
        return response.data; // מחזיר אובייקט עם המשתמש והטוקן 
    } catch (error) {
        // זריקת השגיאה שהגיעה מהשרת (למשל "סיסמה שגויה")
        throw error.response ? error.response.data : new Error("שגיאת שרת");
    }
};

// פונקציה להרשמה - שולחת את פרטי המשתמש לשרת 
export const register = async (userData) => {
    try {
        const response = await axios.post(`${API_URL}/register`, userData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("שגיאת שרת");
    }
};