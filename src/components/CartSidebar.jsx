import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import LoginModal from './LoginModal'
import axios from 'axios'

export default function CartSidebar() {
    const navigate = useNavigate()
    const { cart, isOpen, closeCart, removeFromCart, updateQuantity, getTotal, clearCart, getItemCount } = useCart()
    const { user, isAuthenticated } = useAuth()
    const [deliveryOption, setDeliveryOption] = useState('home')
    const [selectedStore, setSelectedStore] = useState('')
    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(false)
    const [loginModalOpen, setLoginModalOpen] = useState(false)
    const [showCheckoutForm, setShowCheckoutForm] = useState(false)
    const [showInvoice, setShowInvoice] = useState(false)
    const [bookingData, setBookingData] = useState(null)

    // User details form
    const [userDetails, setUserDetails] = useState({
        name: '',
        mobile: '',
        address: '',
        city: '',
        pincode: '',
        state: ''
    })

    // Configure axios for cookies
    axios.defaults.withCredentials = true

    React.useEffect(() => {
        if (isOpen) {
            fetchStores()
            // Pre-fill user details if available
            if (user) {
                setUserDetails(prev => ({
                    ...prev,
                    name: user.name || '',
                    mobile: user.mobile || '',
                    address: user.address || '',
                    city: user.city || '',
                    pincode: user.pincode || '',
                    state: user.state || ''
                }))
            }
        }
    }, [isOpen, user])

    const fetchStores = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/stores`)
            setStores(response.data)
        } catch (error) {
            console.error('Failed to fetch stores:', error)
        }
    }

    const handleProceedToCheckout = () => {
        if (!isAuthenticated) {
            setLoginModalOpen(true)
            return
        }

        if (cart.length === 0) {
            alert('Your cart is empty')
            return
        }

        // Navigate to checkout page
        closeCart()
        navigate('/checkout')
    }

    const handleCompleteBooking = async (e) => {
        e.preventDefault()

        if (deliveryOption === 'store' && !selectedStore) {
            alert('Please select a store')
            return
        }

        // Validate user details
        if (!userDetails.name || !userDetails.mobile || !userDetails.pincode) {
            alert('Please fill in all required fields (Name, Mobile, Pincode)')
            return
        }

        setLoading(true)

        try {
            // Create booking with user details
            const orderResponse = await axios.post(
                `${import.meta.env.VITE_API_URL}/bookings/create-dummy-order`,
                {
                    items: cart.map(item => ({
                        type: item.type,
                        id: item.id,
                        qty: item.qty || 1,
                        name: item.name,
                        price: item.price
                    })),
                    delivery_option: deliveryOption,
                    store_id: deliveryOption === 'store' ? selectedStore : null,
                    user_details: userDetails
                }
            )

            if (orderResponse.data.ok) {
                // Store booking data for invoice
                setBookingData({
                    bookingId: orderResponse.data.bookingId,
                    amount: orderResponse.data.amount,
                    items: cart,
                    userDetails: userDetails,
                    deliveryOption: deliveryOption,
                    store: stores.find(s => s.id == selectedStore),
                    date: new Date().toLocaleString('en-IN')
                })

                setShowCheckoutForm(false)
                setShowInvoice(true)
            }
        } catch (error) {
            console.error('Checkout failed:', error)
            alert('Checkout failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handlePrintInvoice = () => {
        window.print()
    }

    const handleFinishBooking = () => {
        clearCart()
        setShowInvoice(false)
        closeCart()
        navigate('/bookings')
    }

    if (!isOpen) return null

    // Invoice View
    if (showInvoice && bookingData) {
        return (
            <>
                <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => { }} />
                <div className={`cart-sidebar ${isOpen ? 'open' : ''}`} style={{ width: '600px' }}>
                    <div className="cart-header">
                        <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Booking Confirmed! 🎉</h2>
                        <button className="close-btn" onClick={handleFinishBooking}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    <div className="cart-body" id="invoice-content">
                        {/* Invoice Header */}
                        <div style={{ textAlign: 'center', marginBottom: '24px', padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderRadius: '12px' }}>
                            <h1 style={{ fontSize: '28px', fontWeight: '800', margin: '0 0 8px 0' }}>RMC+ Diagnostics</h1>
                            <p style={{ margin: 0, opacity: 0.9 }}>Your Health, Our Priority</p>
                        </div>

                        {/* Booking Details */}
                        <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <p style={{ fontSize: '12px', color: '#666', margin: '0 0 4px 0' }}>Booking ID</p>
                                    <p style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>#{bookingData.bookingId}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', color: '#666', margin: '0 0 4px 0' }}>Date & Time</p>
                                    <p style={{ fontSize: '14px', margin: 0 }}>{bookingData.date}</p>
                                </div>
                            </div>
                        </div>

                        {/* Customer Details */}
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#1f4179' }}>Customer Details</h3>
                            <div style={{ background: 'white', border: '1px solid #e5e5e5', borderRadius: '8px', padding: '16px' }}>
                                <p style={{ margin: '0 0 8px 0' }}><strong>Name:</strong> {bookingData.userDetails.name}</p>
                                <p style={{ margin: '0 0 8px 0' }}><strong>Mobile:</strong> {bookingData.userDetails.mobile}</p>
                                <p style={{ margin: '0 0 8px 0' }}><strong>Address:</strong> {bookingData.userDetails.address}</p>
                                <p style={{ margin: '0 0 8px 0' }}><strong>City:</strong> {bookingData.userDetails.city}</p>
                                <p style={{ margin: '0 0 8px 0' }}><strong>Pincode:</strong> {bookingData.userDetails.pincode}</p>
                                <p style={{ margin: 0 }}><strong>State:</strong> {bookingData.userDetails.state}</p>
                            </div>
                        </div>

                        {/* Delivery Details */}
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#1f4179' }}>Delivery Details</h3>
                            <div style={{ background: 'white', border: '1px solid #e5e5e5', borderRadius: '8px', padding: '16px' }}>
                                <p style={{ margin: 0 }}>
                                    <strong>Method:</strong> {bookingData.deliveryOption === 'home' ? '🏠 Home Collection' : '🏢 Store Visit'}
                                </p>
                                {bookingData.store && (
                                    <p style={{ margin: '8px 0 0 0' }}>
                                        <strong>Store:</strong> {bookingData.store.city} - {bookingData.store.pincode}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Items Table */}
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#1f4179' }}>Items</h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}>Item</th>
                                        <th style={{ padding: '12px', textAlign: 'center', fontSize: '14px' }}>Qty</th>
                                        <th style={{ padding: '12px', textAlign: 'right', fontSize: '14px' }}>Price</th>
                                        <th style={{ padding: '12px', textAlign: 'right', fontSize: '14px' }}>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookingData.items.map((item, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #dee2e6' }}>
                                            <td style={{ padding: '12px', fontSize: '14px' }}>
                                                <div>{item.name}</div>
                                                <div style={{ fontSize: '12px', color: '#666' }}>
                                                    {item.type === 'test' ? 'Test' : 'Package'}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center', fontSize: '14px' }}>{item.qty}</td>
                                            <td style={{ padding: '12px', textAlign: 'right', fontSize: '14px' }}>₹{parseFloat(item.price).toFixed(2)}</td>
                                            <td style={{ padding: '12px', textAlign: 'right', fontSize: '14px', fontWeight: '600' }}>
                                                ₹{(parseFloat(item.price) * item.qty).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr style={{ background: '#f8f9fa', fontWeight: '700' }}>
                                        <td colSpan="3" style={{ padding: '16px', textAlign: 'right', fontSize: '16px' }}>Total Amount:</td>
                                        <td style={{ padding: '16px', textAlign: 'right', fontSize: '18px', color: '#ee7237' }}>
                                            ₹{bookingData.amount.toFixed(2)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        {/* Payment Status */}
                        <div style={{ background: '#d4edda', border: '1px solid #c3e6cb', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
                            <p style={{ margin: 0, color: '#155724', fontWeight: '600' }}>✓ Payment Completed</p>
                            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#155724' }}>Your booking has been confirmed and payment received.</p>
                        </div>

                        {/* Footer Note */}
                        <div style={{ textAlign: 'center', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                            <p style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>Thank you for choosing RMC+ Diagnostics!</p>
                            <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
                                You will receive your reports within 24-48 hours. Check "My Bookings" for updates.
                            </p>
                        </div>
                    </div>

                    <div className="cart-footer">
                        <button className="btn btn-outline" onClick={handlePrintInvoice} style={{ flex: 1 }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '8px' }}>
                                <polyline points="6 9 6 2 18 2 18 9" />
                                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                <rect x="6" y="14" width="12" height="8" />
                            </svg>
                            Print Invoice
                        </button>
                        <button className="btn btn-primary" onClick={handleFinishBooking} style={{ flex: 1 }}>
                            View My Bookings
                        </button>
                    </div>
                </div>
            </>
        )
    }

    // Checkout Form View
    if (showCheckoutForm) {
        return (
            <>
                <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => setShowCheckoutForm(false)} />
                <div className={`cart-sidebar ${isOpen ? 'open' : ''}`} style={{ width: '500px' }}>
                    <div className="cart-header">
                        <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Checkout</h2>
                        <button className="close-btn" onClick={() => setShowCheckoutForm(false)}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleCompleteBooking}>
                        <div className="cart-body">
                            {/* User Details Form */}
                            <div style={{ marginBottom: '24px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Personal Details</h3>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                        Full Name <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={userDetails.name}
                                        onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
                                        required
                                        placeholder="Enter your full name"
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            border: '1px solid #e5e5e5',
                                            borderRadius: '8px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                        Mobile Number <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        value={userDetails.mobile}
                                        onChange={(e) => setUserDetails({ ...userDetails, mobile: e.target.value })}
                                        required
                                        placeholder="10-digit mobile number"
                                        pattern="[0-9]{10}"
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            border: '1px solid #e5e5e5',
                                            borderRadius: '8px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                        Address
                                    </label>
                                    <textarea
                                        value={userDetails.address}
                                        onChange={(e) => setUserDetails({ ...userDetails, address: e.target.value })}
                                        placeholder="House No., Street, Area"
                                        rows="2"
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            border: '1px solid #e5e5e5',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            resize: 'vertical'
                                        }}
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                            City
                                        </label>
                                        <input
                                            type="text"
                                            value={userDetails.city}
                                            onChange={(e) => setUserDetails({ ...userDetails, city: e.target.value })}
                                            placeholder="City"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e5e5e5',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                            Pincode <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={userDetails.pincode}
                                            onChange={(e) => setUserDetails({ ...userDetails, pincode: e.target.value })}
                                            required
                                            placeholder="6-digit pincode"
                                            pattern="[0-9]{6}"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e5e5e5',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        value={userDetails.state}
                                        onChange={(e) => setUserDetails({ ...userDetails, state: e.target.value })}
                                        placeholder="State"
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            border: '1px solid #e5e5e5',
                                            borderRadius: '8px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Delivery Options */}
                            <div style={{ marginBottom: '24px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Delivery Method</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <label style={{
                                        padding: '16px',
                                        border: `2px solid ${deliveryOption === 'home' ? '#ee7237' : '#e5e5e5'}`,
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        background: deliveryOption === 'home' ? '#fff5f0' : 'white'
                                    }}>
                                        <input
                                            type="radio"
                                            name="delivery"
                                            value="home"
                                            checked={deliveryOption === 'home'}
                                            onChange={(e) => setDeliveryOption(e.target.value)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        🏠 Home Collection
                                    </label>
                                    <label style={{
                                        padding: '16px',
                                        border: `2px solid ${deliveryOption === 'store' ? '#ee7237' : '#e5e5e5'}`,
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        background: deliveryOption === 'store' ? '#fff5f0' : 'white'
                                    }}>
                                        <input
                                            type="radio"
                                            name="delivery"
                                            value="store"
                                            checked={deliveryOption === 'store'}
                                            onChange={(e) => setDeliveryOption(e.target.value)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        🏢 Visit Store
                                    </label>
                                </div>

                                {deliveryOption === 'store' && (
                                    <div style={{ marginTop: '12px' }}>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                            Select Store <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <select
                                            value={selectedStore}
                                            onChange={(e) => setSelectedStore(e.target.value)}
                                            required={deliveryOption === 'store'}
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e5e5e5',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        >
                                            <option value="">Choose a store...</option>
                                            {stores.map(store => (
                                                <option key={store.id} value={store.id}>
                                                    {store.city} - {store.pincode}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Order Summary */}
                            <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px' }}>Order Summary</h3>
                                {cart.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                        <span>{item.name} x{item.qty}</span>
                                        <span>₹{(parseFloat(item.price) * item.qty).toFixed(2)}</span>
                                    </div>
                                ))}
                                <div style={{ borderTop: '2px solid #dee2e6', marginTop: '12px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '700' }}>
                                    <span>Total:</span>
                                    <span style={{ color: '#ee7237' }}>₹{getTotal().toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="cart-footer">
                            <button type="button" className="btn btn-outline" onClick={() => setShowCheckoutForm(false)} style={{ flex: 1 }}>
                                Back to Cart
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                                {loading ? 'Processing...' : 'Complete Booking'}
                            </button>
                        </div>
                    </form>
                </div>
            </>
        )
    }

    // Cart View (Default)
    return (
        <>
            <LoginModal isOpen={loginModalOpen} onClose={() => setLoginModalOpen(false)} />
            <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={closeCart} />
            <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
                {/* Header */}
                <div className="cart-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="9" cy="21" r="1" />
                            <circle cx="20" cy="21" r="1" />
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>
                        <h2 style={{ fontSize: '20px', fontWeight: '700' }}>My Cart <span style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>({getItemCount()} items)</span></h2>
                    </div>
                    <button className="close-btn" onClick={closeCart}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <div className="cart-body">
                    {cart.length === 0 ? (
                        <div className="empty-state">
                            <div className="icon" style={{ fontSize: '48px', marginBottom: '16px' }}>🛒</div>
                            <h3>Your cart is empty</h3>
                            <p>Add some tests or packages to get started</p>
                            <button className="btn btn-primary" onClick={closeCart} style={{ marginTop: '24px' }}>
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Cart Items */}
                            <div className="cart-items-list">
                                {cart.map((item) => (
                                    <div key={`${item.type}-${item.id}`} className="cart-item-card">
                                        <div className="item-icon">
                                            {item.type === 'test' ? (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M10 2v7.31" />
                                                    <path d="M14 2v7.31" />
                                                    <path d="M8.5 2h7" />
                                                    <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
                                                </svg>
                                            ) : (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                                                </svg>
                                            )}
                                        </div>

                                        <div className="item-details">
                                            <h4>{item.name}</h4>
                                            <p className="item-type">{item.type === 'test' ? 'Diagnostic Test' : 'Health Package'}</p>
                                            <div className="item-price">₹{parseFloat(item.price).toFixed(0)}</div>
                                        </div>

                                        <div className="item-actions">
                                            <div className="qty-control">
                                                <button onClick={() => updateQuantity(item.id, item.type, item.qty - 1)}>-</button>
                                                <span>{item.qty}</span>
                                                <button onClick={() => updateQuantity(item.id, item.type, item.qty + 1)}>+</button>
                                            </div>
                                            <button className="remove-btn" onClick={() => removeFromCart(item.id, item.type)}>
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <polyline points="3 6 5 6 21 6" />
                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div className="bill-details">
                            <div className="bill-row">
                                <span>Subtotal</span>
                                <span>₹{getTotal().toFixed(2)}</span>
                            </div>
                            <div className="bill-row total">
                                <span>Total Amount</span>
                                <span>₹{getTotal().toFixed(2)}</span>
                            </div>
                        </div>
                        <button
                            className="checkout-btn"
                            onClick={handleProceedToCheckout}
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="spinner-sm"></span>
                            ) : (
                                <>
                                    Proceed to Checkout
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                        <polyline points="12 5 19 12 12 19" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </>
    )
}
