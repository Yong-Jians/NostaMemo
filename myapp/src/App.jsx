import { useState } from 'react'
import './App.css'
import MainPage from './MainPage.jsx'
import VideoCall from './VideoCall.jsx'
import { Routes , Route } from 'react-router'
import Navbar from './components/Navbar.jsx'
function App() {

  return (
    <div>

      <div>
            <Navbar />
      </div>

    <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/VideoCall" element={<VideoCall />} />
    </Routes>
</div>
  )
}

export default App
