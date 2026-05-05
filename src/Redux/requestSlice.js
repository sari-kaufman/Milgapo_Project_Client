import { createSlice } from '@reduxjs/toolkit'
import { FatherMain } from '../Form/FatherMain'

const initialState = {
    // מערך הבקשות
    list: [],
    // מספר בקשה הבא
    count: 1,
    // הבקשה הנוכחית
    current: {
        personalDetails: {tz:"", firstName:"", lastName:"", dateOfBirth:"", city:"", adress:"", zipCode:"", phoneNumber:"", telephone:"", email:""},
        familyDetails: { 
            father: { tz: "", firstName: "", lastName: "" }, 
            mother: { tz: "", firstName: "", lastName: "" }, 
            childrenUnder18: "", 
            childrenOver21WithKids: "" ,
            siblings: []
        },
        schoolDetails: { megama: "", institutionName: "", salaryOfYear: "", yearsOfStudy: "" },
        bankDetails: { ownerTz: "", bank: "", branchNum: "", accountNum: "" },
        files: { idCopy: null, parentsIdCopy: null, studyApproval: null, bankApproval: null }
    }
};

const requestSlice = createSlice({
    name: 'request',
    initialState,
    reducers: {
        // פונקציה שמקבלת מערך של בקשות מהשרת ומעדכנת את הרידקס
        setRequests: (state, action) => {
            state.list = action.payload;
        },
        updatePersonal: (state, action) => {
            state.current.personalDetails = action.payload
        },
        updateFamily: (state, action) => {
            state.current.familyDetails = action.payload
        },
        updateSchool: (state, action) => {
            state.current.schoolDetails = action.payload
        },
        updateBank: (state, action) => {
            state.current.bankDetails = action.payload
        },
        updateFiles: (state, action) => {
            state.current.files = { ...state.current.files, ...action.payload };
        },
        // פונקציה לטעינת הטיוטה 
        loadDraft: (state, action) => {
            state.current = { ...state.current, ...action.payload };
        },
        // פונקציה לאיפוס הטופס (למשל אחרי שליחה מוצלחת או התנתקות)
        resetRequest: (state) => {
            state.current = initialState.current;
        },
        // הוספת בקשה: מקצה id, סטטוס ומאחסן גם ב-current
        add: (state, action) => {
            const id = state.count
            state.count++
            const status = 'waiting'
            const newRequest = {
                id,
                code: id,
                status,
                ...action.payload,
                createdAt: new Date().toISOString()
            }
            state.list.push(newRequest)
           // state.current = newRequest
           state.current = {}
        },
        // אישור בקשה לפי id
        allow: (state, action) => {
            const id = action.payload
            const req = state.list.find(r => String(r._id) === String(id) || String(r.code) === String(id))
            if (req) req.status = 'allow'
        },
        // דחיית בקשה לפי id
        reject: (state, action) => {
            const id = action.payload
            const req = state.list.find(r => String(r._id) === String(id) || String(r.code) === String(id))
            if (req) req.status = 'reject'
        },
        // עדכון חלקי של הבקשה הנוכחית
        updateCurrentPartial: (state, action) => {
            state.current = { ...state.current, ...action.payload }
        },
        // נאפס את ה- current
        clearCurrent: (state) => {
            state.current = {}
        }
    }
})

// מפעילים selector נפרד לבקשות שלא מאושרות
export const selectNotAllowed = (state) => state.request.list.filter(r => r.status !== 'allow')

// export const { add, allow, reject, updateCurrentPartial, clearCurrent } = requestSlice.actions
export const { add, allow, reject, updateCurrentPartial, clearCurrent, updatePersonal, updateFamily, updateSchool, updateBank, updateFiles, resetRequest, setRequests, loadDraft } = requestSlice.actions
export default requestSlice.reducer