import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateSchool, updateFiles } from "../Redux/requestSlice";
import swal from 'sweetalert'

export const School_details=(props)=>{
    const currentSchool = useSelector(state => state.request.current.schoolDetails);
    const currentFiles = useSelector(state => state.request.current.files); // שליפת הקבצים הקיימים 
    const dispatch = useDispatch();

    const [School, setSchool] = useState({
        megama: "",
        institutionName: "",
        salaryOfYear: "",
        yearsOfStudy: ""
    });
    const [studyApprovalFile, setStudyApprovalFile] = useState(null); // State לקובץ אישור הלימודים 
    const [errors, setErrors] = useState({}); // נוסף: State לשגיאות
    const [isLoading, setIsLoading] = useState(false);

    // 1. טעינת נתונים קיימים
    useEffect(() => {
        if (currentSchool) {
            setSchool({
                megama: currentSchool.megama || "",
                institutionName: currentSchool.institutionName || "",
                salaryOfYear: currentSchool.salaryOfYear || "",
                yearsOfStudy: currentSchool.yearsOfStudy || ""
            });
        }
        // טוען קובץ קיים אם יש
        if(currentFiles && currentFiles.studyApproval) {
            setStudyApprovalFile(currentFiles.studyApproval);
        }
    }, [currentSchool, currentFiles]);

    // ----------------------------------------------------------------
    // פונקציות בדיקת תקינות (On-Change)
    // ----------------------------------------------------------------
    
    // 1. בדיקת מגמה (צריך לבחור מגמה מתוך הרשימה)
    const checkMegama = (value) => {
        let error = '';
        if (!value || value.trim() === '') {
            error = 'יש לבחור מגמה מתוך הרשימה.';
        }
        setErrors(prevErrors => ({ ...prevErrors, megama: error }));
        setSchool(prev => ({ ...prev, megama: value }));
    };

    // 2. בדיקת מוסד (אותיות ורווחים בלבד)
    const checkInstitution = (value) => {
        let error = '';
        const nameRegex = /^[A-Za-zא-ת\s]+$/;

        if (!value || value.trim() === '') {
            error = 'שם מוסד הוא שדה חובה.';
        } else if (!nameRegex.test(value)) {
            error = 'שם מוסד חייב להכיל רק אותיות ורווחים.';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, institutionName: error }));
        setSchool(prev => ({ ...prev, institutionName: value }));
    };

    // 3. בדיקת שכר לימוד (מספר חיובי)
    const checkSalary = (value) => {
        let error = '';
        const numberRegex = /^\d+$/; 

        if (!value || value.trim() === '') {
            error = 'שכר לימוד שנתי הוא שדה חובה.';
        } else if (!numberRegex.test(value)) {
            error = 'שכר לימוד חייב להיות מספר שלם.';
        } else if (parseInt(value) <= 0) {
            error = 'שכר הלימוד חייב להיות סכום חיובי.';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, salaryOfYear: error }));
        setSchool(prev => ({ ...prev, salaryOfYear: value }));
    };

    // 4. בדיקת שנות לימוד (מספר בטווח 1-10)
    const checkYears = (value) => {
        let error = '';
        const numberRegex = /^\d+$/; 

        if (!value || value.trim() === '') {
            error = 'מספר שנות לימוד הוא שדה חובה.';
        } else if (!numberRegex.test(value)) {
            error = 'שנות הלימוד חייבות להיות מספר.';
        } else if (parseInt(value) <= 0 || parseInt(value) > 10) {
            error = 'מספר שנות לימוד לא תקין (1-10 שנים).';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, yearsOfStudy: error }));
        setSchool(prev => ({ ...prev, yearsOfStudy: value }));
    };

    // פונקציה לבחירת קובץ
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setStudyApprovalFile(file);
        setErrors(prev => ({ ...prev, studyApproval: '' })); 
    };

    // ----------------------------------------------------------------
    // לוגיקת שליחה (בדיקה סופית)
    // ----------------------------------------------------------------
     const sendSchool=(e)=>{
        e.preventDefault();
        
        const runFinalValidation = () => {
            const currentErrors = {};
            let isValid = true;

            // בדיקות סופיות
            if (!School.megama || School.megama === '' || errors.megama) {
                currentErrors.megama = errors.megama || 'מגמה היא שדה חובה.';
                isValid = false;
            }
            if (!School.institutionName || School.institutionName.trim() === '' || errors.institutionName) {
                currentErrors.institutionName = errors.institutionName || 'שם מוסד הוא שדה חובה.';
                isValid = false;
            }
            if (!School.salaryOfYear || errors.salaryOfYear) {
                currentErrors.salaryOfYear = errors.salaryOfYear || 'שכר לימוד הוא שדה חובה.';
                isValid = false;
            }
            if (!School.yearsOfStudy || errors.yearsOfStudy) {
                currentErrors.yearsOfStudy = errors.yearsOfStudy || 'שנות לימוד הוא שדה חובה.';
                isValid = false;
            }
            if (!studyApprovalFile) { 
                currentErrors.studyApproval = 'חובה להעלות אישור לימודים.'; 
                isValid = false; 
            }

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
        dispatch(updateSchool(School));
        dispatch(updateFiles({ studyApproval: studyApprovalFile })); // שומרים את הקובץ ברידקס

        setTimeout(() => {
            setIsLoading(false); // מכבים את הגלגל
            if (props.onNext) props.onNext(); // מעבירים עמוד
        }, 800);
        console.log(School);
    }

    // ----------------------------------------------------------------
    // JSX (עם העיצוב שלך ותצוגת השגיאות)
    // ----------------------------------------------------------------
    return (
        <form onSubmit={sendSchool}>
            <h2>פרטי לימודים</h2>

            {/* Megama */}
            <div className="input-group required">
                <select 
                    value={School.megama} 
                    onChange={(e)=>checkMegama(e.target.value)} 
                    className={`auth-input ${errors.megama ? 'input-error' : ''}`}
                >
                    <option value="" disabled>בחר מגמה מתוך הרשימה...</option>
                    <option value="הנדסת תוכנה">הנדסת תוכנה</option>
                    <option value="מדעי המחשב">מדעי המחשב</option>
                    <option value="ראיית חשבון">ראיית חשבון</option>
                    <option value="חינוך והוראה">חינוך והוראה</option>
                    <option value="סיעוד">סיעוד</option>
                    <option value="אחר">אחר</option>
                </select>
                {errors.megama && <p className="error-message">{errors.megama}</p>}
            </div>

            {/* Institution Name */}
            <div className="input-group required">
                <input 
                    value={School.institutionName} 
                    onChange={(e)=>checkInstitution(e.target.value)} 
                    placeholder="הכנס שם מוסד לימודים"
                    className={`auth-input ${errors.institutionName ? 'input-error' : ''}`}
                />
                {errors.institutionName && <p className="error-message">{errors.institutionName}</p>}
            </div>

            {/* Salary of Year */}
            <div className="input-group required">
                <input 
                    type="number" 
                    value={School.salaryOfYear} 
                    onChange={(e)=>checkSalary(e.target.value)} 
                    placeholder="הכנס שכר לימוד שנתי"
                    className={`auth-input ${errors.salaryOfYear ? 'input-error' : ''}`}
                />
                {errors.salaryOfYear && <p className="error-message">{errors.salaryOfYear}</p>}
            </div>

            {/* Years of Study */}
            <div className="input-group required">
                <input 
                    type="number"
                    value={School.yearsOfStudy}  
                    onChange={(e)=>checkYears(e.target.value)} 
                    placeholder="הכנס שנות לימוד"
                    className={`auth-input ${errors.yearsOfStudy ? 'input-error' : ''}`}
                />
                {errors.yearsOfStudy && <p className="error-message">{errors.yearsOfStudy}</p>}
            </div>

            {/* File */}
            <hr style={{margin: '20px 0', opacity: 0.3}} />
            <div className="input-group">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>אישור לימודים (חובה):</label>
                
                <label 
                    htmlFor="study-approval-upload" 
                    className={`file-upload-label ${errors.studyApproval ? 'error' : ''}`}
                >
                    <svg className="file-upload-icon-svg" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                    {studyApprovalFile ? (
                        <span className="file-upload-success-text">נבחר: {studyApprovalFile.name}</span>
                    ) : (
                        <span>לחצי כאן להעלאת אישור לימודים</span>
                    )}
                </label>

                <input 
                    id="study-approval-upload"
                    type="file" 
                    onChange={handleFileChange} 
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }} 
                />
                
                {errors.studyApproval && <p className="error-message" style={{marginTop: '5px'}}>{errors.studyApproval}</p>}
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