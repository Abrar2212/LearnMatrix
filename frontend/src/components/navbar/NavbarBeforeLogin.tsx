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

    const scrollToSection = (sectionId: string) => {
        // If not on home page, navigate to home first
        if (location.pathname !== '/') {
            navigate('/');
            // Wait for navigation to complete, then scroll
            setTimeout(() => {
                const element = document.getElementById(sectionId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
        } else {
            // Already on home page, just scroll
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const scrollToTop = () => {
        if (location.pathname !== '/') {
            navigate('/');
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
            {/* Brand */}
            <a
                href="/"
                onClick={(e) => { e.preventDefault(); scrollToTop(); }}
                className="navbar-brand"
            >
                LearnMatrix
            </a>

            {/* Desktop Nav Links - Public */}
            <div className="navbar-links">
                <a
                    href="#hero"
                    onClick={(e) => { e.preventDefault(); scrollToTop(); }}
                    className="navbar-link"
                >
                    Home
                </a>
                <a
                    href="#features"
                    onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}
                    className="navbar-link"
                >
                    Features
                </a>
                <a
                    href="#about"
                    onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}
                    className="navbar-link"
                >
                    About
                </a>
                <a
                    href="#contact"
                    onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
                    className="navbar-link"
                >
                    Contact
                </a>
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
