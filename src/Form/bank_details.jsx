import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateBank, updateFiles } from "../Redux/requestSlice";
import swal from 'sweetalert'

export const Bank_details=(props)=>{
    const currentBank = useSelector(state => state.request.current.bankDetails);
    const currentFiles = useSelector(state => state.request.current.files); // שליפת הקבצים הקיימים
    const dispatch = useDispatch();

    const [Bank, setBankDetails] = useState({
        ownerTz: "",
        bank: "",
        branchNum: "",
        accountNum: ""
    });
    const [bankApprovalFile, setBankApprovalFile] = useState(null); // State לקובץ אישור הבנק
    const [errors, setErrors] = useState({}); // נוסף: State לשגיאות
    const [isLoading, setIsLoading] = useState(false);

    // 1. טעינת נתונים קיימים
    useEffect(() => {
        if (currentBank) {
            setBankDetails(currentBank);
        }
        // טוען קובץ קיים אם יש
        if(currentFiles && currentFiles.bankApproval) {
            setBankApprovalFile(currentFiles.bankApproval);
        }
    }, [currentBank, currentFiles]);

    const banksList=[{name: "discont", number: 123}, {name: "הפועלים", number:567}, {name: "לאומי", number: 89}]
    
    // ----------------------------------------------------------------
    // פונקציות בדיקת תקינות (On-Change)
    // ----------------------------------------------------------------
    
    // 1. בדיקת ת.ז של בעל החשבון (9 ספרות, רק מספרים)
    const checkOwnerTZ = (value) => {
        let error = '';
        value = String(value).trim();
        if (!/^\d*$/.test(value)) error = 'ת.ז חייבת להכיל רק מספרים.';
        else if (value.length > 0 && value.length !== 9) error = 'ת.ז חייבת להכיל 9 ספרות.';
        
        setErrors(prevErrors => ({ ...prevErrors, ownerTz: error }));
        setBankDetails(prev => ({ ...prev, ownerTz: value }));
    };

    // 2. בדיקת בחירת בנק (שדה חובה)
    const checkBankSelect = (value) => {
        let error = '';
        if (!value || value.trim() === '') {
            error = 'חובה לבחור בנק.';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, bank: error }));
        setBankDetails(prev => ({ ...prev, bank: value }));
    };
    
    // 3. בדיקת מספר סניף (מספרים בטווח 3-5 ספרות)
    const checkBranch = (value) => {
        let error = '';
        const numberRegex = /^\d+$/; 

        if (!value || value.trim() === '') {
            error = 'מספר סניף הוא שדה חובה.';
        } else if (!numberRegex.test(value)) {
            error = 'מספר סניף חייב להיות מספרים בלבד.';
        } else if (value.length < 3 || value.length > 5) {
            error = 'מספר סניף אינו תקין (3-5 ספרות).';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, branchNum: error }));
        setBankDetails(prev => ({ ...prev, branchNum: value }));
    };

    // 4. בדיקת מספר חשבון (מספרים בטווח 5-10 ספרות)
    const checkAccount = (value) => {
        let error = '';
        const numberRegex = /^\d+$/; 

        if (!value || value.trim() === '') {
            error = 'מספר חשבון הוא שדה חובה.';
        } else if (!numberRegex.test(value)) {
            error = 'מספר חשבון חייב להיות מספרים בלבד.';
        } else if (value.length < 5 || value.length > 15) {
            error = 'מספר חשבון אינו תקין (5-10 ספרות).';
        }
        
        setErrors(prevErrors => ({ ...prevErrors, accountNum: error }));
        setBankDetails(prev => ({ ...prev, accountNum: value }));
    };
    // פונקציה לבחירת קובץ
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setBankApprovalFile(file);
        setErrors(prev => ({ ...prev, bankApproval: '' })); 
    };


    // ----------------------------------------------------------------
    // לוגיקת שליחה (בדיקה סופית)
    // ----------------------------------------------------------------
    const sendBank=(e)=>{
        e.preventDefault();

        const runFinalValidation = () => {
            const { ownerTz, bank, branchNum, accountNum } = Bank;
            let isValid = true;
            let currentErrors = {};

            if (!ownerTz || !/^\d{9}$/.test(ownerTz)) {
                currentErrors.ownerTz = 'יש להזין ת.ז בעל חשבון תקינה (9 ספרות).';
                isValid = false;
            }
            if (!bank || bank === '') {
                currentErrors.bank = 'בחירת בנק היא חובה.';
                isValid = false;
            }
            if (!branchNum || branchNum.trim() === '') {
                currentErrors.branchNum = 'מספר סניף הוא חובה.';
                isValid = false;
            }
            if (!accountNum || accountNum.trim() === '') {
                currentErrors.accountNum = 'מספר חשבון הוא חובה.';
                isValid = false;
            }
            if (!bankApprovalFile) { 
                currentErrors.bankApproval = 'חובה להעלות אישור ניהול חשבון.'; 
                isValid = false; 
            }

            setErrors(currentErrors);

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
        dispatch(updateBank(Bank));
        dispatch(updateFiles({ bankApproval: bankApprovalFile })); // שומרים את הקובץ ברידקס
        setTimeout(() => {
            setIsLoading(false); // מכבים את הגלגל
            if (props.onNext) props.onNext(); // מעבירים עמוד
        }, 800);
        console.log(Bank);
    }

    // ----------------------------------------------------------------
    // JSX (עם העיצוב שלך ותצוגת השגיאות)
    // ----------------------------------------------------------------
    return(
        <form onSubmit={sendBank}>
            <h2>פרטי בנק</h2>

            {/* Owner TZ */}
            <div className="input-group required">
                <input 
                    value={Bank.ownerTz} 
                    onChange={(e) => checkOwnerTZ(e.target.value)} 
                    placeholder="מ.ז של בעל החשבון" 
                    maxLength={9}
                    className={`auth-input ${errors.ownerTz ? 'input-error' : ''}`}
                />
                {errors.ownerTz && <p className="error-message">{errors.ownerTz}</p>}
            </div>

            {/* Bank Select */}
            <div className="input-group required">
                <select 
                    value={Bank.bank} 
                    onChange={(e) => checkBankSelect(e.target.value)} 
                    className={`auth-input ${errors.bank ? 'input-error' : ''}`}
                >
                    <option value="" disabled>בחר בנק...</option>
                    <option value="11 - דיסקונט">11 - דיסקונט</option>
                    <option value="12 - הפועלים">12 - הפועלים</option>
                    <option value="10 - לאומי">10 - לאומי</option>
                    <option value="20 - מזרחי טפחות">20 - מזרחי טפחות</option>
                    <option value="17 - מרכנתיל">17 - מרכנתיל</option>
                    <option value="04 - יהב">04 - יהב</option>
                </select>
                {errors.bank && <p className="error-message">{errors.bank}</p>}
            </div>

            {/* Branch Number */}
            <div className="input-group required">
                <input 
                    value={Bank.branchNum} 
                    onChange={(e) => checkBranch(e.target.value)} 
                    placeholder="מספר סניף" 
                    className={`auth-input ${errors.branchNum ? 'input-error' : ''}`}
                />
                {errors.branchNum && <p className="error-message">{errors.branchNum}</p>}
            </div>

            {/* Account Number */}
            <div className="input-group required">
                <input 
                    value={Bank.accountNum} 
                    onChange={(e) => checkAccount(e.target.value)} 
                    placeholder="מספר חשבון" 
                    className={`auth-input ${errors.accountNum ? 'input-error' : ''}`}
                />
                {errors.accountNum && <p className="error-message">{errors.accountNum}</p>}
            </div>

            {/* File */}
            <hr style={{margin: '20px 0', opacity: 0.3}} />
            <div className="input-group">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>אישור ניהול חשבון (חובה):</label>
                
                <label 
                    htmlFor="bank-approval-upload" 
                    className={`file-upload-label ${errors.bankApproval ? 'error' : ''}`}
                >
                    <svg className="file-upload-icon-svg" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                    {bankApprovalFile ? (
                        <span className="file-upload-success-text">נבחר: {bankApprovalFile.name}</span>
                    ) : (
                        <span>לחצי כאן להעלאת אישור ניהול חשבון</span>
                    )}
                </label>

                <input 
                    id="bank-approval-upload"
                    type="file" 
                    onChange={handleFileChange} 
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }} 
                />
                
                {errors.bankApproval && <p className="error-message" style={{marginTop: '5px'}}>{errors.bankApproval}</p>}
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