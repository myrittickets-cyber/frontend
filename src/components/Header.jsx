import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import LoginModal from './LoginModal'
import axios from 'axios'

export default function Header() {
    const { user, isAuthenticated, isAdmin, logout, selectStore, hasSelectedStore } = useAuth()
    const { getItemCount, openCart } = useCart()
    const location = useLocation()
    const [storeModalOpen, setStoreModalOpen] = useState(false)
    const [loginModalOpen, setLoginModalOpen] = useState(false)
    const [stores, setStores] = useState([])
    const [loadingStores, setLoadingStores] = useState(false)

    // Configure axios for cookies
    axios.defaults.withCredentials = true

    useEffect(() => {
        if (storeModalOpen) {
            fetchStores()
        }
    }, [storeModalOpen])

    const fetchStores = async () => {
        setLoadingStores(true)
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/stores`)
            setStores(response.data)
        } catch (error) {
            console.error('Failed to fetch stores:', error)
        } finally {
            setLoadingStores(false)
        }
    }

    const handleStoreSelect = async (storeId) => {
        try {
            await selectStore(storeId)
            setStoreModalOpen(false)
        } catch (error) {
            alert('Failed to select store')
        }
    }

    const handleStoreButtonClick = () => {
        if (!isAuthenticated) {
            setLoginModalOpen(true)
        } else {
            setStoreModalOpen(true)
        }
    }

    const isActive = (path) => location.pathname === path

    const handleLogout = async () => {
        await logout()
    }

    return (
        <>
            <header className="header">
                <div className="header-container flex flex-col md:flex-row items-center gap-0 md:gap-6 p-2 md:px-8">

                    {/* Top Row: Logo + Mobile Actions */}
                    <div className="flex w-full md:w-auto justify-between items-center">
                        {/* Logo */}
                        <Link to="/" className="logo-link">
                            <img src="/logo.png" alt="RMC+ Diagnostics" className="logo-image h-8 md:h-10 w-auto" />
                        </Link>

                        {/* Mobile Actions (Visible only on mobile) */}
                        <div className="flex items-center gap-2 md:hidden">
                            {isAuthenticated ? (
                                <button onClick={handleLogout} className="btn btn-outline p-1.5 text-xs">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                    <span className="sr-only">Logout</span>
                                </button>
                            ) : (
                                <button onClick={() => setLoginModalOpen(true)} className="btn btn-primary text-xs py-1 px-3">
                                    Login
                                </button>
                            )}
                            <button onClick={openCart} className="cart-btn p-1">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="9" cy="21" r="1" />
                                    <circle cx="20" cy="21" r="1" />
                                    <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                                </svg>
                                {getItemCount() > 0 && (
                                    <span className="cart-badge">{getItemCount()}</span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Desktop Navigation (Hidden on Mobile) */}
                    <nav className="nav-desktop hidden md:flex">
                        {/* Store Location Button */}
                        <button
                            onClick={handleStoreButtonClick}
                            className="store-location-btn"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '8px 16px',
                                background: hasSelectedStore ? 'var(--accent)' : '#f0f0f0',
                                color: hasSelectedStore ? 'white' : 'var(--text)',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '600',
                                transition: 'all 0.2s'
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                            {user?.store_city && user?.store_pincode ? (
                                <span>{user.store_city} – {user.store_pincode}</span>
                            ) : (
                                <span>Select Your Store</span>
                            )}
                        </button>

                        <Link to="/tests" className={isActive('/tests') ? 'active' : ''}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 2v4m6-4v4M4 11h16M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" />
                            </svg>
                            Individual Test
                        </Link>
                        <Link to="/packages" className={isActive('/packages') ? 'active' : ''}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                            Package
                        </Link>
                        <Link to="/bookings" className={isActive('/bookings') ? 'active' : ''}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                            My Bookings
                        </Link>
                        <Link to="/contact" className={isActive('/contact') ? 'active' : ''}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                            </svg>
                            Contact Us
                        </Link>
                    </nav>

                    {/* Desktop Actions (Hidden on Mobile) */}
                    <div className="header-actions hidden md:flex">
                        {isAuthenticated ? (
                            <>
                                <button onClick={handleLogout} className="btn btn-outline">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                    Logout
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setLoginModalOpen(true)} className="btn btn-primary">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
                                    <polyline points="10 17 15 12 10 7" />
                                    <line x1="15" y1="12" x2="3" y2="12" />
                                </svg>
                                Login
                            </button>
                        )}
                        <button onClick={openCart} className="cart-btn">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="9" cy="21" r="1" />
                                <circle cx="20" cy="21" r="1" />
                                <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                            </svg>
                            {getItemCount() > 0 && (
                                <span className="cart-badge">{getItemCount()}</span>
                            )}
                        </button>
                    </div>

                    {/* Mobile Store Button (Below top row) */}
                    <button
                        className="mobile-store-btn md:hidden w-full mt-2 flex justify-center items-center gap-2 py-1.5 px-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700"
                        onClick={handleStoreButtonClick}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                        </svg>
                        {user?.store_city && user?.store_pincode ? (
                            <span>{user.store_city} – {user.store_pincode}</span>
                        ) : (
                            <span>Select Your Store Location</span>
                        )}
                    </button>
                </div>
            </header>

            {/* Login Modal */}
            <LoginModal
                isOpen={loginModalOpen}
                onClose={() => setLoginModalOpen(false)}
            />

            {/* Store Selection Modal */}
            {storeModalOpen && (
                <div className="modal-overlay" onClick={() => setStoreModalOpen(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ margin: 0 }}>Select Your Store</h2>
                            <button
                                onClick={() => setStoreModalOpen(false)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '28px',
                                    lineHeight: '1',
                                    cursor: 'pointer',
                                    color: 'var(--text-light)',
                                    padding: '0 4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            {loadingStores ? (
                                <div className="loading">
                                    <div className="spinner"></div>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {stores.map(store => (
                                        <button
                                            key={store.id}
                                            onClick={() => handleStoreSelect(store.id)}
                                            style={{
                                                padding: '16px',
                                                border: user?.selected_store_id === store.id ? '2px solid var(--accent)' : '1px solid var(--border)',
                                                borderRadius: '8px',
                                                background: user?.selected_store_id === store.id ? '#fff5f0' : 'white',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (user?.selected_store_id !== store.id) {
                                                    e.currentTarget.style.borderColor = 'var(--accent)'
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (user?.selected_store_id !== store.id) {
                                                    e.currentTarget.style.borderColor = 'var(--border)'
                                                }
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ fontSize: '24px' }}>
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                        <circle cx="12" cy="10" r="3" />
                                                    </svg>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>
                                                        {store.city}
                                                    </div>
                                                    <div style={{ fontSize: '14px', color: 'var(--text-light)' }}>
                                                        Pincode: {store.pincode}
                                                    </div>
                                                    {store.address && (
                                                        <div style={{ fontSize: '13px', color: 'var(--text-light)', marginTop: '4px' }}>
                                                            {store.address}
                                                        </div>
                                                    )}
                                                </div>
                                                {user?.selected_store_id === store.id && (
                                                    <div style={{ color: 'var(--accent)', fontSize: '20px' }}>✓</div>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
