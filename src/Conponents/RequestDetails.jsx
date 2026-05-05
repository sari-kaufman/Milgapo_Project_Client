import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import swal from 'sweetalert'
import { allow, reject } from '../Redux/requestSlice' 
import { updateStatusInServer, fetchRequestById } from '../services/requestService'

export const RequestDetails = () => {
    const { id } = useParams() // קבלת קוד הבקשה -id
    const dispatch = useDispatch()
    const navigate = useNavigate()

    // סטייט לתצוגה המקדימה
    const [previewData, setPreviewData] = useState(null)

    //  סטייטים לשמירת הנתונים שיגיעו מהשרת 
    const [request, setRequest] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    // שליפת המשתמש הנוכחי ובדיקה אם הוא מנהל
    const currentUser = useSelector(state => state.user.current)
    const isManager = currentUser?.tz === '111111111' 

    // מושך את הבקשה המלאה מהשרת 
    useEffect(() => {
        const loadFullData = async () => {
            try {
                const data = await fetchRequestById(id);
                setRequest(data); // מעדכן את הסטייט עם הבקשה המלאה מהשרת
            } catch (error) {
                console.error("שגיאה בטעינת הבקשה מהשרת:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadFullData();
    }, [id]);

    //  טוען בזמן שהמערכת מחכה לשרת 
    if (isLoading) {
        return <div style={{ textAlign: 'center', padding: '50px', fontSize: '1.2em', color: 'var(--text-primary-dark)' }}>טוען נתונים מהשרת, אנא המתן... ⏳</div>
    }

    if (!request) {
        // אם לא נמצאה בקשה
        return <div>לא נמצאה בקשה עם קוד {id}</div>
    }


    const getStatusLabel = (status) => {
        switch (status) {
            case 'waiting': return 'ממתין לאישור';
            case 'allow': return 'אושרה';
            case 'reject': return 'נדחתה';
            default: return 'לא ידוע';
        }
    }

    // פונקצייה לקישור לקובץ בשרת
    const getFileUrl = (filePath) => {
        if (!filePath) return null;
        const normalizedPath = filePath.replace(/\\/g, '/');
        const basePath = 'http://localhost:5000';
        return `http://localhost:5000/${normalizedPath}`;
    }

    // פונקציה לפתיחת התצוגה המקדימה של המסמך
    const openPreview = (title, path) => {
        if (!path) return;
        const url = getFileUrl(path);
        const isPdf = path.toLowerCase().endsWith('.pdf');
        setPreviewData({ title, url, isPdf });
    }

    // מושך את הנתונים בכל השמות האפשריים 
    const files = request.filesPaths || request.filePaths || request.files || {};

    // מטפל באישור הבקשה
    const handleAllow = async () => {
        try {
            // קריאה לשרת לעדכן את המסד נתונים
            await updateStatusInServer(request._id, 'allow');
            // עדכון הרידקס עם הסטטוס החדש
            dispatch(allow(request._id || request.code)) 
            swal("אושר!", `בקשה #${request.code} אושרה בהצלחה!`, "success")
            navigate('/view-requests') // ניתוב חזרה
        } catch (error) {
            swal("שגיאה", "הייתה בעיה בעדכון הסטטוס מול השרת", "error");
        }
    }

    // טיפול בדחיית הבקשה
    const handleReject = async () => {
        try {
            // קריאה לשרת 
            await updateStatusInServer(request._id, 'reject')
            // עדכון הרידקס עם הסטטוס החדש
            dispatch(reject(request._id || request.code))
            swal("סטטוס עודכן", `הבקשה הועברה לסטטוס 'נדחתה'.`, "info");
            navigate('/view-requests')
        } catch (error) {
            swal("שגיאה", "הייתה בעיה בעדכון הסטטוס מול השרת", "error");
        }
    }
    
    return (
        <div className="app-view-wrapper">
            <div className="view-card request-details-card">
            
                {/* -------------------- כותרת וסטטוס -------------------- */}
                <div className="header-details">
                    <h1>פרטי בקשה מספר: #{request.code}</h1>
                    <p className="request-submitter">ת.ז. המגיש: {request.tz}</p>
                    <div className="status-display-box">
                        <strong>סטטוס נוכחי:</strong> 
                        <span className={`status-tag ${request.status}`}>
                            {getStatusLabel(request.status)}
                        </span>
                    </div>
                </div>

                {/* --------------------  הפרטים (Details Grid) -------------------- */}
                <div className="details-grid"> 
                    
                    {/*  פרטים אישיים */}
                    <div className="details-section">
                        <h2>פרטים אישיים </h2>
                        <p><strong>ת.ז.:</strong> {request.personalDetails?.tz}</p>
                        <p><strong>שם פרטי:</strong> {request.personalDetails?.firstName}</p>
                        <p><strong>שם משפחה:</strong> {request.personalDetails?.lastName}</p>
                        <p><strong>תאריך לידה:</strong> {request.personalDetails?.dateOfBirth}</p>
                        <p><strong>כתובת:</strong> {request.personalDetails?.adress}</p>
                        <p><strong>טלפון:</strong> {request.personalDetails?.phoneNumber}</p>
                        <p><strong>אימייל:</strong> {request.personalDetails?.email}</p>
                    </div> 

                    {/*  פרטי משפחה */}
                    <div className="details-section">
                        <h2>פרטי משפחה</h2>
                        <p><strong>שם האב:</strong> {request.familyDetails?.father?.firstName} {request.familyDetails?.father?.lastName}</p>
                        <p><strong>שם האם:</strong> {request.familyDetails?.mother?.firstName} {request.familyDetails?.mother?.lastName}</p>
                        <p><strong>אחים מתחת לגיל 18:</strong> {request.familyDetails?.childrenUnder18}</p>
                        <p><strong>אחים מעל גיל 21 עם ילדים:</strong> {request.familyDetails?.childrenOver21WithKids}</p>
                    </div>
                    
                    {/*  פרטי לימודים */}
                    <div className="details-section">
                        <h2>פרטי לימודים</h2>
                        <p><strong>שם מוסד הלימודים:</strong> {request.schoolDetails?.institutionName}</p>
                        <p><strong>מגמה:</strong> {request.schoolDetails?.megama}</p>
                        <p><strong>שכר לימוד שנתי:</strong> {request.schoolDetails?.salaryOfYear ? `${request.schoolDetails.salaryOfYear} ₪` : ''}</p>
                        <p><strong>שנות לימוד:</strong> {request.schoolDetails?.yearsOfStudy}</p>
                    </div>

                    {/*  פרטי בנק */}
                    <div className="details-section">
                        <h2>פרטי בנק</h2>
                        <p><strong>ת.ז. בעל החשבון:</strong> {request.bankDetails?.ownerTz}</p>
                        <p><strong>שם/מספר בנק:</strong> {request.bankDetails?.bank}</p>
                        <p><strong>מספר סניף:</strong> {request.bankDetails?.branchNum}</p>
                        <p><strong>מספר חשבון:</strong> {request.bankDetails?.accountNum}</p>
                    </div>
                    {/* מסמכים מצורפים */}
                    <div className="details-section" style={{ gridColumn: '1 / -1' }}>
                        <h2>מסמכים מצורפים</h2>
                        <div className="files-container">
                            {files.idCopy ? (
                                <button className="file-chip" onClick={() => openPreview('צילום תעודת זהות', files.idCopy)}>
                                    📄 צילום ת.ז
                                </button>
                            ) : <div className="file-chip missing">חסר: צילום ת.ז</div>}

                            {files.parentsIdCopy ? (
                                <button className="file-chip" onClick={() => openPreview('צילום ת.ז הורים', files.parentsIdCopy)}>
                                    📄 צילום ת.ז הורים
                                </button>
                            ) : <div className="file-chip missing">חסר: צילום ת.ז הורים</div>}

                            {files.studyApproval ? (
                                <button className="file-chip" onClick={() => openPreview('אישור לימודים', files.studyApproval)}>
                                    📄 אישור לימודים
                                </button>
                            ) : <div className="file-chip missing">חסר: אישור לימודים</div>}

                            {files.bankApproval ? (
                                <button className="file-chip" onClick={() => openPreview('אישור ניהול חשבון', files.bankApproval)}>
                                    📄 אישור ניהול חשבון
                                </button>
                            ) : <div className="file-chip missing">חסר: אישור חשבון</div>}
                        </div>
                    </div>
                </div> 
                
                {/* -------------------- כפתורי פעולה -------------------- */}
                {request.status === 'waiting' && isManager && (
                    <div className="action-buttons-wrapper">
                        
                        {/* כפתור דחייה עם אייקון */}
                        <button onClick={handleReject} className="decision-btn btn-reject-premium">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                            דחה בקשה
                        </button>

                        {/* כפתור אישור עם אייקון */}
                        <button onClick={handleAllow} className="decision-btn btn-approve-premium">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            אשר בקשה
                        </button>

                    </div>
                )}
                
                 {/* הודעה אם הבקשה כבר טופלה */}
                 {request.status !== 'waiting' && (
                     <p className="status-resolved-message">
                        בקשה זו כבר טופלה ({getStatusLabel(request.status)}).
                    </p>
                 )}

                 {/* הודעה למשתמש רגיל שהבקשה בהמתנה */}
                 {request.status === 'waiting' && !isManager && (
                     <p className="status-resolved-message">
                        הבקשה התקבלה וממתינה לאישור מנהל.
                    </p>
                 )}
                 
                 {/* כפתור חזרה יוקרתי */}
                 <div className="back-button-area">
                     <button 
                        onClick={() => navigate(isManager ? '/view-requests' : '/request/status')} 
                        className="back-to-table-btn"
                     >
                        {isManager ? 'חזרה לטבלת הבקשות' : 'חזרה לסטטוס בקשות'}
                    </button>
                </div>
                
            </div> 

        {/* === המודל (חלון קופץ) של התצוגה המקדימה === */}
            {previewData && (
                <div className="file-preview-overlay" onClick={() => setPreviewData(null)}>
                    {/* מונע מהקליק בתוך החלון הלבן לסגור את המודל */}
                    <div className="file-preview-modal" onClick={e => e.stopPropagation()}>
                        <div className="file-preview-header">
                            <h3>{previewData.title}</h3>
                            <button className="close-preview-btn" onClick={() => setPreviewData(null)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px' }}>
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                        <div className="file-preview-content">
                            {/* אם זה PDF מציג iframe, אחרת מציג תמונה */}
                            {previewData.isPdf ? (
                                <iframe src={previewData.url} title={previewData.title} />
                            ) : (
                                <img src={previewData.url} alt={previewData.title} />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
export default RequestDetails