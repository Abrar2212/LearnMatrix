import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from 'gsap/all';
import './contact.css';
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

const Contact = () => {
    const containerRef = useRef<HTMLElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Set initial state for cards
            if (cardsRef.current) {
                gsap.set(cardsRef.current.children, {
                    opacity: 0,
                    y: 50
                });
            }

            // Header animation
            if (headerRef.current) {
                gsap.from(headerRef.current.children, {
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 40,
                    duration: 0.8,
                    stagger: 0.2,
                    ease: 'power3.out'
                });
            }

            // Cards animation
            if (cardsRef.current) {
                gsap.to(cardsRef.current.children, {
                    scrollTrigger: {
                        trigger: cardsRef.current,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.15,
                    ease: 'power3.out'
                });
            }
        });

        return () => ctx.revert();
    }, []);

    return (
        <section className="contact-container" id="contact" ref={containerRef}>
            <div className="contact-wrapper">
                <div className="contact-header" ref={headerRef}>
                    <span className="contact-tag">Get in Touch</span>
                    <h2 className="contact-title">Ready to level up your learning?</h2>
                    <p className="contact-description">
                        Our expert team is here to help you every step of the way.
                    </p>
                </div>

                <div className="contact-info-grid" ref={cardsRef}>
                    <div className="contact-card">
                        <div className="contact-icon">
                            <FaPhone />
                        </div>
                        <h3 className="contact-card-title">Call Us</h3>
                        <p className="contact-card-text">+880 1794 666507</p>
                    </div>

                    <div className="contact-card">
                        <div className="contact-icon">
                            <FaEnvelope />
                        </div>
                        <h3 className="contact-card-title">Email</h3>
                        <p className="contact-card-text">info@learnmatrix.com</p>
                    </div>

                    <div className="contact-card">
                        <div className="contact-icon">
                            <FaMapMarkerAlt />
                        </div>
                        <h3 className="contact-card-title">Visit</h3>
                        <p className="contact-card-text">
                            United International University<br />
                            Dhaka, Bangladesh
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
