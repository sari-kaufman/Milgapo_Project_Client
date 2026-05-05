import React from 'react';
import './home.css';
import { useNavigate } from 'react-router-dom';

import milga3Icon from '../pic/מטבעות.png'; // איקון מטבעות
import milgapa2Icon from '../pic/בית.png'; // איקון גרף עולה
import siyuaIcon from '../pic/אצבע.png'; // איקון טופס עם סימוני וי
import milgapaIcon from '../pic/מחשב.png'; // איקון מסך מחשב

import fullMilgaTypesImage from '../pic/תמונות.png';
import supportImage from '../pic/לב.png';
import footerImage from '../pic/פוטר.png';

const Home = () => {
    const navigate = useNavigate();

    const handleStartApplication = () => {
        // מנתב לדף הכניסה או ההרשמה
        navigate('/login'); 
    };

    return (
        <div className="home-page-wrapper"> 
            
            <section className="hero-section-luxury">
                
                <h1 className="hero-title-luxury">
                    <span className="title-prefix">המערכת הדיגיטלית</span>
                    <span className="milga-highlight-luxury">מענקים</span>
                    <span className="title-suffix">לסטודנטים</span>
                </h1>
                
                <p className="hero-subtitle-luxury">
                    פלטפורמת "מילגאפו" הופכת את התהליך הארוך והמסורבל של הגשת בקשות למענקים לתהליך מהיר, יעיל ודיסקרטי.
                </p>
                
                <button 
                    className="cta-button-luxury" 
                    onClick={handleStartApplication}
                >
                    להתחברות או הרשמה למערכת
                </button>
            </section>
            
            {/* 2. Feature Section - קטע היתרונות החדש */}
            <section className="features-section-luxury">
                <div className="features-grid-luxury-container">
                <h2 className="section-title-luxury">
                    צריכים עזרה בהגשות?! <br /><strong>השתמשו בשירות Milgapo!</strong>
                </h2>
                
                <div className="features-grid-luxury">
                    
                    {/* פריט 1: הגדלת הסיכוי לזכייה */}
                    <div className="feature-item-luxury">
                        <img src={milga3Icon} alt="איקון מטבעות" className="feature-img-luxury" />
                        <h3>הגדלת הסיכוי לזכייה במלגה</h3>
                        <p>
                            שורה תחתונה: רק 34% מהסטודנטים שהגישו לבד זכו במלגה - מול <strong>Milgapo-ב 78%</strong> שזכו לפחות במלגה אחת.
                        </p>
                    </div>
                    
                    {/* פריט 2: יותר הגשות למלגות */}
                    <div className="feature-item-luxury">
                        <img src={milgapa2Icon} alt="איקון גרף עולה" className="feature-img-luxury" />
                        <h3>יותר הגשות למלגות כל שנה</h3>
                        <p>
                            ב-2021, סטודנטים הגישו ממוצעים לבד ל-2-3 מלגות, לעומת סטודנטים ב- Milgapo שהגישו והוגשו ל- <strong>7-17 מלגות!</strong>
                        </p>
                    </div>

                    {/* פריט 3: סיוע בהגשת המועמדות */}
                    <div className="feature-item-luxury">
                        <img src={siyuaIcon} alt="איקון טופס עם סימוני וי" className="feature-img-luxury" />
                        <h3>סיוע בהגשת המועמדות</h3>
                        <p>
                            במקום לעבור את התהליך לבד, במילגאפו תקבלו הדרכה מלאה <strong>ואפילו סיוע בהגשות עצמן!</strong>
                        </p>
                    </div>
                    
                    {/* פריט 4: הכרות עם יותר מלגות */}
                    <div className="feature-item-luxury">
                        <img src={milgapaIcon} alt="איקון מסך מחשב עם לוגו מילגאפו" className="feature-img-luxury" />
                        <h3>הכרות עם יותר מלגות</h3>
                        <p>
                            סטודנטים מכירים בממוצע כ-7 מלגות בלבד. ב-Milgapo אנחנו רתום עבורכם את האופציות עבור <strong>למעלה מ-1,000 מלגות!</strong>
                        </p>
                    </div>
                    </div>
                   {/* 3. Types Section - קטע סוגי המלגות (תמונה אחת גדולה) */}
            <section className="types-section-luxury">
                <div className="types-grid-luxury-container">
                    <h2 className="section-title-luxury">
                        כל סוגי המלגות שלנו
                    </h2>
                    {/* ההדמיה תועבר מחוץ לקונטיינר ב-JSX ספציפית, אך נשמור את הכותרת בפנים */}
                </div>
                
                {/* *** התמונה הגדולה והאחידה - ממוקמת ישירות בתוך ה-section *** */}
                <img 
                    src={fullMilgaTypesImage} 
                    alt="מגוון סוגי מלגות" 
                    className="full-milga-types-image"
                    onClick={() => navigate('/milgot')}
                />
            </section>
                </div>
            </section>
            
            <section className="support-section-with-line">
                <img 
                    src={supportImage} 
                    alt="אנחנו פה בשבילכם" 
                    className="full-milga-types-image"
                />
            </section>
            {/* 4. Footer Section - הקטע החדש שהוספת (עם תמונה) */}
            <section className="footer-section-luxury">
                <img 
                    src={footerImage} 
                    alt="שאלות ותשובות, מדיניות פרטיות וצרו קשר" 
                    className="footer-image-luxury"
                />
            </section>
            
        </div>
    );
};

export default Home;