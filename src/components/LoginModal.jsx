import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { Icons } from './Icons'
import './LoginModal.css'


export default function LoginModal({ isOpen, onClose }) {
    const { login, fetchUser } = useAuth()
    const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: Profile, 4: Store
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const [tempToken, setTempToken] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [stores, setStores] = useState([])
    const [profileData, setProfileData] = useState({
        name: '',
        mobile: '',
        age: '',
        address: '',
        city: '',
        pincode: '',
        state: ''
    })

    // Configure axios to send cookies
    axios.defaults.withCredentials = true

    useEffect(() => {
        if (!isOpen) {
            // Reset form when modal closes
            setTimeout(() => {
                setStep(1)
                setEmail('')
                setOtp('')
                setError('')
                setProfileData({
                    name: '',
                    mobile: '',
                    age: '',
                    address: '',
                    city: '',
                    pincode: '',
                    state: ''
                })
            }, 300)
        }
    }, [isOpen])

    const fetchStores = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/stores`)
            setStores(response.data)
        } catch (error) {
            console.error('Failed to fetch stores:', error)
        }
    }

    const handleRequestOTP = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/auth/request-otp`, { email })
            setStep(2)
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to send OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyOTP = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/verify-otp`, {
                email,
                otp
            })

            if (response.data.isNewUser) {
                // New user - show profile form
                setTempToken(response.data.tempToken)
                setStep(3)
            } else {
                // Existing user - cookie is set automatically
                await fetchUser()

                // Check if user has selected store
                if (!response.data.user.selected_store_id) {
                    // No store - show store selection
                    setStep(4)
                    fetchStores()
                } else {
                    // Has store - close modal
                    onClose()
                }
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Invalid OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleCompleteProfile = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/users/profile`, {
                tempToken,
                ...profileData
            })

            await fetchUser()
            // After profile, show store selection
            setStep(4)
            fetchStores()
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to create profile')
        } finally {
            setLoading(false)
        }
    }

    const handleStoreSelect = async (storeId) => {
        setLoading(true)
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/users/select-store`, {
                store_id: storeId
            })
            await fetchUser()
            onClose()
        } catch (error) {
            setError('Failed to select store')
        } finally {
            setLoading(false)
        }
    }

    const handleSkipStore = () => {
        onClose()
    }

    if (!isOpen) return null

    const getStepTitle = () => {
        switch (step) {
            case 1: return 'Welcome Back'
            case 2: return 'Verify Your Email'
            case 3: return 'Complete Your Profile'
            case 4: return 'Choose Your Location'
            default: return ''
        }
    }

    const getStepSubtitle = () => {
        switch (step) {
            case 1: return 'Enter your email to get started with secure diagnostics'
            case 2: return `We've sent a verification code to ${email}`
            case 3: return 'Tell us a bit about yourself to personalize your experience'
            case 4: return 'Select your preferred RMC+ diagnostic center'
            default: return ''
        }
    }

    const getStepIcon = () => {
        switch (step) {
            case 1: return (
                <svg className="login-modal-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                </svg>
            )
            case 2: return (
                <svg className="login-modal-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
            )
            case 3: return (
                <svg className="login-modal-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
            )
            case 4: return (
                <svg className="login-modal-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                </svg>
            )
            default: return null
        }
    }

    return (
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-modal-container" onClick={(e) => e.stopPropagation()}>
                {/* Close Button - Fixed Position */}
                <button className="login-modal-close" onClick={onClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                {/* Scrollable Content Wrapper */}
                <div className="login-modal-scroll-content">
                    {/* Logo Header */}
                    <div className="login-modal-logo-header">
                        <img src="/logo.png" alt="RMC+ Diagnostics" className="login-modal-logo" />
                    </div>

                    {/* Progress Indicator */}
                    <div className="login-progress">
                        <div className="login-progress-bar">
                            <div
                                className="login-progress-fill"
                                style={{ width: `${(step / 4) * 100}%` }}
                            />
                        </div>
                        <div className="login-progress-steps">
                            {[1, 2, 3, 4].map(s => (
                                <div
                                    key={s}
                                    className={`login-progress-step ${step >= s ? 'active' : ''} ${step === s ? 'current' : ''}`}
                                >
                                    {step > s ? (
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path d="M3 8L6 11L13 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    ) : (
                                        <span>{s}</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Header */}
                    <div className="login-modal-header">
                        <div className="login-modal-icon">
                            {getStepIcon()}
                        </div>
                        <h2 className="login-modal-title">{getStepTitle()}</h2>
                        <p className="login-modal-subtitle">{getStepSubtitle()}</p>
                    </div>

                    {/* Body */}
                    <div className="login-modal-body">
                        {/* Step 1: Email */}
                        {step === 1 && (
                            <form onSubmit={handleRequestOTP} className="login-form">
                                <div className="login-form-group">
                                    <label className="login-label">Email Address</label>
                                    <div className="login-input-wrapper">
                                        <svg className="login-input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                            <path d="M3 4h14a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M2 5l8 5 8-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                        <input
                                            type="email"
                                            className="login-input"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="your.email@example.com"
                                            required
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="login-error">
                                        <Icons.AlertCircle />
                                        {error}
                                    </div>
                                )}

                                <button type="submit" className="login-btn login-btn-primary" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="login-spinner" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            Send Verification Code
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                <path d="M7 10h6m0 0l-3-3m3 3l-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </form>
                        )}

                        {/* Step 2: OTP */}
                        {step === 2 && (
                            <form onSubmit={handleVerifyOTP} className="login-form">
                                <div className="login-form-group">
                                    <label className="login-label">Verification Code</label>
                                    <input
                                        type="text"
                                        className="login-input login-input-otp"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 5))}
                                        placeholder="• • • • •"
                                        maxLength="5"
                                        required
                                        autoFocus
                                    />
                                    <p className="login-hint">Enter the 5-digit code sent to your email</p>
                                </div>

                                {error && <div className="login-error">{error}</div>}

                                <button type="submit" className="login-btn login-btn-primary" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="login-spinner" />
                                            Verifying...
                                        </>
                                    ) : (
                                        'Verify & Continue'
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="login-btn login-btn-secondary"
                                >
                                    Change Email
                                </button>
                            </form>
                        )}

                        {/* Step 3: Profile */}
                        {step === 3 && (
                            <form onSubmit={handleCompleteProfile} className="login-form">
                                <div className="login-form-grid">
                                    <div className="login-form-group">
                                        <label className="login-label">Full Name *</label>
                                        <input
                                            type="text"
                                            className="login-input"
                                            value={profileData.name}
                                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                            placeholder="John Doe"
                                            required
                                        />
                                    </div>

                                    <div className="login-form-group">
                                        <label className="login-label">Mobile Number *</label>
                                        <input
                                            type="tel"
                                            className="login-input"
                                            value={profileData.mobile}
                                            onChange={(e) => setProfileData({ ...profileData, mobile: e.target.value })}
                                            placeholder="9876543210"
                                            required
                                        />
                                    </div>

                                    <div className="login-form-group">
                                        <label className="login-label">Age</label>
                                        <input
                                            type="number"
                                            className="login-input"
                                            value={profileData.age}
                                            onChange={(e) => setProfileData({ ...profileData, age: e.target.value })}
                                            placeholder="25"
                                        />
                                    </div>

                                    <div className="login-form-group">
                                        <label className="login-label">City *</label>
                                        <input
                                            type="text"
                                            className="login-input"
                                            value={profileData.city}
                                            onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                                            placeholder="Chennai"
                                            required
                                        />
                                    </div>

                                    <div className="login-form-group login-form-group-full">
                                        <label className="login-label">Address</label>
                                        <textarea
                                            className="login-input login-textarea"
                                            value={profileData.address}
                                            onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                                            placeholder="Street address, apartment, etc."
                                            rows="2"
                                        />
                                    </div>

                                    <div className="login-form-group">
                                        <label className="login-label">Pincode</label>
                                        <input
                                            type="text"
                                            className="login-input"
                                            value={profileData.pincode}
                                            onChange={(e) => setProfileData({ ...profileData, pincode: e.target.value })}
                                            placeholder="600001"
                                        />
                                    </div>

                                    <div className="login-form-group">
                                        <label className="login-label">State</label>
                                        <input
                                            type="text"
                                            className="login-input"
                                            value={profileData.state}
                                            onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                                            placeholder="Tamil Nadu"
                                        />
                                    </div>
                                </div>

                                {error && <div className="login-error">{error}</div>}

                                <button type="submit" className="login-btn login-btn-primary" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="login-spinner" />
                                            Creating Profile...
                                        </>
                                    ) : (
                                        'Continue to Location'
                                    )}
                                </button>
                            </form>
                        )}

                        {/* Step 4: Store Selection */}
                        {step === 4 && (
                            <div className="login-stores">
                                {error && <div className="login-error">{error}</div>}

                                <div className="login-stores-grid">
                                    {stores.map(store => (
                                        <button
                                            key={store.id}
                                            onClick={() => handleStoreSelect(store.id)}
                                            disabled={loading}
                                            className="login-store-card"
                                        >
                                            <div className="login-store-icon">
                                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                    <circle cx="12" cy="10" r="3" />
                                                </svg>
                                            </div>
                                            <div className="login-store-info">
                                                <h4 className="login-store-name">{store.city}</h4>
                                                <p className="login-store-pincode">Pincode: {store.pincode}</p>
                                                {store.address && (
                                                    <p className="login-store-address">{store.address}</p>
                                                )}
                                            </div>
                                            <svg className="login-store-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                <path d="M7 10h6m0 0l-3-3m3 3l-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSkipStore}
                                    className="login-btn login-btn-secondary"
                                >
                                    Skip for Now
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
