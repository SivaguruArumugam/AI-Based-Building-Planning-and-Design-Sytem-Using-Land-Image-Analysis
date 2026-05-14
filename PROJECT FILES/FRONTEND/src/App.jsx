import React from 'react'
import { BrowserRouter} from "react-router-dom";
import Routers from './Routers';
// import Step1Upload from './pages/Step1Upload';
function App(){
  return (
    <>
       <h1 className='beginning'>
        AI-Based Building Planning & Design System
      </h1>

    <BrowserRouter>
     <Routers/>
    </BrowserRouter>
    </>
  )
}

export default App