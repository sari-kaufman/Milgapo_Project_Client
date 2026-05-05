import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import './ChatBot.css'; 

export const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const currentUser = useSelector(state => state.user.current);
    
    const welcomeMessage = { text: "שלום! אני העוזר של מילגאפו. איך אוכל לעזור לך?", isBot: true };
    const [messages, setMessages] = useState([welcomeMessage]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef(null);

    // הצליל שאהבת (iPhone Style - עמוק ומקצועי)
    const playSound = () => {
        const context = new (window.AudioContext || window.webkitAudioContext)();
        const playRichBell = (delay, freq) => {
            const mainOsc = context.createOscillator();
            const bodyOsc = context.createOscillator();
            const gain = context.createGain();
            mainOsc.type = 'sine';
            bodyOsc.type = 'sine';
            mainOsc.frequency.setValueAtTime(freq, context.currentTime + delay);
            bodyOsc.frequency.setValueAtTime(freq / 2, context.currentTime + delay);
            gain.gain.setValueAtTime(0, context.currentTime + delay);
            gain.gain.linearRampToValueAtTime(0.1, context.currentTime + delay + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + delay + 0.8);
            mainOsc.connect(gain);
            bodyOsc.connect(gain);
            gain.connect(context.destination);
            mainOsc.start(context.currentTime + delay);
            bodyOsc.start(context.currentTime + delay);
            mainOsc.stop(context.currentTime + delay + 1.0);
            bodyOsc.stop(context.currentTime + delay + 1.0);
        };
        playRichBell(0, 349.23);    
        playRichBell(0.15, 440.00);  
        playRichBell(0.30, 523.25);  
    };

    useEffect(() => {
        setMessages([welcomeMessage]);
        setIsOpen(false);
    }, [currentUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const closeAndResetChat = () => {
        setIsOpen(false);
        setMessages([welcomeMessage]);
        setInput("");
    };

    // --- לוגיקה חכמה משודרגת - נוספו המון נושאים חדשים ---
    const getSmartResponse = (userText) => {
        const t = userText.toLowerCase();
        
        // 1. נימוסים (חדש)
        if (t === "שלום" || t === "היי" || t === "בוקר טוב" || t === "ערב טוב") {
            return "שלום רב! אני העוזר של מילגאפו. איך אוכל לסייע לך היום?";
        }
        if (t.includes("תודה")) {
            return "בשמחה! אני כאן לכל שאלה נוספת. בהצלחה!";
        }

        // 2. סטטוס ואישורים (בעדיפות גבוהה כדי למנוע את הטעות מהתמונה)
        if (t.includes("אושרה") || t.includes("נדחתה") || t.includes("סטטוס") || t.includes("מצב")) {
            return "את הסטטוס המעודכן ביותר תוכלי לראות בלשונית 'צפייה בסטטוס' בתפריט העליון.";
        }

        // 3. הרשמה
        if (t.includes("איך נרשמים") || t.includes("איך להירשם") || t.includes("הרשמה") || t.includes("רשמ")) {
            return "נכנסים בכניסה ואח\"כ עוברים להרשמה למערכת.";
        }

        // 4. קריטריונים
        if (t.includes("קריטריונים") || t.includes("זכאות") || t.includes("תנאים")) {
            return "אני מעביר את הפרטים שלך לבדיקת זכאות ראשונית, ונציג מטעמנו יחזור אליך בהקדם עם כל המידע הרלוונטי.";
        }

        // 5. הגשת בקשה ותהליך (רק אם לא מדובר בסטטוס)
        if (t.includes("להגיש") || t.includes("איך מגישים") || t.includes("בקשה") || t.includes("טופס")) {
            return "הגשת הבקשה מתבצעת ב-5 שלבים: 1. פרטים אישיים, 2. פרטי משפחה, 3. לימודים, 4. פרטי בנק, ו-5. הצהרה. חשוב למלא את כל השדות המסומנים ב-*.";
        }

        // 6. מסמכים
        if (t.includes("מסמך") || t.includes("קובץ") || t.includes("להעלות")) {
            return "יש להעלות מסמכים בפורמט PDF או תמונה (JPG/PNG). וודאי שהצילום ברור וקריא.";
        }

        // 7. בנק
        if (t.includes("בנק") || t.includes("חשבון") || t.includes("סניף")) {
            return "בשלב 4 עליך להזין את פרטי חשבון הבנק שלך להעברת המענק.";
        }

        // 8. מנהל
        if (t.includes("אחראי") || t.includes("מאשר") || t.includes("אדמין")) {
            return "הבקשות מאושרות על ידי צוות הניהול. ניתן לנהל זאת בממשק המנהל (ת.ז 111111111, סיסמה admin).";
        }

        // ברירת מחדל
        return "אין לי את המידע שאת מחפשת ברגע זה. אני מעביר את הפרטים שלך ונציג יחזור אליך בהקדם לטיפול אישי.";
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const currentInput = input;
        setMessages(prev => [...prev, { text: currentInput, isBot: false }]);
        setInput("");
        
        setTimeout(() => {
            setIsTyping(true);
            setTimeout(() => {
                const response = getSmartResponse(currentInput);
                setMessages(prev => [...prev, { text: response, isBot: true }]);
                setIsTyping(false);
                playSound(); 
            }, 1000);
        }, 300);
    };

    return (
        <div className="chatbot-wrapper">
            {!isOpen && (
                <div className="chat-trigger-pill" onClick={() => { setIsOpen(true); playSound(); }}>
                    <div className="chat-icon-svg">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    </div>
                    <span className="chat-trigger-text">צריכה עזרה?</span>
                </div>
            )}

            {isOpen && (
                <div className="chat-box-container">
                    <div className="chat-box-header">
                        <div className="chat-header-info">
                            <span className="chat-online-dot"></span>
                            <span className="chat-header-name">תמיכה Milgapo</span>
                        </div>
                        <button className="chat-close-x" onClick={closeAndResetChat}>✕</button>
                    </div>

                    <div className="chat-box-body">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-msg-row ${msg.isBot ? "bot" : "user"}`}>
                                <div className="chat-msg-bubble">{msg.text}</div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="chat-msg-row bot">
                                <div className="chat-msg-bubble typing-dots">
                                    <span>.</span><span>.</span><span>.</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chat-box-footer" onSubmit={handleSend}>
                        <input 
                            placeholder="איך אפשר לעזור?" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />
                        <button type="submit" className="chat-send-btn">➤</button>
                    </form>
                </div>
            )}
        </div>
    );
};