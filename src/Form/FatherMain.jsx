import { Father } from "./Father"
import { School_details } from "./School_details"
import { Personal_details } from "./personal_details"
import { Family_details } from "./family_details"
import { Bank_details } from "./bank_details"
import { Send } from "./Send"

export const FatherMain=()=>{
    return<>
    <Father>
        <Personal_details></Personal_details>
        <Family_details></Family_details>
        <School_details></School_details>
        <Bank_details></Bank_details>
        <Send></Send>
    </Father>
    </>
}