import React from 'react';
import NavbarBeforeLogin from '../../components/navbar/NavbarBeforeLogin';
import Hero from './hero/hero';
import Features from './features/feature';

const Home = () => {
    return (
        <div className="home-page">
            <NavbarBeforeLogin />
            <Hero />
            <Features />
        </div>
    );
};

export default Home;
