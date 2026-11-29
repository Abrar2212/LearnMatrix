import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { scrollToSection } from '../../utils/scrollUtils';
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

    const scrollToSectionHandler = (sectionId: string) => {
        scrollToSection(sectionId, location, navigate);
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
                    onClick={(e) => { e.preventDefault(); scrollToSectionHandler('features'); }}
                    className="navbar-link"
                >
                    Features
                </a>
                <a
                    href="#about"
                    onClick={(e) => { e.preventDefault(); scrollToSectionHandler('about'); }}
                    className="navbar-link"
                >
                    About
                </a>
                <a
                    href="#contact"
                    onClick={(e) => { e.preventDefault(); scrollToSectionHandler('contact'); }}
                    className="navbar-link"
                >
                    Contact
                </a>
            </div>

            {/* Right Section: Auth Buttons */}
            <div className="navbar-right navbar-right--public">
                <button
                    className="navbar-cta"
                    onClick={() => navigate('/login')}
                >
                    Join us
                </button>
            </div>
        </nav>
    );
}
