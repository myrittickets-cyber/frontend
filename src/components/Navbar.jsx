import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShoppingCart } from 'lucide-react';
import './Navbar.css';
import AuthModal from './AuthModal';

const Navbar = () => {
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    return (
        <>
            <nav className="navbar">
                <div className="container navbar-content">
                    <div className="navbar-left">
                        <Link to="/" className="logo">RMC+</Link>
                        <div className="store-location">
                            <MapPin size={18} />
                            <span>Store Location</span>
                        </div>
                    </div>
                    <div className="navbar-right">
                        <Link to="/packages" className="nav-link">Individual Test Package</Link>
                        <Link to="/orders" className="nav-link">Test Your bookings</Link>
                        <Link to="/contact" className="nav-link">Contact us</Link>
                        <button className="btn btn-primary" onClick={() => setIsAuthOpen(true)}>Login</button>
                        <Link to="/cart" className="cart-icon">
                            <ShoppingCart size={24} />
                        </Link>
                    </div>
                </div>
            </nav>
            {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} />}
        </>
    );
};

export default Navbar;
