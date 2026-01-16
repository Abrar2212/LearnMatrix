import React from 'react';
import NavbarBeforeLogin from '../../components/navbar/NavbarBeforeLogin';
import Hero from './hero/hero';
import Features from './features/feature';
import About from './about/about';
import Contact from './contact/contact';
import Footer from './footer/footer';

const Home = () => {
    return (
        <div className="home-page">
            <NavbarBeforeLogin />
            <Hero />
            <Features />
            <About />
            <Contact />
            <Footer />
        </div>
    );
};

export default Home;
