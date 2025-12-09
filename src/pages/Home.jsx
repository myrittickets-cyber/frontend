import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
    Microscope,
    Pill,
    Home as HomeIcon,
    Store,
    Plus
} from "lucide-react";
import { useCart } from "../context/CartContext";
import "./Home.css";
import HeroLayoutCustom from "../components/HeroLayoutCustom";

export default function Home() {
    // State
    const [banners, setBanners] = useState([]);
    const [tests, setTests] = useState([]);
    const [packages, setPackages] = useState([]);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [curIdx, setCurIdx] = useState(0);

    const { addToCart, openCart } = useCart();

    // Fetch data
    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [bRes, tRes, pRes, sRes] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_API_URL}/banners`),
                    axios
                        .get(`${import.meta.env.VITE_API_URL}/tests?limit=8&preview=true`)
                        .catch(() => ({ data: { tests: [] } })),
                    axios
                        .get(`${import.meta.env.VITE_API_URL}/packages?limit=8&preview=true`)
                        .catch(() => ({ data: { packages: [] } })),
                    axios.get(`${import.meta.env.VITE_API_URL}/stores`)
                ]);
                const active = bRes.data.filter(b => b.is_active);
                setBanners(active.length ? active : [defaultBanner()]);
                setTests(tRes.data.tests || tRes.data || []);
                setPackages(pRes.data.packages || pRes.data || []);
                setStores(sRes.data);
            } catch (e) {
                console.error(e);
                setBanners([defaultBanner()]);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    // Hero carousel auto‑rotate
    useEffect(() => {
        if (banners.length <= 1) return;
        const iv = setInterval(() => setCurIdx(i => (i + 1) % banners.length), 5000);
        return () => clearInterval(iv);
    }, [banners.length]);

    const handleAddToCart = (e, item, type) => {
        e.preventDefault(); // Prevent navigation if wrapped in Link
        e.stopPropagation();
        addToCart({
            id: item.id,
            name: item.name,
            price: item.price,
            type: type,
            image_url: item.image_url,
            deliveryMode: 'home_collection' // Default mode
        });
        openCart(); // Optional: open cart to show feedback
    };

    const defaultBanner = () => ({
        title: "Winter Wellness",
        subtitle: "Don't let the weather compromise your health. Get rapid diagnostics and pharmacy delivery at your doorstep.",
        cta_text: "Explore Packages",
        cta_link: "/packages",
        image_url:
            "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        background_color: "#ffffff"
    });

    const curBanner = banners[curIdx] || defaultBanner();
    const imgUrl = url =>
        url && url.startsWith("http") ? url : `${import.meta.env.VITE_API_URL}/${url}`;

    if (loading) return <div className="loading-screen">Loading…</div>;

    return (
        <div className="home-page">
            {/* HERO SECTION */}
            {/* HERO SECTION */}
            <HeroLayoutCustom
                title={curBanner.title}
                subtitle={curBanner.subtitle}
                description={curBanner.description}
                badge={curBanner.badge || "Trusted & Reliable"}
                image={imgUrl(curBanner.image_url)}
                customHtml={curBanner.custom_html}
                buttonText={curBanner.cta_text || "Book Now"}
                buttonLink={curBanner.cta_link || "/packages"}
            />

            {/* PRODUCTS SECTION – two columns */}
            <section className="products-section">
                <div className="products-container">
                    {/* Packages column */}
                    <div className="product-column">
                        <h2 className="column-title">Test Packages</h2>
                        <div className="product-list">
                            {packages.slice(0, 3).map(pkg => (
                                <Link key={pkg.id} to={`/packages/${pkg.id}`} className="package-list-card">
                                    <div className="pkg-content">
                                        <h3>{pkg.name}</h3>
                                        <p className="pkg-desc">{pkg.description || 'Includes multiple tests covering major organs.'}</p>
                                        <div className="pkg-footer">
                                            <span className="pkg-price">₹{pkg.price}</span>
                                            <button
                                                className="pkg-book-btn"
                                                onClick={(e) => handleAddToCart(e, pkg, 'package')}
                                            >
                                                Book Now
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Tests column */}
                    <div className="product-column">
                        <h2 className="column-title">Individual Tests</h2>
                        <div className="tests-grid-simple">
                            {tests.slice(0, 6).map(test => (
                                <div
                                    key={test.id}
                                    className="test-simple-card"
                                    onClick={(e) => handleAddToCart(e, test, 'test')}
                                    role="button"
                                    tabIndex={0}
                                >
                                    <h3>{test.name}</h3>
                                    <div className="test-add-icon">
                                        <Plus size={16} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        {/* Both buttons below Individual Tests */}
                        <div className="view-more-container">
                            <Link to="/packages" className="view-more-btn">View All Packages</Link>
                            <Link to="/tests" className="view-more-btn">View All Tests</Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* STORE CAROUSEL (Marquee) */}
            <section className="store-section">
                <h2 className="section-title-center">Our Stores</h2>
                <div className="store-marquee">
                    <div className="store-track">
                        {/* Original Items */}
                        {stores.map(store => (
                            <div key={store.id} className="store-card">
                                <div className="store-image">
                                    {store.image_url ? (
                                        <img src={imgUrl(store.image_url)} alt={store.name} />
                                    ) : (
                                        <div className="placeholder">
                                            <Store size={32} color="#6b7280" />
                                        </div>
                                    )}
                                </div>
                                <div className="store-info">
                                    <h3>{store.name}</h3>
                                    <p>{store.address}</p>
                                    <p>{store.city} – {store.pincode}</p>
                                </div>
                            </div>
                        ))}
                        {/* Duplicate Items for Seamless Loop */}
                        {stores.map(store => (
                            <div key={`dup-${store.id}`} className="store-card">
                                <div className="store-image">
                                    {store.image_url ? (
                                        <img src={imgUrl(store.image_url)} alt={store.name} />
                                    ) : (
                                        <div className="placeholder">
                                            <Store size={32} color="#6b7280" />
                                        </div>
                                    )}
                                </div>
                                <div className="store-info">
                                    <h3>{store.name}</h3>
                                    <p>{store.address}</p>
                                    <p>{store.city} – {store.pincode}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* WHY CHOOSE US */}
            <section className="why-section">
                <h2 className="section-title-center flex items-center justify-center gap-3">
                    Why Choose <img src="/logo.png" alt="RMC+" className="h-10 inline-block align-middle" />
                </h2>
                <div className="why-grid">
                    <div className="why-card">
                        <div className="icon-wrapper">
                            <Microscope size={40} className="why-icon" />
                        </div>
                        <h3 className="why-card-title">Diagnostics</h3>
                        <p className="why-card-desc">
                            Accurate and timely diagnostic services to help you make informed health decisions.
                        </p>
                    </div>
                    <div className="why-card">
                        <div className="icon-wrapper">
                            <Pill size={40} className="why-icon" />
                        </div>
                        <h3 className="why-card-title">Pharmacy</h3>
                        <p className="why-card-desc">
                            A wide range of medications and health products with expert advice from our pharmacists.
                        </p>
                    </div>
                    <div className="why-card">
                        <div className="icon-wrapper">
                            <HomeIcon size={40} className="why-icon" />
                        </div>
                        <h3 className="why-card-title">Care at Your Doorstep</h3>
                        <p className="why-card-desc">
                            Convenient sample collection and medicine delivery services right at your home.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
