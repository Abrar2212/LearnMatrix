import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from 'gsap/all';
import './about.css';
import { FaCode, FaLightbulb, FaUsers } from 'react-icons/fa';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

const About = () => {
    const containerRef = useRef<HTMLElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);
    const motivationRef = useRef<HTMLDivElement>(null);
    const teamRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Set initial state for team cards
            if (teamRef.current) {
                gsap.set(teamRef.current.children, {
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

            // Motivation card animation
            if (motivationRef.current) {
                gsap.from(motivationRef.current, {
                    scrollTrigger: {
                        trigger: motivationRef.current,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 50,
                    duration: 0.8,
                    ease: 'power3.out'
                });
            }

            // Team cards animation - changed to gsap.to
            if (teamRef.current) {
                gsap.to(teamRef.current.children, {
                    scrollTrigger: {
                        trigger: teamRef.current,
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

    const teamMembers = [
        {
            name: "Abrar Junaed",
            id: "0112230128",
            icon: <FaCode />
        },
        {
            name: "Md Rafiul Islam",
            id: "0112230134",
            icon: <FaLightbulb />
        },
        {
            name: "Din Mohammad",
            id: "0112230149",
            icon: <FaUsers />
        }
    ];

    return (
        <section className="about-container" id="about" ref={containerRef}>
            <div className="about-wrapper">
                <div className="about-header" ref={headerRef}>
                    <span className="about-tag">About Us</span>
                    <h2 className="about-title">Meet the Team Behind LearnMatrix</h2>
                    <p className="about-description">
                        Passionate developers building the future of interactive learning
                    </p>
                </div>

                {/* Motivation Section */}
                <div className="motivation-card" ref={motivationRef}>
                    <div className="motivation-icon">
                        <FaLightbulb />
                    </div>
                    <h3 className="motivation-title">Our Motivation</h3>
                    <p className="motivation-text">
                        LearnMatrix was born from a shared vision to revolutionize the way students learn and collaborate.
                        We believe that education should be interactive, engaging, and accessible to everyone.
                        Our platform combines gamification, real-time collaboration, and personalized learning paths
                        to create an environment where students can thrive and reach their full potential.
                    </p>
                </div>

                {/* Team Members */}
                <div className="team-grid" ref={teamRef}>
                    {teamMembers.map((member, index) => (
                        <div className="team-card" key={index}>
                            <div className="team-icon">
                                {member.icon}
                            </div>
                            <h3 className="team-name">{member.name}</h3>
                            <p className="team-id">ID: {member.id}</p>
                            <div className="team-role">Developer</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default About;
