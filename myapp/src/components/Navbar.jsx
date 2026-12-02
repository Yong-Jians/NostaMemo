import { useNavigate } from "react-router";
import "../css/navbar.css";
import logo from "../assets/Icon.png"; // adjust path to where you saved the logo
import { useLocation } from "react-router";

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation()

    return (
        <div>
            {location.pathname !== "/VideoCall" && (
                  <nav className="navbar navBar w-100">
            <div className="container-fluid d-flex align-items-center">
                <a className="navbar-brand m-0" href="/" aria-label="NostaMemo home">
                    <img src={logo} alt="NostaMemo" className="nav-logo" />
                </a>

                <div className="ms-auto d-flex align-items-center gap-4">
                    <div className="nav-links d-flex gap-4">
                        <a href="/">About</a>
                        <a href="#how">How it works</a>
                        <a href="/">Terms of Service</a>
                    </div>

                    
                    {location.pathname == "/" && (
                    <button className="nav-cta" onClick={() => navigate("/VideoCall")}>
                        Start chatting!
                    </button>
                    )} 
                </div>
            </div>
        </nav>
            )}
        </div>
    );
}

