import React, { useState } from 'react';
import { X } from 'lucide-react';
import axios from 'axios';
import './AuthModal.css';

const AuthModal = ({ onClose }) => {
    const [step, setStep] = useState('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/auth/request-otp', { email });
            setStep('otp');
        } catch (error) {
            alert('Error sending OTP');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/auth/verify-otp', { email, otp });
            if (res.data.ok) {
                localStorage.setItem('token', res.data.token);
                if (res.data.isNewUser) {
                    alert('Welcome New User! Please complete your profile.');
                } else {
                    alert('Logged in successfully!');
                }
                onClose();
                window.location.reload(); // Simple reload to update UI state
            }
        } catch (error) {
            alert('Invalid OTP');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="close-btn" onClick={onClose}><X /></button>

                {step === 'email' && (
                    <form onSubmit={handleRequestOtp}>
                        <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Login / Signup</h2>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="Enter your email"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                            {loading ? 'Sending...' : 'Send OTP'}
                        </button>
                    </form>
                )}

                {step === 'otp' && (
                    <form onSubmit={handleVerifyOtp}>
                        <h2 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Verify OTP</h2>
                        <p style={{ marginBottom: '1.5rem', color: 'var(--muted)' }}>Sent to {email}</p>
                        <div className="form-group">
                            <label>Enter 5-digit OTP</label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                                maxLength={5}
                                placeholder="12345"
                                style={{ letterSpacing: '0.5rem', textAlign: 'center', fontSize: '1.5rem' }}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthModal;
