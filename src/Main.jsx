import { BrowserRouter } from "react-router-dom"
import { Routing } from "./routing/Routing"
import { Nav } from "./routing/Nav"
import { ChatBot } from "./Conponents/ChatBot"
import { FatherMain } from "./Form/FatherMain"

export const Main = () => {
  return <>
    <BrowserRouter>
      <Nav></Nav>
      <Routing></Routing>
      <ChatBot />
    </BrowserRouter>
  </>
}
{/* <Provider store={s}>
            <FatherMain></FatherMain>
            <AddProduct></AddProduct>
        </Provider> */}