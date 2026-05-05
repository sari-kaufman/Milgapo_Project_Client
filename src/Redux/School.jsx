import { configureStore } from "@reduxjs/toolkit";
import productReducer from './userSlice'

const store = configureStore({
    // כל הסלייסים - יהיו מאוחדים לרדיוסר אחד
    // configureStore מאפיין של אובייקט הפרמטר של הפונקציה
    reducer: {
        product: productReducer
    }
})


export default store