import './footer.css';
import { FaGithub, FaLinkedin, FaTwitter, FaFacebook } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';

const Footer = () => {
    // Full footer on the public landing page, a slim bar inside the app
    const compact = useLocation().pathname !== '/';

    const bottomBar = (
        <div className="footer-bottom">
            <p className="footer-copyright">
                © 2025 LearnMatrix. All rights reserved. | Built with ❤️ for learning
            </p>
            <div className="footer-bottom-links">
                <a href="/privacy">Privacy Policy</a>
                <span className="separator">•</span>
                <a href="/terms">Terms of Service</a>
                <span className="separator">•</span>
                <a href="/cookies">Cookie Policy</a>
            </div>
        </div>
    );

    if (compact) {
        return (
            <footer className="footer-container footer-container--compact">
                <div className="footer-wrapper">{bottomBar}</div>
            </footer>
        );
    }

    return (
        <footer className="footer-container">
            <div className="footer-wrapper">
                <div className="footer-content">
                    {/* About Section */}
                    <div className="footer-section">
                        <h3 className="footer-title">LearnMatrix</h3>
                        <p className="footer-description">
                            An innovative learning platform designed for interactive coding,
                            gamified learning, and collaboration. Built to enhance productivity
                            and make learning more engaging.
                        </p>
                        <div className="footer-social">
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-link">
                                <FaGithub />
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link">
                                <FaLinkedin />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                                <FaTwitter />
                            </a>
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link">
                                <FaFacebook />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-section">
                        <h4 className="footer-heading">Quick Links</h4>
                        <ul className="footer-links">
                            <li><a href="#features">Features</a></li>
                            <li><a href="/login">Login</a></li>
                            <li><a href="/login">Sign Up</a></li>
                            <li><a href="#contact">Contact</a></li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div className="footer-section">
                        <h4 className="footer-heading">Resources</h4>
                        <ul className="footer-links">
                            <li><a href="/forum">Community Forum</a></li>
                            <li><a href="/online-judge">Online Judge</a></li>
                            <li><a href="/battles">Code Battles</a></li>
                        </ul>
                    </div>

                    {/* Project Info */}
                    <div className="footer-section">
                        <h4 className="footer-heading">Project Info</h4>
                        <ul className="footer-links">
                            <li>Course: Advanced OOP</li>
                            <li>Institution: UIU</li>
                            <li>Year: 2025</li>
                            <li>Version: 1.0.0</li>
                        </ul>
                    </div>
                </div>

                {bottomBar}
            </div>
        </footer>
    );
};

export default Footer;
