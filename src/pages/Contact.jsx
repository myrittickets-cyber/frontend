import React from 'react'

export default function Contact() {
    return (
        <div className="page">
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ marginBottom: '16px' }}>Contact Us</h1>
                <p style={{ color: 'var(--text-light)', marginBottom: '32px' }}>
                    Get in touch with RMC+ Diagnostics
                </p>

                <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                    <div className="card">
                        <div style={{ fontSize: '32px', marginBottom: '12px' }}>📞</div>
                        <h3>Phone</h3>
                        <p style={{ color: 'var(--text-light)' }}>+91 1800 123 4567</p>
                        <p style={{ fontSize: '13px', color: 'var(--text-light)' }}>Mon-Sat: 9 AM - 6 PM</p>
                    </div>

                    <div className="card">
                        <div style={{ fontSize: '32px', marginBottom: '12px' }}>📧</div>
                        <h3>Email</h3>
                        <p style={{ color: 'var(--text-light)' }}>support@rmcplus.com</p>
                        <p style={{ fontSize: '13px', color: 'var(--text-light)' }}>We'll respond within 24 hours</p>
                    </div>

                    <div className="card">
                        <div style={{ fontSize: '32px', marginBottom: '12px' }}>💬</div>
                        <h3>WhatsApp</h3>
                        <p style={{ color: 'var(--text-light)' }}>+91 98765 43210</p>
                        <p style={{ fontSize: '13px', color: 'var(--text-light)' }}>Quick support available</p>
                    </div>
                </div>

                <div className="card" style={{ marginTop: '24px', padding: '32px' }}>
                    <h2 style={{ marginBottom: '24px' }}>Send us a Message</h2>
                    <form>
                        <div className="form-group">
                            <label>Name</label>
                            <input type="text" placeholder="Your name" required />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" placeholder="your.email@example.com" required />
                        </div>

                        <div className="form-group">
                            <label>Subject</label>
                            <input type="text" placeholder="How can we help?" required />
                        </div>

                        <div className="form-group">
                            <label>Message</label>
                            <textarea rows="5" placeholder="Your message..." required></textarea>
                        </div>

                        <button type="submit" className="btn btn-primary">
                            Send Message
                        </button>
                    </form>
                </div>

                <div style={{ marginTop: '32px', padding: '24px', background: '#f9f9f9', borderRadius: '12px' }}>
                    <h3 style={{ marginBottom: '16px' }}>Visit Our Stores</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div>
                            <strong>Chennai</strong><br />
                            <span style={{ color: 'var(--text-light)' }}>123 Anna Salai, Chennai - 600001</span>
                        </div>
                        <div>
                            <strong>Bangalore</strong><br />
                            <span style={{ color: 'var(--text-light)' }}>456 MG Road, Bangalore - 560001</span>
                        </div>
                        <div>
                            <strong>Mumbai</strong><br />
                            <span style={{ color: 'var(--text-light)' }}>789 Marine Drive, Mumbai - 400001</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
