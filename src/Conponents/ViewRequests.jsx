import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAllRequests } from '../services/requestService';
import { setRequests } from '../Redux/requestSlice';
import '../style (2).css';

export const ViewRequests = () => {
    const dispatch = useDispatch();
    const requests = useSelector(state => state.request.list);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [filters, setFilters] = useState({
        tz: '',
        city: '',
        startDate: '',
        endDate: '',
        minSiblings: '',
        maxSiblings: '',
        minSalary: '',
        maxSalary: '',
        sortBy: 'dateDesc' 
    });

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    // פונקציה שמבצעת את הקריאה לשרת
    const loadRequests = async () => {
        try {
            const data = await fetchAllRequests(filters);
            dispatch(setRequests(data));
        } catch (error) {
            console.error("שגיאה במשיכת בקשות מסוננות:", error);
        }
    };

    // ירוץ פעם אחת בלבד כשהדף עולה (מוריד את filters מהתלות)
    useEffect(() => {
        loadRequests();
    }, []); 

    // פונקציה שמופעלת כשלוחצים על "חפש וסנן נתונים" 
    const handleSearchSubmit = (e) => {
        e.preventDefault(); // מונע מהדף להתרענן
        loadRequests(); // שולח את הבקשה לשרת רק עכשיו
    }; 

    const getStatusLabel = (status) => {
        switch (status) {
            case 'waiting': return 'ממתין לאישור';
            case 'reject': return 'נדחה';
            case 'allow': return 'אושר';
            default: return 'לא ידוע';
        }
    };

    return (
        <div className="app-view-wrapper">
            <div className="view-card requests-table-card expanded-card">
                <h2 className="view-title">ניהול בקשות למלגה</h2>
                
                <form onSubmit={handleSearchSubmit} className="filter-premium-container">
                    
                    <div className="filter-top-bar">
                        
                        <div className="search-input-wrapper">
                            <svg className="search-input-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                            <input 
                                type="text" 
                                name="tz" 
                                placeholder="חיפוש מהיר לפי תעודת זהות מגיש..." 
                                value={filters.tz} 
                                onChange={handleFilterChange} 
                                className="main-search-input" 
                            />
                        </div>
                        
                        <button 
                            type="button" 
                            className="toggle-filter-btn"
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                        >
                            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="4" y1="21" x2="4" y2="14"></line>
                                <line x1="4" y1="10" x2="4" y2="3"></line>
                                <line x1="12" y1="21" x2="12" y2="12"></line>
                                <line x1="12" y1="8" x2="12" y2="3"></line>
                                <line x1="20" y1="21" x2="20" y2="16"></line>
                                <line x1="20" y1="12" x2="20" y2="3"></line>
                                <line x1="1" y1="14" x2="7" y2="14"></line>
                                <line x1="9" y1="8" x2="15" y2="8"></line>
                                <line x1="17" y1="16" x2="23" y2="16"></line>
                            </svg>
                            {isFilterOpen ? 'סגור סינון מתקדם' : 'סינון מתקדם'}
                        </button>
                    </div>

                    <div className={`filter-drawer ${isFilterOpen ? 'open' : ''}`}>
                        <div className="filter-inputs-grid">
                            <div>
                                <label className="filter-label">עיר מגורים:</label>
                                <input type="text" name="city" placeholder="למשל: ירושלים" value={filters.city} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">הוגש מתאריך:</label>
                                <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">הוגש עד תאריך:</label>
                                <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">מינימום אחים:</label>
                                <input type="number" name="minSiblings" placeholder="למשל: 3" value={filters.minSiblings} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">מקסימום אחים:</label>
                                <input type="number" name="maxSiblings" placeholder="למשל: 8" value={filters.maxSiblings} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">מינימום שכר לימוד (₪):</label>
                                <input type="number" name="minSalary" placeholder="למשל: 10000" value={filters.minSalary} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">מקסימום שכר לימוד (₪):</label>
                                <input type="number" name="maxSalary" placeholder="למשל: 25000" value={filters.maxSalary} onChange={handleFilterChange} className="auth-input" />
                            </div>
                            <div>
                                <label className="filter-label">סדר הצגה (מיון):</label>
                                <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="auth-input filter-select-highlight">
                                    <option value="dateDesc">תאריך (מהחדש לישן)</option>
                                    <option value="dateAsc">תאריך (מהישן לחדש)</option>
                                    <option value="siblingsDesc">אחים (מהגבוה לנמוך)</option>
                                    <option value="siblingsAsc">אחים (מהנמוך לגבוה)</option>
                                    <option value="salaryDesc">שכר (מהגבוה לנמוך)</option>
                                    <option value="salaryAsc">שכר (מהנמוך לגבוה)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="premium-search-btn">
                        <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 0 }}>
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        הפעל סינון נתונים
                    </button>
                </form>
                
                {requests.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary-dark)' }}>
                        לא נמצאו בקשות התואמות לסינון שלך.
                    </div>
                ) : (
                    <table className="requests-table">
                        <thead>
                            <tr>
                                <th>קוד בקשה</th>
                                <th>ת.ז. מגיש</th>
                                <th>סטטוס נוכחי</th>
                                <th>פעולה</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(request => (
                                <tr key={request._id || request.code}>
                                    <td>{request.code}</td>
                                    <td>{request.tz}</td>
                                    <td>
                                        <span className={`status-tag ${request.status}`}>
                                            {getStatusLabel(request.status)}
                                        </span>
                                    </td>
                                    <td>
                                        <Link to={`/request-details/${request.code || request._id}`} className="action-link">
                                            צפה בפרטים
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default ViewRequests;