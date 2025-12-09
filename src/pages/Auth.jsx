import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function Auth() {
    const navigate = useNavigate()
    const { login, isAuthenticated, selectStore, user, hasSelectedStore } = useAuth()
    const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: Profile, 4: Store Selection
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

    useEffect(() => {
        // If already authenticated and has selected store, redirect to home
        if (isAuthenticated && hasSelectedStore) {
            navigate('/')
        }
        // If authenticated but no store selected, show store selection
        else if (isAuthenticated && !hasSelectedStore) {
            setStep(4)
            fetchStores()
        }
    }, [isAuthenticated, hasSelectedStore])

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
                // New user - go to profile form
                setTempToken(response.data.token)
                setStep(3)
            } else {
                // Existing user - login
                login(response.data.token, response.data.user)

                // Check if user has selected a store
                if (!response.data.user.selected_store_id) {
                    // No store selected - show store selection
                    setStep(4)
                    fetchStores()
                } else {
                    // Has store - redirect to home
                    navigate('/')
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
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/users/profile`,
                profileData,
                { headers: { Authorization: `Bearer ${tempToken}` } }
            )

            login(response.data.token, response.data.user)
            // After profile creation, show store selection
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
            await selectStore(storeId)
            navigate('/')
        } catch (error) {
            setError('Failed to select store')
        } finally {
            setLoading(false)
        }
    }

    const handleSkipStore = () => {
        navigate('/')
    }

    return (
        <div className="page">
            <div className="auth-container" style={{ maxWidth: '500px', margin: '0 auto' }}>
                <div className="card" style={{ padding: '32px' }}>
                    {/* Step 1: Email */}
                    {step === 1 && (
                        <>
                            <h1 style={{ marginBottom: '8px' }}>Welcome to RMC+</h1>
                            <p style={{ color: 'var(--text-light)', marginBottom: '24px' }}>
                                Enter your email to get started
                            </p>

                            <form onSubmit={handleRequestOTP}>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your.email@example.com"
                                        required
                                    />
                                </div>

                                {error && <div className="error-message">{error}</div>}

                                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? 'Sending...' : 'Send OTP'}
                                </button>
                            </form>
                        </>
                    )}

                    {/* Step 2: OTP */}
                    {step === 2 && (
                        <>
                            <h1 style={{ marginBottom: '8px' }}>Enter OTP</h1>
                            <p style={{ color: 'var(--text-light)', marginBottom: '24px' }}>
                                We've sent a 5-digit code to <strong>{email}</strong>
                            </p>

                            <form onSubmit={handleVerifyOTP}>
                                <div className="form-group">
                                    <label>OTP Code</label>
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 5))}
                                        placeholder="12345"
                                        maxLength="5"
                                        required
                                        style={{ fontSize: '24px', letterSpacing: '8px', textAlign: 'center' }}
                                    />
                                </div>

                                {error && <div className="error-message">{error}</div>}

                                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? 'Verifying...' : 'Verify OTP'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="btn btn-outline"
                                    style={{ width: '100%', marginTop: '12px' }}
                                >
                                    Change Email
                                </button>
                            </form>
                        </>
                    )}

                    {/* Step 3: Profile */}
                    {step === 3 && (
                        <>
                            <h1 style={{ marginBottom: '8px' }}>Complete Your Profile</h1>
                            <p style={{ color: 'var(--text-light)', marginBottom: '24px' }}>
                                Tell us a bit about yourself
                            </p>

                            <form onSubmit={handleCompleteProfile}>
                                <div className="form-group">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Mobile Number *</label>
                                    <input
                                        type="tel"
                                        value={profileData.mobile}
                                        onChange={(e) => setProfileData({ ...profileData, mobile: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Age</label>
                                    <input
                                        type="number"
                                        value={profileData.age}
                                        onChange={(e) => setProfileData({ ...profileData, age: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Address</label>
                                    <textarea
                                        value={profileData.address}
                                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                                        rows="3"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>City *</label>
                                    <input
                                        type="text"
                                        value={profileData.city}
                                        onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input
                                        type="text"
                                        value={profileData.pincode}
                                        onChange={(e) => setProfileData({ ...profileData, pincode: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        value={profileData.state}
                                        onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                                    />
                                </div>

                                {error && <div className="error-message">{error}</div>}

                                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? 'Creating Profile...' : 'Continue'}
                                </button>
                            </form>
                        </>
                    )}

                    {/* Step 4: Store Selection */}
                    {step === 4 && (
                        <>
                            <h1 style={{ marginBottom: '8px' }}>Select Your Store</h1>
                            <p style={{ color: 'var(--text-light)', marginBottom: '24px' }}>
                                Choose your preferred RMC+ location
                            </p>

                            {error && <div className="error-message">{error}</div>}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                                {stores.map(store => (
                                    <button
                                        key={store.id}
                                        onClick={() => handleStoreSelect(store.id)}
                                        disabled={loading}
                                        style={{
                                            padding: '16px',
                                            border: '1px solid var(--border)',
                                            borderRadius: '8px',
                                            background: 'white',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = 'var(--accent)'
                                            e.currentTarget.style.background = '#fff5f0'
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = 'var(--border)'
                                            e.currentTarget.style.background = 'white'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ fontSize: '24px' }}>📍</div>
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
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={handleSkipStore}
                                className="btn btn-outline"
                                style={{ width: '100%' }}
                            >
                                Skip for Now
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
