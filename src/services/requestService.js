import axios from 'axios';

// זה הכתובת של השרת שמטפל בבקשות
const API_URL = 'http://localhost:5000/api/requests';

// פונקציה שמקבלת את כל נתוני הטופס (מהרידקס) ושולחת אותם לשרת
export const submitRequest = async (requestData) => {
    
    // FormData זה אובייקט מיוחד של הדפדפן שיודע לשדר קבצים יחד עם טקסט לשרת
    const formData = new FormData();

    // צירוף תעודת הזהות 
    formData.append('tz', requestData.tz);

    // צירוף האובייקטים (פרטים אישיים, משפחה וכו')
    formData.append('personalDetails', JSON.stringify(requestData.personalDetails));
    formData.append('familyDetails', JSON.stringify(requestData.familyDetails));
    formData.append('schoolDetails', JSON.stringify(requestData.schoolDetails));
    formData.append('bankDetails', JSON.stringify(requestData.bankDetails));

    // צירוף הקבצים הפיזיים עצמם
    // מוודאים שהקובץ קיים לפני שמצרפים אותו
    if (requestData.files.idCopy) {
        formData.append('idCopy', requestData.files.idCopy);
    }
    if (requestData.files.parentsIdCopy) {
        formData.append('parentsIdCopy', requestData.files.parentsIdCopy);
    }
    if (requestData.files.studyApproval) {
        formData.append('studyApproval', requestData.files.studyApproval);
    }
    if (requestData.files.bankApproval) {
        formData.append('bankApproval', requestData.files.bankApproval);
    }

    // שליפת הטוקן של המשתמש (כדי שהשרת יסכים לקבל את הבקשה, בגלל ה-checkAuth)
    const token = localStorage.getItem('token');
    try {
        // שליחת הבקשה לשרת עם axios
        const response = await axios.post(API_URL, formData, {
            headers: {
                'Content-Type': 'multipart/form-data', 
                // מצרפים את הטוקן לאבטחה
                'Authorization': `Bearer ${token}` 
            }
        });
        return response.data; 
    } catch (error) {
        // אם יש שגיאה, נזרוק אותה חזרה כדי שהקומפוננטה תציג אותה למשתמש
        throw error.response ? error.response.data : new Error("שגיאת תקשורת מול השרת");
    }
};

// משיכת נתונים מהשרת

// פונקציה שמביאה את כל הבקשות של סטודנט ספציפי (לפי ת.ז.)
export const fetchUserRequests = async (tz) => {
    // שולפים את הטוקן כדי שהשרת יסכים לדבר איתנו (checkAuth)
    const token = localStorage.getItem('token');
    try {
        const response = await axios.get(`${API_URL}/user/${tz}`, {
            headers: {
                'Authorization': `Bearer ${token}` 
            }
        });
        return response.data; // מחזיר מערך של הבקשות של הסטודנט
    } catch (error) {
        throw error.response ? error.response.data : new Error("שגיאה במשיכת בקשות המשתמש");
    }
};

// פונקציה שמביאה את כל הבקשות במערכת (עבור המנהל)
export const fetchAllRequests = async (filters = {}) => {
    // גם המנהל צריך לשלוח טוקן 
    const token = localStorage.getItem('token'); 
    try {
        const response = await axios.get(`${API_URL}/all`, {
            headers: {
                'Authorization': `Bearer ${token}` 
            },
            params: filters
        });
        return response.data; // מחזיר מערך של כלל הבקשות במסד הנתונים
    } catch (error) {
        throw error.response ? error.response.data : new Error("שגיאה במשיכת כל הבקשות");
    }
};

// פונקציה לעדכון סטטוס בקשה (אישור/דחייה) בשרת
export const updateStatusInServer = async (id, status) => {
    // שולפים את הטוקן של המנהל כדי לאשר לו את הפעולה
    const token = localStorage.getItem('token');
    
    try {
        //שולחים בקשה לפי הראוט שהגדירו (/:id/status) 
        const response = await axios.put(`${API_URL}/${id}/status`, 
            { status: status }, // זה ה-req.body שהשרת מחפש
            {
                headers: {
                    'Authorization': `Bearer ${token}` 
                }
            }
        );
        return response.data; 
    } catch (error) {
        throw error.response ? error.response.data : new Error("שגיאה בעדכון הסטטוס");
    }
};

// פונקציה חדשה למשיכת בקשה בודדת מהשרת (כדי להביא את הקבצים)
export const fetchRequestById = async (id) => {
    const token = localStorage.getItem('token');
    try {
        const response = await axios.get(`${API_URL}/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("שגיאה במשיכת פרטי הבקשה");
    }
};