import { configureStore } from "@reduxjs/toolkit";
import productReducer from './redux/userSlice'

const School = configureStore({
    // כל הסלייסים שיצרנו - יהיו מאוחדים לרדיוסר אחד
    // reducer - מילה שמורה
    // configureStore מאפיין של אובייקט הפרמטר של הפונקציה
    reducer: {
        product: productReducer
    }
})

// window.store = store
export default School