import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger } from 'gsap/all';
import { scrollToSection } from '../../../utils/scrollUtils';
import './hero.css';
import heroImg from '../../../assets/images/hero.png';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
    const navigate = useNavigate();

    // Refs for animated elements
    const containerRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const buttonsRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const card1Ref = useRef<HTMLDivElement>(null);
    const card2Ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Initial page load animations (play immediately on mount)
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            // Title animation
            if (titleRef.current) {
                tl.from(titleRef.current, {
                    opacity: 0,
                    y: 50,
                    duration: 1,
                }, 0);
            }

            // Subtitle animation
            if (subtitleRef.current) {
                tl.from(subtitleRef.current, {
                    opacity: 0,
                    y: 40,
                    duration: 0.8,
                }, 0.2);
            }

            // Buttons animation
            if (buttonsRef.current) {
                tl.from(buttonsRef.current, {
                    opacity: 0,
                    y: 30,
                    duration: 0.8,
                }, 0.4);
            }

            // Image animation
            if (imageRef.current) {
                tl.from(imageRef.current, {
                    opacity: 0,
                    scale: 0.9,
                    duration: 1,
                }, 0.3);
            }

            // Floating card 1 animation
            if (card1Ref.current) {
                tl.from(card1Ref.current, {
                    opacity: 0,
                    x: -50,
                    duration: 0.8,
                }, 0.6);
            }

            // Floating card 2 animation
            if (card2Ref.current) {
                tl.from(card2Ref.current, {
                    opacity: 0,
                    x: 50,
                    duration: 0.8,
                }, 0.8);
            }

            // Scroll-triggered animations (when scrolling back to hero)
            if (containerRef.current) {
                gsap.from(containerRef.current, {
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                        end: 'top 20%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 30,
                    duration: 1,
                    ease: 'power3.out'
                });
            }
        });

        return () => ctx.revert();
    }, []);


    return (
        <div className="hero-container" id="hero" ref={containerRef}>
            <div className="hero-wrapper">
                {/* Left Content */}
                <div className="hero-text-section">
                    <h1 className="hero-title" ref={titleRef}>
                        We're here to <br />
                        Increase your <span className="highlight-text">Productivity
                            <svg className="highlight-curve" viewBox="0 0 200 20" xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 15 Q 100 5 195 15" fill="none" stroke="#cf0f47" strokeWidth="4" strokeLinecap="round" />
                            </svg>
                        </span>
                    </h1>
                    <p className="hero-subtitle" ref={subtitleRef}>
                        Organize and enhance your learning experience with LearnMatrix.
                        A platform designed for interactive coding, gamified learning, and collaboration.
                    </p>
                    <div className="hero-buttons" ref={buttonsRef}>
                        <button
                            className="hero-btn primary"
                            onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}

                        >
                            Explore more
                        </button>
                        <button
                            className="hero-btn secondary"
                            onClick={() => navigate('/login')}
                        >
                            JOIN NOW
                        </button>
                    </div>
                </div>

                {/* Right Image Composition */}
                <div className="hero-image-section">
                    <div className="image-blob-bg"></div>
                    <img
                        src={heroImg}
                        alt="Hero visualization"
                        className="hero-main-image"
                        ref={imageRef}
                    />
                    {/* Floating Elements (Decorative) */}
                    <div className="floating-card card-1" ref={card1Ref}>
                        <div className="card-icon">
                            <i className="fa-solid fa-laptop-code" style={{ color: '#10b981' }}></i>
                        </div>
                        <div className="card-text">
                            <span className="card-label">Daily Code</span>
                            <span className="card-value">Solved</span>
                        </div>
                    </div>
                    <div className="floating-card card-2" ref={card2Ref}>
                        <div className="card-icon">
                            <i className="fa-solid fa-rocket" style={{ color: '#10b981' }}></i>
                        </div>
                        <div className="card-text">
                            <span className="card-label">Rank</span>
                            <span className="card-value">Top 10%</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Hero;
