import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    //שינוי קטן בשביל שיהיה רשום שלום ל"שרה"
    current: null,
    list: [
        { tz: '111111111', firstName: 'מנהל', lastName: 'המערכת', password: 'admin' }
        //{ username: 'Miri', tz: '329398200', email: 'm4823', password: '4823' },
       // { username: 'Sari', tz: '310939382', email: 's0539', password: '0539' },
        //{ username: 'Dvora', tz: '028658102', email: 'd8156', password: '8156' }
    ]
    ,
    lastError: null
}


const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        // הוספת משתמש (בודק שאין ת.ז זהה), בודק שהת.ז והמייל תקינים, ושמירת שגיאה ב-lastError
        add: (state, action) => {
            if (!action.payload || typeof action.payload !== 'object') {
                state.lastError = 'Payload לא תקין'
                return
            }

            const Tz = action.payload?.tz || ''
            const tz = String(Tz).trim()
            if (!tz) {
                state.lastError = 'ת.ז לא תקינה'
                return
            }

            const exists = state.list.some(u => String(u.tz).trim() === tz)
            if (!exists) {
                const userToAdd = {
                    ...action.payload,
                    tz,
                    email: action.payload?.email ? String(action.payload.email).toLowerCase().trim() : ''
                }
                state.list.push(userToAdd)
                state.lastError = null
            } else {
                state.lastError = `ת.ז ${tz} כבר קיימת במערכת`
            }
        },
        // הצבת המשתמש הנוכחי
        loginUser: (state, action) => {
            state.current = action.payload
            state.lastError = null
        },
        logoutUser: (state) => {
            state.current = null
            state.lastError = null
        }
    }
})

export const { add, loginUser, logoutUser } = userSlice.actions
export default userSlice.reducer