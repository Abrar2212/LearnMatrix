import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import './navbar.css';

export default function NavbarBeforeLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
            {/* Brand */}
            <a
                href="/"
                onClick={(e) => { e.preventDefault(); navigate('/'); }}
                className="navbar-brand"
            >
                LearnMatrix
            </a>

            {/* Desktop Nav Links - Public */}
            <div className="navbar-links">
                <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="navbar-link">Home</a>
                <a href="#features" className="navbar-link">Feature</a>
                <a href="#about" className="navbar-link">About</a>
                <a href="#contact" className="navbar-link">Contact</a>
                
            </div>

            {/* Right Section: Auth Buttons */}
            <div className="navbar-right">
            

                <button
                    className="signout-btn"
                    onClick={() => navigate('/login')}
                >
                    Join us
                </button>
            </div>
        </nav>
    );
}
