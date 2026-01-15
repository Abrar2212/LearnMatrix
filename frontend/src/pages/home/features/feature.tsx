import React, { useEffect, useRef } from 'react';
import { gsap, Draggable, ScrollTrigger } from 'gsap/all';
import { FaSyncAlt, FaUniversity, FaCertificate, FaUsers, FaChartLine } from 'react-icons/fa';
import './feature.css';

// Register GSAP plugins
gsap.registerPlugin(Draggable, ScrollTrigger);

const featuresData = [
    {
        id: 1,
        title: "Interact",
        description: "Seamless interaction with Contributors and Solvers to enhance collaborative learning.",
        icon: <FaSyncAlt />
    },
    {
        id: 2,
        title: "Learn",
        description: "Access structured courses and resources designed to boost your skills efficiently.",
        icon: <FaUniversity />
    },
    {
        id: 3,
        title: "Leaderboard",
        description: "Earn recognized certificates upon completion to showcase your achievements.",
        icon: <FaCertificate />
    },
    {
        id: 4,
        title: "Connect With friends",
        description: "Work together on projects and assignments in real-time with peers.",
        icon: <FaUsers />
    },
    {
        id: 5,
        title: "Grow",
        description: "Track your progress and grow your career with data-driven insights.",
        icon: <FaChartLine />
    },
    {
        id: 6,
        title: "Battle",
        description: "Challenge your friends to a battle of wits and see who comes out on top.",
        icon: <FaChartLine />
    }
];

const Features = () => {
    const trackRef = useRef<HTMLDivElement>(null);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);
    const containerRef = useRef<HTMLElement>(null);
    const tagRef = useRef<HTMLSpanElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const descriptionRef = useRef<HTMLParagraphElement>(null);
    const gridWindowRef = useRef<HTMLDivElement>(null);

    // For seamless loop, we render the data twice.
    const displayData = [...featuresData, ...featuresData];

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        let ctx = gsap.context(() => {
            const cards = track.children;
            if (cards.length === 0) return;

            // Scroll-triggered animations for header
            if (tagRef.current) {
                gsap.from(tagRef.current, {
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                        end: 'top 20%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 30,
                    duration: 0.8,
                    ease: 'power3.out'
                });
            }

            if (titleRef.current) {
                gsap.from(titleRef.current, {
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                        end: 'top 20%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 40,
                    duration: 1,
                    delay: 0.2,
                    ease: 'power3.out'
                });
            }

            if (descriptionRef.current) {
                gsap.from(descriptionRef.current, {
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                        end: 'top 20%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 30,
                    duration: 0.8,
                    delay: 0.4,
                    ease: 'power3.out'
                });
            }

            // Animate cards container
            if (gridWindowRef.current) {
                gsap.from(gridWindowRef.current, {
                    scrollTrigger: {
                        trigger: gridWindowRef.current,
                        start: 'top 85%',
                        end: 'top 30%',
                        toggleActions: 'play none none reverse',
                    },
                    opacity: 0,
                    y: 50,
                    duration: 1,
                    ease: 'power3.out'
                });
            }

            // Wait a bit for layout to settle before calculating
            setTimeout(() => {
                // Calculate width dynamically based on the first card
                const firstCard = cards[0] as HTMLElement;
                // Gap is 1.5rem = 24px in CSS
                const itemWidth = firstCard.offsetWidth + 24;
                const cardCount = featuresData.length;
                const maxScroll = -(itemWidth * cardCount);

                // Create the auto-scroll timeline
                const tl = gsap.timeline({ repeat: -1 });
                timelineRef.current = tl;

                for (let i = 0; i < cardCount; i++) {
                    // Add delay at the start of each iteration
                    if (i > 0) {
                        tl.to({}, { duration: 2 }); // 2 second pause
                    } else {
                        tl.to({}, { duration: 2 }); // Initial 2 second delay
                    }

                    tl.to(track, {
                        x: -itemWidth * (i + 1),
                        duration: 1.2,
                        ease: "power2.inOut"
                    });
                }

                // Wait 2 seconds before resetting
                tl.to({}, { duration: 2 });
                // Reset instantly to 0 after completing the cycle
                tl.set(track, { x: 0 });

                // Add drag functionality
                Draggable.create(track, {
                    type: "x",
                    bounds: {
                        minX: maxScroll,
                        maxX: 0
                    },
                    inertia: true,
                    onDragStart: () => {
                        // Pause the auto-scroll when user starts dragging
                        tl.pause();
                    },
                    onDragEnd: () => {
                        // Resume timeline after a short delay when drag ends
                        setTimeout(() => {
                            if (timelineRef.current) {
                                timelineRef.current.resume();
                            }
                        }, 2000);
                    },
                    snap: {
                        x: (endValue: number) => {
                            // Snap to nearest card position
                            return Math.round(endValue / itemWidth) * itemWidth;
                        }
                    }
                });
            }, 100);

        }, trackRef);

        return () => ctx.revert();
    }, []);

    return (
        <section className="features-container" id="features" ref={containerRef}>
            <div className="features-wrapper">
                <div className="features-header">
                    <div className="header-content">
                        <span className="tag1" ref={tagRef}>Future Learning</span>
                        <h2 className="features-title" ref={titleRef}>Experience that grows with your skills.</h2>
                    </div>
                    <p className="features-description" ref={descriptionRef}>
                        Design your coding journey that works for your career.
                    </p>
                </div>

                <div className="features-grid-window" ref={gridWindowRef}>
                    <div className="features-track" ref={trackRef}>
                        {displayData.map((feature, index) => (
                            <div className="feature-card" key={`${feature.id}-${index}`}>
                                <div className="icon-wrapper">
                                    {feature.icon}
                                </div>
                                <h3 className="card-title">{feature.title}</h3>
                                <p className="card-description">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Features;
