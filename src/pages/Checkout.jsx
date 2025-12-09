import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import './Checkout.css'
import './Checkout-Success.css'

export default function Checkout() {
    const navigate = useNavigate()
    const { cart, getTotal, clearCart } = useCart()
    const { user, isAuthenticated } = useAuth()
    const [loading, setLoading] = useState(false)
    const [stores, setStores] = useState([])
    const [showSuccess, setShowSuccess] = useState(false)

    const [deliveryOption, setDeliveryOption] = useState('home')
    const [selectedStore, setSelectedStore] = useState('')
    const [bookingDate, setBookingDate] = useState('')
    const [bookingTime, setBookingTime] = useState('')

    const [userDetails, setUserDetails] = useState({
        firstName: '',
        lastName: '',
        gender: '',
        age: '',
        mobile: '',
        alternateMobile: '',
        address: '',
        landmark: '',
        city: '',
        district: '',
        pincode: '',
        state: ''
    })

    axios.defaults.withCredentials = true

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/')
            return
        }

        if (cart.length === 0) {
            navigate('/')
            return
        }

        fetchStores()

        // Pre-fill user details
        if (user) {
            const nameParts = (user.name || '').split(' ')
            const firstName = nameParts[0] || ''
            const lastName = nameParts.slice(1).join(' ') || ''

            setUserDetails({
                firstName: firstName,
                lastName: lastName,
                gender: '',
                age: '',
                mobile: user.mobile || '',
                alternateMobile: '',
                address: user.address || '',
                landmark: '',
                city: user.city || '',
                district: '',
                pincode: user.pincode || '',
                state: user.state || ''
            })
        }
    }, [isAuthenticated, cart, user, navigate])

    const fetchStores = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/stores`)
            setStores(response.data)
        } catch (error) {
            console.error('Failed to fetch stores:', error)
        }
    }

    const handleCompleteBooking = async (e) => {
        e.preventDefault()

        if (deliveryOption === 'store' && !selectedStore) {
            alert('Please select a store')
            return
        }

        if (!userDetails.firstName || !userDetails.lastName || !userDetails.gender || !userDetails.age || !userDetails.mobile || !userDetails.address || !userDetails.landmark || !userDetails.district || !userDetails.pincode) {
            alert('Please fill in all required fields')
            return
        }

        if (!bookingDate || !bookingTime) {
            alert('Please select a preferred date and time')
            return
        }

        setLoading(true)

        try {
            // Process each item as a separate order
            // Using a loop to ensure sequential processing or could use Promise.all for parallel
            let successCount = 0;

            for (const item of cart) {
                const orderData = {
                    items: [{
                        type: item.type,
                        id: item.id,
                        qty: item.qty || 1,
                        name: item.name,
                        price: item.price
                    }],
                    delivery_option: deliveryOption,
                    store_id: deliveryOption === 'store' ? selectedStore : null,
                    booking_date: bookingDate,
                    booking_time: bookingTime,
                    user_details: userDetails
                };

                const orderResponse = await axios.post(
                    `${import.meta.env.VITE_API_URL}/bookings/create-dummy-order`,
                    orderData
                )

                if (orderResponse.data.ok) {
                    successCount++;
                }
            }

            if (successCount === cart.length) {
                // Show success popup
                setShowSuccess(true)

                // Clear cart and redirect after 2.5 seconds
                setTimeout(() => {
                    clearCart()
                    navigate('/bookings')
                }, 2500)
            } else {
                alert(`Partially successful: ${successCount} out of ${cart.length} orders placed. Check bookings.`)
                clearCart()
                navigate('/bookings')
            }
        } catch (error) {
            console.error('Checkout failed:', error)
            alert('Checkout failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    // Checkout Form
    return (
        <>
            {/* Success Popup Modal */}
            {showSuccess && (
                <div className="success-modal-overlay">
                    <div className="success-modal">
                        <div className="success-checkmark">
                            <svg className="checkmark" viewBox="0 0 52 52">
                                <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
                                <path className="checkmark-check" fill="none" strokeLinecap="round" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                            </svg>
                        </div>
                        <h2>Payment Successful!</h2>
                        <p>Your order has been placed</p>
                    </div>
                </div>
            )}

            <div className="page checkout-page">
                <div className="checkout-container">
                    <div className="checkout-header">
                        <h1>Checkout</h1>
                        <p>Complete your booking details</p>
                    </div>

                    <div className="checkout-layout">
                        {/* Left Side - Order Form */}
                        <div className="checkout-form-section">
                            <form onSubmit={handleCompleteBooking}>
                                {/* Personal Details */}
                                <div className="form-section">
                                    <h2>Patient Details</h2>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>First Name <span className="required">*</span></label>
                                            <input
                                                type="text"
                                                value={userDetails.firstName}
                                                onChange={(e) => setUserDetails({ ...userDetails, firstName: e.target.value })}
                                                required
                                                placeholder="First Name"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Last Name <span className="required">*</span></label>
                                            <input
                                                type="text"
                                                value={userDetails.lastName}
                                                onChange={(e) => setUserDetails({ ...userDetails, lastName: e.target.value })}
                                                required
                                                placeholder="Last Name"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Gender <span className="required">*</span></label>
                                            <select
                                                value={userDetails.gender}
                                                onChange={(e) => setUserDetails({ ...userDetails, gender: e.target.value })}
                                                required
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Age <span className="required">*</span></label>
                                            <input
                                                type="number"
                                                value={userDetails.age}
                                                onChange={(e) => setUserDetails({ ...userDetails, age: e.target.value })}
                                                required
                                                min="1"
                                                max="120"
                                                placeholder="Age"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Mobile Number <span className="required">*</span></label>
                                            <input
                                                type="tel"
                                                value={userDetails.mobile}
                                                onChange={(e) => setUserDetails({ ...userDetails, mobile: e.target.value })}
                                                required
                                                placeholder="10-digit mobile"
                                                pattern="[0-9]{10}"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Alternate Mobile (Optional)</label>
                                            <input
                                                type="tel"
                                                value={userDetails.alternateMobile}
                                                onChange={(e) => setUserDetails({ ...userDetails, alternateMobile: e.target.value })}
                                                placeholder="10-digit mobile"
                                                pattern="[0-9]{10}"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Address <span className="required">*</span></label>
                                        <textarea
                                            value={userDetails.address}
                                            onChange={(e) => setUserDetails({ ...userDetails, address: e.target.value })}
                                            required
                                            placeholder="House No., Street, Area"
                                            rows="2"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Landmark <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            value={userDetails.landmark}
                                            onChange={(e) => setUserDetails({ ...userDetails, landmark: e.target.value })}
                                            required
                                            placeholder="Near by landmark"
                                        />
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>District <span className="required">*</span></label>
                                            <select
                                                value={userDetails.district}
                                                onChange={(e) => setUserDetails({ ...userDetails, district: e.target.value })}
                                                required
                                            >
                                                <option value="">Select District</option>
                                                <option value="Chennai">Chennai</option>
                                                <option value="Coimbatore">Coimbatore</option>
                                                <option value="Madurai">Madurai</option>
                                                <option value="Tiruchirappalli">Tiruchirappalli</option>
                                                <option value="Salem">Salem</option>
                                                <option value="Tirunelveli">Tirunelveli</option>
                                                <option value="Erode">Erode</option>
                                                <option value="Vellore">Vellore</option>
                                                <option value="Thoothukudi">Thoothukudi</option>
                                                <option value="Dindigul">Dindigul</option>
                                                <option value="Thanjavur">Thanjavur</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>City</label>
                                            <input
                                                type="text"
                                                value={userDetails.city}
                                                onChange={(e) => setUserDetails({ ...userDetails, city: e.target.value })}
                                                placeholder="City"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Pincode <span className="required">*</span></label>
                                            <input
                                                type="text"
                                                value={userDetails.pincode}
                                                onChange={(e) => setUserDetails({ ...userDetails, pincode: e.target.value })}
                                                required
                                                placeholder="6-digit pincode"
                                                pattern="[0-9]{6}"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>State</label>
                                            <input
                                                type="text"
                                                value={userDetails.state}
                                                onChange={(e) => setUserDetails({ ...userDetails, state: e.target.value })}
                                                placeholder="State"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Appointment Details */}
                                <div className="form-section">
                                    <h2>Appointment Details</h2>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Preferred Date <span className="required">*</span></label>
                                            <input
                                                type="date"
                                                value={bookingDate}
                                                onChange={(e) => setBookingDate(e.target.value)}
                                                required
                                                min={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Preferred Time <span className="required">*</span></label>
                                            <select
                                                value={bookingTime}
                                                onChange={(e) => setBookingTime(e.target.value)}
                                                required
                                            >
                                                <option value="">Select Time Slot</option>
                                                {(() => {
                                                    const slots = [];
                                                    for (let i = 9; i <= 19; i++) {
                                                        const hour = i > 12 ? i - 12 : i;
                                                        const ampm = i >= 12 ? 'PM' : 'AM';
                                                        const timeLabels = [`${hour}:00 ${ampm}`, `${hour}:30 ${ampm}`];
                                                        const timeValues = [`${i.toString().padStart(2, '0')}:00`, `${i.toString().padStart(2, '0')}:30`];

                                                        // Don't add 7:30 PM if 7:00 PM is limit, user said 9:00 to 7:00pm. 
                                                        // 19 is 7PM.

                                                        slots.push(<option key={timeValues[0]} value={timeLabels[0]}>{timeLabels[0]}</option>);
                                                        if (i < 19) {
                                                            slots.push(<option key={timeValues[1]} value={timeLabels[1]}>{timeLabels[1]}</option>);
                                                        }
                                                    }
                                                    return slots;
                                                })()}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Delivery Method */}
                                <div className="form-section">
                                    <h2>Delivery Method</h2>
                                    <div className="delivery-options">
                                        <label className={`delivery-option ${deliveryOption === 'home' ? 'selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name="delivery"
                                                value="home"
                                                checked={deliveryOption === 'home'}
                                                onChange={(e) => setDeliveryOption(e.target.value)}
                                            />
                                            <div className="option-content">
                                                <span className="icon">🏠</span>
                                                <span>Home Collection</span>
                                            </div>
                                        </label>
                                        <label className={`delivery-option ${deliveryOption === 'store' ? 'selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name="delivery"
                                                value="store"
                                                checked={deliveryOption === 'store'}
                                                onChange={(e) => setDeliveryOption(e.target.value)}
                                            />
                                            <div className="option-content">
                                                <span className="icon">🏢</span>
                                                <span>Visit Store</span>
                                            </div>
                                        </label>
                                    </div>

                                    {deliveryOption === 'store' && (
                                        <div className="form-group">
                                            <label>Select Store <span className="required">*</span></label>
                                            <select
                                                value={selectedStore}
                                                onChange={(e) => setSelectedStore(e.target.value)}
                                                required={deliveryOption === 'store'}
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

                                <div className="form-actions">
                                    <button type="button" className="btn btn-outline" onClick={() => navigate('/')}>
                                        Back to Home
                                    </button>
                                    <button type="submit" className="btn btn-primary" disabled={loading}>
                                        {loading ? 'Processing...' : 'Complete Booking'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right Side - Order Summary */}
                        <div className="order-summary-section">
                            <div className="order-summary-card">
                                <h2>Order Summary</h2>

                                <div className="order-items">
                                    {cart.map((item, idx) => (
                                        <div key={idx} className="order-item">
                                            <div className="item-info">
                                                <h4>{item.name}</h4>
                                                <p className="item-type">{item.type === 'test' ? 'Test' : 'Package'}</p>
                                            </div>
                                            <div className="item-pricing">
                                                <span className="qty">x{item.qty}</span>
                                                <span className="price">₹{(parseFloat(item.price) * item.qty).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-total">
                                    <div className="total-row">
                                        <span>Subtotal</span>
                                        <span>₹{getTotal().toFixed(2)}</span>
                                    </div>
                                    <div className="total-row grand-total">
                                        <span>Total Amount</span>
                                        <span>₹{getTotal().toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="order-note">
                                    <p>💡 <strong>Note:</strong> Reports will be available within 24-48 hours after sample collection.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
