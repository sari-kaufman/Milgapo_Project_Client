import React, { useState, useEffect, useRef } from "react";
import './Form.css'
import { useDispatch, useSelector } from 'react-redux';
import { loadDraft, resetRequest} from "../Redux/requestSlice";
import swal from 'sweetalert';

export const Father=(props)=>{

    // מערך של כל הילדים
    let child=React.Children.toArray(props.children);
    const [num,setNum] = useState(0);

    const [isInitialized, setIsInitialized] = useState(false);
    // משתנה שמחזיק את השעה של השמירה האחרונה 
    const [lastSavedTime, setLastSavedTime] = useState("");
    // משתנה שמעלים את ההודעה של השמירהת הנתונים לטיוטה
    const [showSaveMsg, setShowSaveMsg] = useState(false);
    const timeoutRef = useRef(null);
    const dispatch = useDispatch(); 
    const currentRequest = useSelector(state => state.request.current); 

   // שליפת המשתמש הנוכחי
    const currentUser = useSelector(state => state.user.current);
    
    // יצירת מפתח ייחודי לטיוטה. אם המשתמש מחובר נשתמש בת.ז שלו, אחרת במשתמש אורח
    const draftKey = currentUser && currentUser.tz 
        ? `draftRequest_${currentUser.tz}` 
        : 'draftRequest_guest';

    // משחזר את הטיוטה כשהדף עולה 
    useEffect(() => {
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
            swal({
                title: "נמצאה טיוטה שמורה",
                text: "האם ברצונך להמשיך את מילוי הטופס מהנקודה שבה עצרת בפעם הקודמת?",
                icon: "info",
                buttons: {
                    cancel: "לא, התחל מחדש",
                    confirm: "כן, שחזר טיוטה"
                }
            }).then((wantToRestore) => {
                if (wantToRestore) {
                    dispatch(loadDraft(JSON.parse(savedDraft)));
                    swal("שוחזר בהצלחה!", "הנתונים שלך נטענו. (שימו לב: מטעמי אבטחה, יש להעלות את הקבצים המצורפים מחדש)", "success");
                } else {
                    localStorage.removeItem(draftKey); // מוחקים אם הוא סירב
                    dispatch(resetRequest()); // מאפס את הטופס אם המשתמש לא רצה את הטיוטה
                }
                setIsInitialized(true);
            });
        } else {
            dispatch(resetRequest());
            setIsInitialized(true);
        }
    }, [dispatch, draftKey]);

    //  פונקצייה ששומרת לטיוטה
    const performSaveDraft = () => {
        if (currentRequest && Object.keys(currentRequest).length > 0) {
            const { files, ...restOfDraft } = currentRequest; 
            localStorage.setItem(draftKey, JSON.stringify(restOfDraft));
            
            // מעדכן את השעה של השמירה 
            const now = new Date();
            setLastSavedTime(now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }));

            // מציג את ההודעה ומכוון טיימר שיעלים אותה אחרי 4 שניות 
            setShowSaveMsg(true);
            if (timeoutRef.current) clearTimeout(timeoutRef.current); // מאפס טיימר קודם אם המשתמש עדיין מקליד
            
            timeoutRef.current = setTimeout(() => {
                setShowSaveMsg(false);
            }, 4000); // 4000  = 4 שניות
        }
    };

    // מפעיל את השמירה האוטומטית כל פעם שהנתונים משתנים
    useEffect(() => {
        if (isInitialized) {
            performSaveDraft();
        }
    }, [currentRequest, isInitialized]);

    // מונע סגירה של הדפדפן בטעות
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            // בודק אם הקלידו נתונים בטופס, אם לא לא חוסם את היציאה
            const hasData = currentRequest && currentRequest.personalDetails && currentRequest.personalDetails.tz !== "";
            if (hasData) {
                e.preventDefault();
                e.returnValue = "האם אתה בטוח שברצונך לעזוב? הנתונים לא יישמרו."; // לדפדפנים ישנים
                return "האם אתה בטוח שברצונך לעזוב? הנתונים לא יישמרו."; // לדפדפנים מודרניים
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload, { capture: true });
        return () => window.removeEventListener('beforeunload', handleBeforeUnload, { capture: true });
    }, [currentRequest]);

    // גולל לראש העמוד כל פעם שעוברים שלב בטופס
    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth" //  אנימציית גלילה חלקה
        });
    }, [num]);

    const prev=()=>{
        if(num>0){
            setNum(num-1);
        }
    }

    const next =()=>{
        if(num<child.length-1){
            setNum(num+1);
        }
    }

    // מציג את מה שבחור עכשיו 
    const currentChild=()=>{
        return React.cloneElement(child[num], { onNext: next });
    }
    

    return<>
    <div className="contenerForm">
        <div className="selectForm">
            {/* מציג 4 כפתורים שכשלוחצים זה מעביר שלב */}
           {child.map((x, i) => (
                <button 
                    key={i} 
                    onClick={() => setNum(i)} 
                    className={`select ${i === num ? 'active' : ''}`}
                >
                    {i + 1}
                </button>
            ))}
        </div>

        {/* תצוגה עדינה של השמירה האוטומטית */}
        <div style={{ 
            textAlign: 'center', 
            height: '20px', 
            fontSize: '0.85em', 
            color: '#666', 
            marginTop: '10px',
            opacity: showSaveMsg ? 1 : 0, 
            transition: 'opacity 0.6s ease-in-out' /* אנימציית התפוגגות חלקה */
        }}>
            {lastSavedTime && `✅ נשמר אוטומטית כטיוטה ב-${lastSavedTime}`}
        </div>

        <div className="currentChild">
            {/* מציג את מה שבחור עכשיו */}
            {currentChild()}
        </div >
        <div className="btn-navigation-group">
            <button className='btn' onClick={prev}>חזור</button>
            <button className='btn' onClick={next}>הבא</button>
        </div>
    </div>
    </>

}









