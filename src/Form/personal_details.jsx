import { useState, useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { updatePersonal, updateFiles } from "../Redux/requestSlice"
import swal from 'sweetalert'

export const Personal_details = (props) => {
    const currentPersonal= useSelector(state => state.request.current.personalDetails)
    const currentFiles = useSelector(state => state.request.current.files)
    const currentUser = useSelector(state => state.user.current)
    const dispatch = useDispatch()

    const [Personal, setPersonal]= useState({
        tz: "",
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        city: "",
        adress: "",
        zipCode: "",
        phoneNumber: "",
        telephone: "",
        email: ""
    })
    const [idCopyFile, setIdCopyFile] = useState(null)
    const [errors, setErrors] = useState({}) // נוסף: State לשגיאות
    const [isLoading, setIsLoading] = useState(false)

    // יצירת "מצביעים" (Refs) לשדות העיר והכתובת עבור גוגל מפות 
    //const cityInputRef = useRef(null);
    // const addressInputRef = useRef(null);

    // טעינת נתונים קיימים
    useEffect(() => {
        if(currentPersonal){
            setPersonal(currentPersonal)
        }
        // טוען קובץ קיים
        if(currentFiles && currentFiles.idCopy) {
            setIdCopyFile(currentFiles.idCopy)
        } 
        if (currentUser) {
            setPersonal(prev => ({
                ...prev,
                tz: currentUser.tz || prev.tz,
                firstName: currentUser.firstName || prev.firstName,
                lastName: currentUser.lastName || prev.lastName,
                email: currentUser.email || prev.email,
            }))
        }
    },[currentPersonal, currentFiles, currentUser]);

    // הפעלת ההשלמה האוטומטית של גוגל מפות 
    // useEffect(() => {
    //     // מוודאים שהסקריפט של גוגל ששמנו ב-index.html אכן נטען בהצלחה
    //     if (window.google && window.google.maps && window.google.maps.places) {
            
    //         // 1. חיבור גוגל מפות לשדה "עיר"
    //         if (cityInputRef.current) {
    //             const cityAutocomplete = new window.google.maps.places.Autocomplete(cityInputRef.current, {
    //                 types: ['(cities)'], // מורה לגוגל להביא רק שמות של ערים
    //                 componentRestrictions: { country: 'il' } // מגביל את החיפוש לישראל בלבד
    //             });

    //             // מאזין לאירוע שבו המשתמש בוחר עיר מהרשימה שקופצת
    //             cityAutocomplete.addListener('place_changed', () => {
    //                 const place = cityAutocomplete.getPlace();
    //                 if (place && place.name) {
    //                     // מעדכן את הסטייט וגם שולח מיד לרידקס כדי שלא יאבד
    //                     setPersonal(prev => {
    //                         const updated = { ...prev, city: place.name };
    //                         dispatch(updatePersonal(updated));
    //                         return updated;
    //                     });
    //                 }
    //             });
    //         }

    //         // 2. חיבור גוגל מפות לשדה "כתובת" (רחוב)
    //         if (addressInputRef.current) {
    //             const addressAutocomplete = new window.google.maps.places.Autocomplete(addressInputRef.current, {
    //                 types: ['address'], // מורה לגוגל להביא כתובות מדויקות
    //                 componentRestrictions: { country: 'il' }
    //             });

    //             addressAutocomplete.addListener('place_changed', () => {
    //                 const place = addressAutocomplete.getPlace();
    //                 if (place && place.name) {
    //                     setPersonal(prev => {
    //                         const updated = { ...prev, adress: place.name };
    //                         dispatch(updatePersonal(updated));
    //                         return updated;
    //                     });
    //                 }
    //             });
    //         }
    //     }
    // }, []); // מערך תלויות ריק = רץ רק פעם אחת כשהדף עולה

    // ----------------------------------------------------------------
    // פונקציות בדיקת תקינות (On-Change)
    // ----------------------------------------------------------------

    // 1. בדיקת ת.ז. (כולל אלגוריתם)
    const checkTZ = (value) => {
        let error = '';
        value = String(value).trim();
        
        if (!/^\d*$/.test(value)) {
            error = 'ת.ז חייבת להכיל רק מספרים.';
        }
        else if (value.length > 0 && value.length !== 9) {
            error = 'ת.ז חייבת להכיל 9 ספרות.';
        }
        else if (value.length === 9) {
            let sum = 0;
            for (let i = 0; i < 9; i++) {
                let inc = Number(value[i]) * ((i % 2) + 1);
                sum += inc > 9 ? inc - 9 : inc;
            }
            if (sum % 10 !== 0) {
                error = 'ת.ז לא תקינה.';
            }
        }
        
        setErrors(prevErrors => ({ ...prevErrors, tz: error }));
        setPersonal(prev => ({ ...prev, tz: value }));
    };

    // 2. בדיקת שם (פרטי/משפחה)
    const checkName = (value, field) => {
        let error = '';
        const nameRegex = /^[A-Za-zא-ת\s]+$/;
        const displayName = field === 'firstName' ? 'שם פרטי' : 'שם משפחה';

        if (!value || value.trim() === '') {
            error = `${displayName} הוא שדה חובה.`;
        } else if (!nameRegex.test(value)) {
            error = `${displayName} חייב להכיל רק אותיות ורווחים.`;
        }
        
        setErrors(prevErrors => ({ ...prevErrors, [field]: error }));
        setPersonal(prev => ({ ...prev, [field]: value }));
    };

    // 3. בדיקת תאריך לידה (שדה חובה)
    const checkDate = (value) => {
        let error = '';
        if (!value) {
            error = 'תאריך לידה הוא שדה חובה.';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, dateOfBirth: error }));
        setPersonal(prev => ({ ...prev, dateOfBirth: value }));
    };

    // 4. בדיקת עיר (שדה חובה)
    const checkCity = (value) => {
        let error = '';
        if (!value || value.trim() === '') error = 'עיר מגורים היא שדה חובה.';
        setErrors(prevErrors => ({ ...prevErrors, city: error }));
        setPersonal(prev => ({ ...prev, city: value }));
    };

    // 4. בדיקת כתובת (שדה חובה)
    const checkAddress = (value) => {
        let error = '';
        if (!value || value.trim() === '') {
            error = 'כתובת היא שדה חובה.';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, adress: error }));
        setPersonal(prev => ({ ...prev, adress: value }));
    };

    // 5. בדיקת טלפון (10 ספרות, מתחיל ב-05)
    const checkPhone = (value) => {
        let error = '';
        const phoneRegex = /^05\d{8}$/; 
        value = String(value).replace(/[^0-9]/g, '');

        if (!value || value.trim() === '') {
            error = 'מספר טלפון הוא שדה חובה.';
        } else if (value.length !== 10) {
            error = 'מספר טלפון חייב להכיל 10 ספרות (כולל 05).';
        } else if (!phoneRegex.test(value)) {
            error = 'מספר טלפון לא תקין (חייב להתחיל ב-05).';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, phoneNumber: error }));
        setPersonal(prev => ({ ...prev, phoneNumber: value }));
    };

   // 6. בדיקת טלפון נייח (9-10 ספרות, מתחיל ב-0,)
    const checkTelephone = (value) => {
        let error = '';
        value = String(value).replace(/[^0-9]/g, ''); // רק מספרים
        // מכיוון שזה רשות, נבדוק רק אם הוקלד משהו
        if (value && (value.length < 9 || value.length > 10)) {
            error = 'מספר טלפון נייח לא תקין.';
        }
        setErrors(prevErrors => ({ ...prevErrors, telephone: error }));
        setPersonal(prev => ({ ...prev, telephone: value }));
    };


    // 6. בדיקת אימייל
    const checkEmail = (value) => {
        let error = '';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

        if (value && !emailRegex.test(value)) {
            error = 'כתובת דוא"ל לא תקינה.';
        }

        setErrors(prevErrors => ({ ...prevErrors, email: error }));
        setPersonal(prev => ({ ...prev, email: value }));
    };

    // פונקציה לבחירת קובץ 
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setIdCopyFile(file);
        setErrors(prev => ({ ...prev, idCopy: '' })); 
    };

    // ----------------------------------------------------------------
    // לוגיקת שליחה (בדיקה סופית)
    // ----------------------------------------------------------------
    const sendPersonal = (e) => {
        e.preventDefault();

        const runFinalValidation = () => {
            const currentErrors = {};
            let isValid = true;

            // בדיקות סופיות (מוודאות ששדות חובה מולאו ושאין שגיאות פתוחות)
            if (!Personal.tz || errors.tz) { currentErrors.tz = errors.tz || 'ת.ז הוא שדה חובה.'; isValid = false; }
            if (!Personal.firstName || errors.firstName) { currentErrors.firstName = errors.firstName || 'שם פרטי הוא שדה חובה.'; isValid = false; }
            if (!Personal.lastName || errors.lastName) { currentErrors.lastName = errors.lastName || 'שם משפחה הוא שדה חובה.'; isValid = false; }
            if (!Personal.dateOfBirth || errors.dateOfBirth) { currentErrors.dateOfBirth = errors.dateOfBirth || 'תאריך לידה הוא שדה חובה.'; isValid = false; }
            if (!Personal.city || errors.city) { currentErrors.city = errors.city || 'עיר מגורים היא שדה חובה.'; isValid = false; }
            if (!Personal.adress || errors.adress) { currentErrors.adress = errors.adress || 'כתובת הוא שדה חובה.'; isValid = false; }
            if (!Personal.phoneNumber || errors.phoneNumber) { currentErrors.phoneNumber = errors.phoneNumber || 'מספר טלפון הוא שדה חובה.'; isValid = false; }
            if (Personal.telephone && errors.telephone) { currentErrors.telephone = errors.telephone; isValid = false; }
            if (Personal.email && errors.email) { currentErrors.email = errors.email; isValid = false; }
            if (!idCopyFile) { currentErrors.idCopy = 'חובה להעלות צילום ת.ז.'; isValid = false; }

            setErrors(currentErrors); // עדכון שגיאות לתצוגה

            if (!isValid) {
                const errorMessages = Object.values(currentErrors).filter(msg => msg).join('\n');
                swal('שגיאה', errorMessages, 'error');
                return false;
            }
            return true;
        }

        if (!runFinalValidation()) {
            return;
        }

        // מפעיל את הגלגל - האייקון של שמירת הנתונים
        setIsLoading(true);

        // לוגיקת הצלחה
        dispatch(updatePersonal(Personal));
        dispatch(updateFiles({ idCopy: idCopyFile })); // שומרים את הקובץ ברידקס 

        setTimeout(() => {
            setIsLoading(false); // מכבים את הגלגל
            if (props.onNext) props.onNext(); // מעבירים עמוד
        }, 800);
        console.log("פרטים אישיים נשלחו:", Personal);
    }

    // ----------------------------------------------------------------
    // JSX (עם העיצוב שלך ותצוגת השגיאות)
    // ----------------------------------------------------------------
    return (
        <form onSubmit={sendPersonal}>
            <h2>פרטים אישיים</h2>
            
            {/* TZ */}
            <div className="input-group required">
                <input 
                    value={Personal.tz} 
                    onChange={e => checkTZ(e.target.value)}
                    placeholder="הכנס תעודת זהות" 
                    disabled={!!currentUser} 
                    maxLength={9} 
                    className={`auth-input ${errors.tz ? 'input-error' : ''}`}
                />
                {errors.tz && <p className="error-message">{errors.tz}</p>}
            </div>

            {/* First Name */}
            <div className="input-group required">
                <input 
                    value={Personal.firstName} 
                    onChange={e => checkName(e.target.value, 'firstName')} 
                    placeholder="הכנס שם פרטי" 
                    disabled={!!currentUser}
                    className={`auth-input ${errors.firstName ? 'input-error' : ''}`}
                />
                {errors.firstName && <p className="error-message">{errors.firstName}</p>}
            </div>

            {/* Last Name */}
            <div className="input-group required">
                <input 
                    value={Personal.lastName} 
                    onChange={e => checkName(e.target.value, 'lastName')} 
                    placeholder="הכנס שם משפחה"
                    disabled={!!currentUser}
                    className={`auth-input ${errors.lastName ? 'input-error' : ''}`}
                />
                {errors.lastName && <p className="error-message">{errors.lastName}</p>}
            </div>

            {/* Date of Birth */}
            <div className="input-group required">
                <input 
                    type="date" 
                    value={Personal.dateOfBirth} 
                    onChange={e => checkDate(e.target.value)}
                    placeholder="הכנס תאריך לידה"
                    className={`auth-input ${errors.dateOfBirth ? 'input-error' : ''}`}
                />
                {errors.dateOfBirth && <p className="error-message">{errors.dateOfBirth}</p>}
            </div>

                {/* City */}
            <div className="input-group required">
                <input 
                    // id="CT" // הוספת מזהה 
                    // ref={cityInputRef} // מצביע לגוגל
                    // autoComplete="off" // נטרול השלמת דפדפן 
                    value={Personal.city} 
                    onChange={e => checkCity(e.target.value)} 
                    placeholder="הכנס עיר מגורים" 
                    className={`auth-input ${errors.city ? 'input-error' : ''}`} 
                />
                {errors.city && <p className="error-message">{errors.city}</p>}
            </div>

            {/* Address */}
            <div className="input-group required">
                <input 
                    // id="AD" // הוספת מזהה
                    // ref={addressInputRef} // מצביע לגוגל 
                    // autoComplete="off" // נטרול השלמת דפדפן
                    value={Personal.adress} 
                    onChange={e => checkAddress(e.target.value)}
                    placeholder="הכנס כתובת"
                    className={`auth-input ${errors.adress ? 'input-error' : ''}`}
                />
                {errors.adress && <p className="error-message">{errors.adress}</p>}
            </div>
 
                {/* zipCode */}
            <div className="input-group">
                    <input
                        placeholder="מיקוד"
                        value={Personal.zipCode || ''}
                        onChange={(e) => setPersonal({ ...Personal, zipCode: e.target.value })}
                        onBlur={() => dispatch(updatePersonal({ ...Personal, zipCode: Personal.zipCode }))}
                        className="auth-input"
                    />
                    
                    {/* קישור לאתר דואר ישראל לאיתור מיקוד */}
                    <a 
                        href="https://mypost.israelpost.co.il/%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D/%D7%90%D7%99%D7%AA%D7%95%D7%A8-%D7%9E%D7%99%D7%A7%D7%95%D7%93/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: '6px',
                            marginTop: '4px', 
                            fontSize: '0.85em', 
                            color: 'var(--accent-v2)', 
                            textDecoration: 'none',
                            fontWeight: '500'
                        }}
                    >
                        {/* אייקון "קישור חיצוני" (SVG) מקצועי */}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px' }}>
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                        </svg>
                        איתור מיקוד באתר דואר ישראל
                    </a>
                </div>
            {/* Phone Number */}
            <div className="input-group required">
                <input 
                    type="tel" 
                    value={Personal.phoneNumber} 
                    onChange={e => checkPhone(e.target.value)} 
                    placeholder="הכנס מספר טלפון"
                    maxLength={10} 
                    className={`auth-input ${errors.phoneNumber ? 'input-error' : ''}`}
                />
                {errors.phoneNumber && <p className="error-message">{errors.phoneNumber}</p>}
            </div>

                {/* Telephone */}
            <div className="input-group required">
                <input type="tel" value={Personal.telephone} onChange={e => checkTelephone(e.target.value)} placeholder="הכנס טלפון נייח (רשות)" maxLength={10} className={`auth-input ${errors.telephone ? 'input-error' : ''}`} />
                {errors.telephone && <p className="error-message">{errors.telephone}</p>}
            </div>

            {/* Email */}
            <div className="input-group required">
                <input 
                    type="email" 
                    value={Personal.email} 
                    onChange={e => checkEmail(e.target.value)}
                    placeholder="הכנס דואל"
                    disabled={!!currentUser?.email}
                    className={`auth-input ${errors.email ? 'input-error' : ''}`}
                />
                {errors.email && <p className="error-message">{errors.email}</p>}
            </div>

            {/* File */}
            <hr style={{margin: '20px 0', opacity: 0.3}} />
            <div className="input-group">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>צילום תעודת זהות + ספח (חובה):</label>
                
                {/* התווית (Label) המעוצבת שתשמש ככפתור שלנו */}
                <label 
                    htmlFor="id-upload" 
                    className={`file-upload-label ${errors.idCopy ? 'error' : ''}`}
                >
                    <svg className="file-upload-icon-svg" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                    {idCopyFile ? (
                        <span className="file-upload-success-text">נבחר: {idCopyFile.name}</span>
                    ) : (
                        <span>לחצי כאן לבחירת קובץ או תמונה</span>
                    )}
                </label>

                {/* האינפוט המקורי של הדפדפן - עכשיו הוא מוחבא! */}
                <input 
                    id="id-upload"
                    type="file" 
                    onChange={handleFileChange} 
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }} 
                />
                
                {errors.idCopy && <p className="error-message" style={{marginTop: '5px'}}>{errors.idCopy}</p>}
            </div>

            {/* הכפתור משנה מצב ואייקון כשהוא נטען, וגם ננעל (disabled) כדי שלא ילחצו פעמיים */}
            <button type="submit" disabled={isLoading} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {isLoading && (
                    <svg className="spinner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                    </svg>
                )}
                {isLoading ? 'שומר...' : 'שמירה והמשך'}
            </button>
        </form>
    )
}
