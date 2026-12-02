import { useEffect, useState } from 'react'
import './App.css'
import MainPage from './MainPage.jsx'
import VideoCall from './VideoCall.jsx'
import { Routes, Route } from 'react-router'
import Navbar from './components/Navbar.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'

function App() {
  const [backendReady, setBackendStatus] = useState(false)
  async function PollBackendStatus() {
    while (true) {
      const controller = new AbortController()


      const timeout = setTimeout(() => {
        controller.abort()
      }, 10000)

      try {

        const response = await fetch("/api/Health", {
          signal: controller.signal
        })

        const data = await response.json()

        if (data.status == "ready" && response.ok) {
          setBackendStatus(true)
          break
        }


      } catch (err) {
        console.log("waiting for backend..")
      } finally {
        clearTimeout(timeout)
      }

      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  useEffect(() => {
    PollBackendStatus()
  }, [])

  return (
    <div>
      {backendReady == true ? (
        <div>
          <div>
            <Navbar />
          </div>

          <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/VideoCall" element={<VideoCall />} />
          </Routes>
        </div>

      ) : (
        <LoadingScreen/>
      )}
    </div>
  )
}

export default App
