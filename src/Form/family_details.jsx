import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateFamily, updateFiles } from "../Redux/requestSlice"; 
import swal from 'sweetalert'

export const Family_details = (props) => {
    
    const currentFamily = useSelector(state => state.request.current.familyDetails);
    const currentFiles = useSelector(state => state.request.current.files);
    const dispatch = useDispatch();
    
    // הוספת משתנה State לניהול שגיאות
    const [Family, setFamily] = useState({
        fatherTz: "",
        fatherFirstName: "",
        fatherLastName: "",
        motherTz: "",
        motherFirstName: "",
        motherLastName: "",
        childrenUnder18: "",
        childrenOver21WithKids: "",
        siblings: []
    });
    const [parentsIdCopyFile, setParentsIdCopyFile] = useState(null);
    const [errors, setErrors] = useState({}); // נוסף
    const [isLoading, setIsLoading] = useState(false)

    // טעינת נתונים קיימים אם יש
    useEffect(() => {
        if (currentFamily && currentFamily.father) { 
            setFamily({
                fatherTz: currentFamily.father.tz || "",
                fatherFirstName: currentFamily.father.firstName || "",
                fatherLastName: currentFamily.father.lastName || "",
                motherTz: currentFamily.mother.tz || "",
                motherFirstName: currentFamily.mother.firstName || "",
                motherLastName: currentFamily.mother.lastName || "",
                childrenUnder18: currentFamily.childrenUnder18 || "",
                childrenOver21WithKids: currentFamily.childrenOver21WithKids || "",
                siblings: currentFamily.siblings || []
            });
        }
        // טוען קובץ קיים אם יש
        if(currentFiles && currentFiles.parentsIdCopy) {
            setParentsIdCopyFile(currentFiles.parentsIdCopy);
        }
    }, [currentFamily, currentFiles])

    // ----------------------------------------------------------------
    //  פונקציות בדיקת תקינות  
    // ----------------------------------------------------------------

    // בדיקת ת.ז
    const checkTZ = (value, fieldName) => {
        let error = '';
        value = String(value).trim();
        if (!/^\d*$/.test(value)) error = 'ת.ז חייבת להכיל רק מספרים.';
        else if (value.length > 0 && value.length !== 9) error = 'ת.ז חייבת להכיל 9 ספרות.';
        else if (value.length === 9) {
            let sum = 0;
            for (let i = 0; i < 9; i++) {
                let inc = Number(value[i]) * ((i % 2) + 1);
                sum += inc > 9 ? inc - 9 : inc;
            }
            if (sum % 10 !== 0) error = 'ת.ז לא תקינה.';
        }
        setErrors(prevErrors => ({ ...prevErrors, [fieldName]: error }));
        setFamily(prevFamily => ({ ...prevFamily, [fieldName]: value }));
    };

    // בדיקת שם
    const checkName = (value, fieldName) => {
        let error = '';
        const nameRegex = /^[A-Za-zא-ת\s]+$/; // אותיות ורווחים
        const displayName = fieldName === 'FatherName' ? 'האב' : 'האם';

        if (!value || value.trim() === '') {
            error = `שם ${displayName} הוא שדה חובה.`;
        } else if (!nameRegex.test(value)) {
            error = `שם ${displayName} חייב להכיל רק אותיות (כולל רווחים).`;
        }
        
        setErrors(prevErrors => ({ ...prevErrors, [fieldName]: error }));
        setFamily(prevFamily => ({ ...prevFamily, [fieldName]: value }));
    };

    // בדיקת מספר ילדים (חובה, מספרים שלמים וחיוביים בלבד)
   const checkNumber = (value, fieldName) => {
        let error = '';
        const numberRegex = /^\d+$/; 

        if (!value || value.trim() === '') {
            error = 'שדה זה הוא חובה (ניתן להזין 0).';
        } else if (!numberRegex.test(value)) {
            error = 'יש להזין מספרים בלבד.';
        } else if (parseInt(value) < 0) {
            error = 'מספר האחים לא יכול להיות שלילי.';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, [fieldName]: error }));
        // עדכון State הנתונים לפי השם שנשלח אלינו
        setFamily(prevFamily => ({ ...prevFamily, [fieldName]: value }));
    };

    // פונקציה לבחירת הקובץ
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setParentsIdCopyFile(file);
        setErrors(prev => ({ ...prev, parentsIdCopy: '' })); 
    };

    // פונקציה להוספת אחים 
    const handleAddSibling = () => {
        setFamily(prev => ({
            ...prev,
            siblings: [...prev.siblings, { tz: "", firstName: "", lastName: "", dateOfBirth: "" }]
        }));
    };

    const handleRemoveSibling = (indexToRemove) => {
        setFamily(prev => ({
            ...prev,
            siblings: prev.siblings.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleSiblingChange = (index, field, value) => {
        setFamily(prev => {
            const updatedSiblings = [...prev.siblings];
            updatedSiblings[index] = { ...updatedSiblings[index], [field]: value };
            return { ...prev, siblings: updatedSiblings };
        });
    };

    // ----------------------------------------------------------------
    //  פונקציית שליחה 
    // ----------------------------------------------------------------
    const sendFamily = (e) => {
        e.preventDefault();

        // בדיקה סופית ועדכון כל השגיאות לפני השליחה
        const finalCheck = () => {
            const { fatherTz, fatherFirstName, fatherLastName, motherTz, motherFirstName, motherLastName, childrenUnder18, childrenOver21WithKids } = Family;
            let isValid = true;
            let currentErrors = {};

            // הפעלת הבדיקות הסופיות
            
            // --- בדיקות אב ---
            if (!fatherTz || fatherTz.trim() === '') {
                isValid = false;
                currentErrors.fatherTz = 'ת.ז אב היא שדה חובה.';
            } else if (!/^\d{9}$/.test(fatherTz)) {
                isValid = false;
                currentErrors.fatherTz = 'ת.ז אב חייבת להכיל 9 ספרות.';
            }

            if (!fatherFirstName || fatherFirstName.trim() === '') {
                isValid = false;
                currentErrors.fatherFirstName = 'שם פרטי אב הוא שדה חובה.';
            } else if (!/^[A-Za-zא-ת\s]+$/.test(fatherFirstName)) {
                isValid = false;
                currentErrors.fatherFirstName = 'שם פרטי אב חייב להכיל רק אותיות.';
            }

            if (!fatherLastName || fatherLastName.trim() === '') {
                isValid = false;
                currentErrors.fatherLastName = 'שם משפחה אב הוא שדה חובה.';
            } else if (!/^[A-Za-zא-ת\s]+$/.test(fatherLastName)) {
                isValid = false;
                currentErrors.fatherLastName = 'שם משפחה אב חייב להכיל רק אותיות.';
            }

            // --- בדיקות אם ---
            if (!motherTz || motherTz.trim() === '') {
                isValid = false;
                currentErrors.motherTz = 'ת.ז אם היא שדה חובה.';
            } else if (!/^\d{9}$/.test(motherTz)) {
                isValid = false;
                currentErrors.motherTz = 'ת.ז אם חייבת להכיל 9 ספרות.';
            }

            if (!motherFirstName || motherFirstName.trim() === '') {
                isValid = false;
                currentErrors.motherFirstName = 'שם פרטי אם הוא שדה חובה.';
            } else if (!/^[A-Za-zא-ת\s]+$/.test(motherFirstName)) {
                isValid = false;
                currentErrors.motherFirstName = 'שם פרטי אם חייב להכיל רק אותיות.';
            }

            if (!motherLastName || motherLastName.trim() === '') {
                isValid = false;
                currentErrors.motherLastName = 'שם משפחה אם הוא שדה חובה.';
            } else if (!/^[A-Za-zא-ת\s]+$/.test(motherLastName)) {
                isValid = false;
                currentErrors.motherLastName = 'שם משפחה אם חייב להכיל רק אותיות.';
            }

           // --- בדיקות אחים ---
            if (!childrenUnder18 || childrenUnder18.trim() === '') {
                isValid = false;
                currentErrors.childrenUnder18 = 'מספר אחים מתחת לגיל 18 הוא שדה חובה.';
            } else if (!/^\d+$/.test(childrenUnder18)) {
                isValid = false;
                currentErrors.childrenUnder18 = 'יש להזין מספרים בלבד.';
            }

            if (!childrenOver21WithKids || childrenOver21WithKids.trim() === '') {
                isValid = false;
                currentErrors.childrenOver21WithKids = 'מספר אחים מעל 21 עם ילד הוא שדה חובה.';
            } else if (!/^\d+$/.test(childrenOver21WithKids)) {
                isValid = false;
                currentErrors.childrenOver21WithKids = 'יש להזין מספרים בלבד.';
            }
            
            //  בדיקות תקינות בשביל האחים הדינמיים
            Family.siblings.forEach((sibling, index) => {
                if (!sibling.tz || !/^\d{9}$/.test(sibling.tz)) {
                    isValid = false;
                    currentErrors[`sibling_${index}_tz`] = `ת.ז של אח ${index + 1} אינה תקינה (9 ספרות).`;
                }
                if (!sibling.firstName || sibling.firstName.trim() === '') {
                    isValid = false;
                    currentErrors[`sibling_${index}_firstName`] = `שם פרטי של אח ${index + 1} חובה.`;
                }
                if (!sibling.lastName || sibling.lastName.trim() === '') {
                    isValid = false;
                    currentErrors[`sibling_${index}_lastName`] = `שם משפחה של אח ${index + 1} חובה.`;
                }
                if (!sibling.dateOfBirth) {
                    isValid = false;
                    currentErrors[`sibling_${index}_dateOfBirth`] = `תאריך לידה של אח ${index + 1} חובה.`;
                }
            });

            // בדיקת חובה לקובץ ת.ז הורים
            if (!parentsIdCopyFile) { 
                isValid = false; 
                currentErrors.parentsIdCopy = 'חובה להעלות צילום ת.ז של ההורים.'; }

            setErrors(currentErrors);
            
            if (!isValid) {
                // אם יש שגיאות, הצג אותן ב-swal בנוסף לתצוגה שמתחת לשדות
                const errorMessages = Object.values(currentErrors).filter(msg => msg).join('\n');
                swal('שגיאה', errorMessages, 'error');
                return false;
            }
            return true;
        }

        if (!finalCheck()) {
            return; // עצירת השליחה אם הבדיקה נכשלה
        }

        // צריך להפוך את המבנה השטוח למבנה של ההורים כדי לשמור ברידקס (כמו במסד הנתונים)
        const formattedFamily = {
            father: { tz: Family.fatherTz, firstName: Family.fatherFirstName, lastName: Family.fatherLastName },
            mother: { tz: Family.motherTz, firstName: Family.motherFirstName, lastName: Family.motherLastName },
            childrenUnder18: Family.childrenUnder18,
            childrenOver21WithKids: Family.childrenOver21WithKids,
            siblings: Family.siblings
        };

        // מפעיל את הגלגל - האייקון של שמירת הנתונים
        setIsLoading(true);

        // אם הבדיקה עברה בהצלחה:
        dispatch(updateFamily(formattedFamily));
        dispatch(updateFiles({ parentsIdCopy: parentsIdCopyFile })); // שומרים את הקובץ ברידקס
        setTimeout(() => {
            setIsLoading(false); // מכבים את הגלגל
            if (props.onNext) props.onNext(); // מעבירים עמוד
        }, 800);
        console.log("פרטי משפחה נשלחו:", Family);
    }

    return (
        <form onSubmit={sendFamily}>
            <h2>פרטי משפחה</h2>
            
            {/* פרטי אב */}
            <div className="input-group required">
                <input value={Family.fatherTz} onChange={e => checkTZ(e.target.value, 'fatherTz')} placeholder="ת.ז אב" maxLength={9} className={`auth-input ${errors.fatherTz ? 'input-error' : ''}`} />
                {errors.fatherTz && <p className="error-message">{errors.fatherTz}</p>}
            </div>
            <div className="input-group required">
                <input value={Family.fatherFirstName} onChange={e => checkName(e.target.value, 'fatherFirstName', 'שם פרטי אב')} placeholder="שם פרטי אב" className={`auth-input ${errors.fatherFirstName ? 'input-error' : ''}`} />
                {errors.fatherFirstName && <p className="error-message">{errors.fatherFirstName}</p>}
            </div>
            <div className="input-group required">
                <input value={Family.fatherLastName} onChange={e => checkName(e.target.value, 'fatherLastName', 'שם משפחה אב')} placeholder="שם משפחה אב" className={`auth-input ${errors.fatherLastName ? 'input-error' : ''}`} />
                {errors.fatherLastName && <p className="error-message">{errors.fatherLastName}</p>}
            </div>
            
            {/* פרטי אם */}
            <div className="input-group required">
                <input value={Family.motherTz} onChange={e => checkTZ(e.target.value, 'motherTz')} placeholder="ת.ז אם" maxLength={9} className={`auth-input ${errors.motherTz ? 'input-error' : ''}`} />
                {errors.motherTz && <p className="error-message">{errors.motherTz}</p>}
            </div>
            <div className="input-group required">
                <input value={Family.motherFirstName} onChange={e => checkName(e.target.value, 'motherFirstName', 'שם פרטי אם')} placeholder="שם פרטי אם" className={`auth-input ${errors.motherFirstName ? 'input-error' : ''}`} />
                {errors.motherFirstName && <p className="error-message">{errors.motherFirstName}</p>}
            </div>
            <div className="input-group required">
                <input value={Family.motherLastName} onChange={e => checkName(e.target.value, 'motherLastName', 'שם משפחה אם')} placeholder="שם משפחה אם" className={`auth-input ${errors.motherLastName ? 'input-error' : ''}`} />
                {errors.motherLastName && <p className="error-message">{errors.motherLastName}</p>}
            </div>

            {/* פרטי אחים */}
            <div className="input-group required">
                <input type="number" value={Family.childrenUnder18} onChange={e => checkNumber(e.target.value, 'childrenUnder18')} placeholder="מספר אחים מתחת לגיל 18" className={`auth-input ${errors.childrenUnder18 ? 'input-error' : ''}`} />
                {errors.childrenUnder18 && <p className="error-message">{errors.childrenUnder18}</p>}
            </div>
            <div className="input-group required">
                <input type="number" value={Family.childrenOver21WithKids} onChange={e => checkNumber(e.target.value, 'childrenOver21WithKids')} placeholder="מספר אחים מעל גיל 21 עם ילד" className={`auth-input ${errors.childrenOver21WithKids ? 'input-error' : ''}`} />
                {errors.childrenOver21WithKids && <p className="error-message">{errors.childrenOver21WithKids}</p>}
            </div>
            
            {/* האחים הדינמי */}
            <div className="siblings-section-wrapper">
                <div className="siblings-header">
                    <h3>פרטי אחים </h3>
                    <button 
                        type="button" 
                        onClick={handleAddSibling}
                        className="btn-add-sibling"
                    >
                         הוסף אח/ות
                    </button>
                </div>

                {Family.siblings.map((sibling, index) => (
                    <div key={index} className="sibling-card">
                        
                        {/* כפתור שמוחק את הפח (SVG) */}
                        <button 
                            type="button" 
                            onClick={() => handleRemoveSibling(index)}
                            className="btn-remove-sibling"
                            title="מחק אח"
                        >
                            <svg className="trash-icon" viewBox="0 0 24 24">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                        </button>
                        
                        <h4 className="sibling-card-title">אח/ות מספר {index + 1}</h4>
                        
                        <div className="sibling-inputs-grid">
                            <div className="input-group" style={{ marginBottom: 0 }}>
                                <input 
                                    placeholder="תעודת זהות" 
                                    value={sibling.tz} 
                                    maxLength={9}
                                    onChange={(e) => handleSiblingChange(index, 'tz', e.target.value.replace(/\D/g, ''))} 
                                    className={`auth-input ${errors[`sibling_${index}_tz`] ? 'input-error' : ''}`} 
                                    style={{ margin: 0 }}
                                />
                                {errors[`sibling_${index}_tz`] && <p className="error-message" style={{textAlign:'right'}}>{errors[`sibling_${index}_tz`]}</p>}
                            </div>
                            <div className="input-group" style={{ marginBottom: 0 }}>
                                <input 
                                    placeholder="שם פרטי" 
                                    value={sibling.firstName} 
                                    onChange={(e) => handleSiblingChange(index, 'firstName', e.target.value)} 
                                    className={`auth-input ${errors[`sibling_${index}_firstName`] ? 'input-error' : ''}`} 
                                    style={{ margin: 0 }}
                                />
                                {errors[`sibling_${index}_firstName`] && <p className="error-message" style={{textAlign:'right'}}>{errors[`sibling_${index}_firstName`]}</p>}
                            </div>
                            <div className="input-group" style={{ marginBottom: 0 }}>
                                <input 
                                    placeholder="שם משפחה" 
                                    value={sibling.lastName} 
                                    onChange={(e) => handleSiblingChange(index, 'lastName', e.target.value)} 
                                    className={`auth-input ${errors[`sibling_${index}_lastName`] ? 'input-error' : ''}`} 
                                    style={{ margin: 0 }}
                                />
                                {errors[`sibling_${index}_lastName`] && <p className="error-message" style={{textAlign:'right'}}>{errors[`sibling_${index}_lastName`]}</p>}
                            </div>
                            <div className="input-group" style={{ marginBottom: 0 }}>
                                <input 
                                    type="date" 
                                    placeholder="תאריך לידה" 
                                    value={sibling.dateOfBirth} 
                                    onChange={(e) => handleSiblingChange(index, 'dateOfBirth', e.target.value)} 
                                    className={`auth-input ${errors[`sibling_${index}_dateOfBirth`] ? 'input-error' : ''}`} 
                                    style={{ margin: 0 }}
                                />
                                {errors[`sibling_${index}_dateOfBirth`] && <p className="error-message" style={{textAlign:'right'}}>{errors[`sibling_${index}_dateOfBirth`]}</p>}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* קובץ */}
            <hr style={{margin: '20px 0', opacity: 0.3}} />
            <div className="input-group">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>צילום תעודת זהות + ספח של ההורים (חובה):</label>
                
                <label 
                    htmlFor="parents-id-upload" 
                    className={`file-upload-label ${errors.parentsIdCopy ? 'error' : ''}`}
                >
                    <svg className="file-upload-icon-svg" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                    {parentsIdCopyFile ? (
                        <span className="file-upload-success-text">נבחר: {parentsIdCopyFile.name}</span>
                    ) : (
                        <span>לחצי כאן לבחירת קובץ או תמונה</span>
                    )}
                </label>

                <input 
                    id="parents-id-upload"
                    type="file" 
                    onChange={handleFileChange} 
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }} 
                />
                
                {errors.parentsIdCopy && <p className="error-message" style={{marginTop: '5px'}}>{errors.parentsIdCopy}</p>}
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