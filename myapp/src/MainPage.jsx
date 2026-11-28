import './App.css'
import './MainPage.css'
import { useNavigate } from 'react-router'
import logo from "./assets/Icon.png"



function HeroComponent() {
    const navigate = useNavigate()
    return (
          <header className="hero">
                <img src={logo} alt="NostaMemo" className="hero-logo" />
                <h1 className="hero-title">Talk to someone new, instantly.</h1>
                <p className="hero-sub">
                    Random video chats with people around the world. One click, no sign-up.
                </p>

                <button className="join-btn" onClick={() => navigate('/VideoCall')}>
                    Start chatting
                </button>

                <p className="online-count">
                    <span className="dot" /> People are online now
                </p>
            </header>
    )
}

function SectionFooter() {
    return (
        <>
                  <section className="features">
                <div className="feature">💬 <b>Random match</b><span>Meet someone new every time</span></div>
                <div className="feature">⚡ <b>Instant</b><span>No account needed</span></div>
                <div className="feature">💖 <b>Be kind</b><span>Skip anytime you like</span></div>
            </section>

            <footer className="footer">By joining, you agree to be respectful. Must be 18+.</footer>
        </>
    )
}

function MainPage() {

    return (
        <div className="main">
            <div className="blob blob-pink" />
            <div className="blob blob-orange" />

          <HeroComponent/>
          <SectionFooter/>

          
        </div>
    )
}

export default MainPage