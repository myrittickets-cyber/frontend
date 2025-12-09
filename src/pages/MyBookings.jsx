import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import './MyBookings.css'
import { Book, Download, FileText, Search, Calendar, ChevronRight } from 'lucide-react'
import html2pdf from 'html2pdf.js'

export default function MyBookings() {
    const { isAuthenticated, loading: authLoading } = useAuth()
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('all') // all, active, completed, cancelled
    const [search, setSearch] = useState('')
    const [dateFilter, setDateFilter] = useState('')
    const navigate = useNavigate()

    axios.defaults.withCredentials = true

    useEffect(() => {
        if (!authLoading) {
            if (isAuthenticated) {
                fetchBookings()
            } else {
                setLoading(false)
            }
        }
    }, [isAuthenticated, authLoading])

    const fetchBookings = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/bookings/my-bookings`)
            setBookings(response.data)
        } catch (error) {
            console.error('Failed to fetch bookings:', error)
        } finally {
            setLoading(false)
        }
    }

    const downloadReport = async (bookingId, fileName) => {
        if (!bookingId) return

        try {
            // Direct download link via API
            const url = `${import.meta.env.VITE_API_URL}/reports/download/${bookingId}`

            // Trigger download in new window/tab 
            // The backend handles serving the file or redirecting
            window.open(url, '_blank')

        } catch (error) {
            console.error('Download failed:', error)
            alert('Failed to download report. Please try again.')
        }
    }

    const handleDownloadSlip = (booking) => {
        const items = typeof booking.items_json === 'string' ? JSON.parse(booking.items_json) : (booking.items_json || []);
        const patient = booking.patient_details ? (typeof booking.patient_details === 'string' ? JSON.parse(booking.patient_details) : booking.patient_details) : {};

        // Construct address from patient details if available, otherwise N/A
        const address = patient.address ? `${patient.address}${patient.city ? `, ${patient.city}` : ''}${patient.pincode ? ` - ${patient.pincode}` : ''}` : 'N/A';
        const isHomeCollection = booking.delivery_option === 'home' || booking.delivery_option === 'home_collection';

        const printWindow = window.open('', '_blank');
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Order Slip - #${booking.id}</title>
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; color: #111; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 30px; }
                    .logo-container { display: flex; align-items: center; gap: 15px; }
                    .logo-container img { height: 70px; width: auto; object-fit: contain; }
                    .company-name { font-size: 26px; font-weight: 800; color: #1e3a8a; line-height: 1.2; }
                    .company-sub { font-size: 13px; color: #666; font-weight: normal; }
                    .slip-title { text-align: right; }
                    .slip-title h2 { margin: 0; font-size: 24px; color: #1e3a8a; text-transform: uppercase; letter-spacing: 1px; }
                    .slip-meta { font-size: 14px; color: #444; margin-top: 5px; font-weight: 500; }
                    
                    .section { margin-bottom: 30px; }
                    .section-header { 
                        background: #f1f5f9; 
                        color: #0f172a; 
                        padding: 10px 15px; 
                        font-weight: 700; 
                        font-size: 15px; 
                        text-transform: uppercase; 
                        border-left: 5px solid #1e3a8a; 
                        margin-bottom: 15px; 
                        letter-spacing: 0.5px;
                    }
                    
                    table.details-table { width: 100%; border-collapse: collapse; }
                    table.details-table td { padding: 8px 10px; vertical-align: top; }
                    .label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; margin-bottom: 4px; display: block; }
                    .value { font-size: 16px; font-weight: 500; color: #000; }

                    table.items-table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; }
                    table.items-table th { background: #f8fafc; text-align: left; padding: 12px; font-size: 12px; text-transform: uppercase; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0; }
                    table.items-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #334155; }
                    table.items-table tr:last-child td { border-bottom: none; }
                    
                    .phlebotomist-box {
                        border: 2px dashed #cbd5e1;
                        background: #f8fafc;
                        padding: 20px;
                        border-radius: 8px;
                    }

                    .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="logo-container">
                        <img src="${window.location.origin}/logo.png" alt="Logo" onerror="this.onerror=null;this.src='https://via.placeholder.com/150x50?text=RMC+'"/>
                    </div>
                    <div class="slip-title">
                        <h2>${isHomeCollection ? 'Home Collection Slip' : 'Lab Visit Slip'}</h2>
                        <div class="slip-meta">Order #${booking.id}</div>
                        <div class="slip-meta">Date: ${new Date().toLocaleDateString()}</div>
                    </div>
                </div>

                <div class="section">
                    <div class="section-header">Patient Information</div>
                    <table class="details-table">
                        <tr>
                            <td style="width: 50%;">
                                <span class="label">Patient Name</span>
                                <div class="value">${booking.user_name || 'N/A'}</div>
                            </td>
                            <td style="width: 50%;">
                                <span class="label">Age / Gender</span>
                                <div class="value">${patient.age || 'N/A'} / ${patient.gender || 'N/A'}</div>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                <span class="label">Primary Contact</span>
                                <div class="value">${patient.mobile || booking.user_mobile || 'N/A'}</div>
                            </td>
                            <td>
                                <span class="label">Alternative Contact</span>
                                <div class="value">N/A</div>
                            </td>
                        </tr>
                        <tr>
                            <td colspan="2">
                                <span class="label">Collection Address</span>
                                <div class="value">${address}</div>
                            </td>
                        </tr>
                    </table>
                </div>

                <div class="section">
                    <div class="section-header">Tests / Packages To Collect</div>
                    <table class="items-table">
                        <thead>
                            <tr>
                                <th style="width: 50px;">#</th>
                                <th>Test / Package Name</th>
                                <th style="width: 150px;">Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.map((item, i) => `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td style="font-weight: 600;">${item.name}</td>
                                    <td><span style="background: #e0f2fe; color: #0284c7; padding: 4px 8px; border-radius: 4px; font-size: 11px; text-transform: uppercase; font-weight: 600;">${item.type || 'Test'}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                ${booking.phlebotomist_name ? `
                <div class="section">
                    <div class="section-header">Assigned Phlebotomist</div>
                    <div class="phlebotomist-box">
                        <table class="details-table">
                            <tr>
                                <td style="width: 33%;">
                                    <span class="label">Phlebotomist Name</span>
                                    <div class="value" style="color: #1e40af; font-weight: 700;">${booking.phlebotomist_name}</div>
                                </td>
                                <td style="width: 33%;">
                                    <span class="label">Mobile Number</span>
                                    <div class="value">${booking.phlebotomist_mobile || 'N/A'}</div>
                                </td>
                                <td style="width: 33%;">
                                    <span class="label">Scheduled Time</span>
                                    <div class="value">${booking.phlebotomist_arrival_time || 'N/A'}</div>
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>
                ` : ''}

                <div class="footer">
                    <p>RMC+ Diagnostics & Pharmacy | Quality Healthcare at your Doorstep</p>
                    <p>This is a computer-generated slip. Signature not required.</p>
                </div>
                
                <script>
                    window.onload = function() { setTimeout(function(){ window.print(); }, 500); }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    }

    // Filter Logic
    const filteredBookings = bookings.filter(booking => {
        // Status Filter
        if (filter !== 'all' && booking.status !== filter) return false

        // Search Filter (ID or Item Name)
        if (search) {
            const searchLower = search.toLowerCase()
            const idMatch = booking.id.toString().includes(searchLower)
            const itemMatch = booking.items_json && booking.items_json.toLowerCase().includes(searchLower)
            if (!idMatch && !itemMatch) return false
        }

        // Date Filter
        if (dateFilter) {
            if (!booking.booking_date.startsWith(dateFilter)) return false
        }

        return true
    })

    if (authLoading) {
        return <div className="loading"><div className="spinner"></div></div>
    }

    if (!isAuthenticated) {
        return (
            <div className="section">
                <div className="container" style={{ textAlign: 'center', padding: '100px 20px', maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '24px', color: 'var(--accent)' }}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    </div>
                    <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Login Required</h2>
                    <p style={{ marginBottom: '32px', color: 'var(--text-light)', lineHeight: '1.6' }}>
                        Please login to view your upcoming appointments and past reports.
                    </p>
                    <button onClick={() => navigate('/')} className="btn btn-primary" style={{ minWidth: '200px', fontSize: '16px' }}>
                        Go to Home to Login
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="my-bookings-page">
            <div className="bookings-container">
                {/* Header Section */}
                <div className="bookings-header">
                    <h1>My Bookings</h1>
                    <div className="header-controls">
                        <div className="search-box">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search by Order ID or Test Name"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="date-filter">
                            <Calendar size={16} />
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                            />
                            {dateFilter && (
                                <button className="clear-date" onClick={() => setDateFilter('')}>×</button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="bookings-controls">
                    <div className="filter-buttons">
                        <button
                            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All Bookings
                        </button>
                        <button
                            className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                            onClick={() => setFilter('pending')}
                        >
                            Pending
                        </button>
                        <button
                            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                            onClick={() => setFilter('completed')}
                        >
                            Completed
                        </button>
                        <button
                            className={`filter-btn ${filter === 'cancelled' ? 'active' : ''}`}
                            onClick={() => setFilter('cancelled')}
                        >
                            Cancelled
                        </button>
                    </div>
                    <div className="results-count">
                        Showing {filteredBookings.length} orders
                    </div>
                </div>

                {/* Bookings List */}
                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : filteredBookings.length > 0 ? (
                    <div className="bookings-list">
                        {filteredBookings.map(booking => (
                            <div key={booking.id} className="booking-card">
                                <div className="booking-card-header">
                                    <div className="booking-info">
                                        <h3>Order #{booking.id}</h3>
                                        <div className="booking-meta">
                                            Booked on {new Date(booking.created_at || booking.booking_date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="status-badge" style={{
                                        background: booking.status === 'completed' ? '#dcfce7' : booking.status === 'cancelled' ? '#fee2e2' : '#fef9c3',
                                        color: booking.status === 'completed' ? '#166534' : booking.status === 'cancelled' ? '#991b1b' : '#854d0e'
                                    }}>
                                        {booking.status}
                                    </div>
                                </div>

                                <div className="booking-details">
                                    <div className="detail-row">
                                        <div className="detail-label">Appointment:</div>
                                        <div className="detail-value">
                                            {new Date(booking.booking_date).toLocaleDateString()} at {booking.booking_time}
                                        </div>
                                    </div>
                                    <div className="detail-row">
                                        <div className="detail-label">Patient:</div>
                                        <div className="detail-value">{booking.user_name}</div>
                                    </div>
                                    <div className="detail-row">
                                        <div className="detail-label">Delivery Mode:</div>
                                        <div className="detail-value" style={{ textTransform: 'capitalize' }}>
                                            {booking.delivery_option === 'home' ? 'Home Collection' : 'Store Visit'}
                                        </div>
                                    </div>

                                    {/* Conditional Details based on Delivery Mode */}
                                    {booking.delivery_option === 'home' ? (
                                        <>
                                            <div className="detail-row">
                                                <div className="detail-label">Phlebotomist:</div>
                                                <div className="detail-value" style={{
                                                    color: booking.phlebotomist_name ? 'inherit' : '#eab308',
                                                    fontWeight: booking.phlebotomist_name ? 'normal' : '500'
                                                }}>
                                                    {booking.phlebotomist_name || 'Waiting for assignment'}
                                                </div>
                                            </div>
                                            {booking.phlebotomist_name && (
                                                <div className="detail-row">
                                                    <div className="detail-label">Expected Arrival:</div>
                                                    <div className="detail-value">{booking.phlebotomist_arrival_time || 'TBD'}</div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="detail-row">
                                            <div className="detail-label">Store Location:</div>
                                            <div className="detail-value">
                                                {booking.store_city || 'Assigned Store'}
                                            </div>
                                        </div>
                                    )}

                                    <div className="detail-row">
                                        <div className="detail-label">Items:</div>
                                        <div className="detail-value">
                                            {(() => {
                                                try {
                                                    const items = typeof booking.items_json === 'string'
                                                        ? JSON.parse(booking.items_json)
                                                        : booking.items_json;
                                                    return items.map(i => i.name).join(', ');
                                                } catch (e) { return 'Items not available'; }
                                            })()}
                                        </div>
                                    </div>
                                    <div className="detail-row">
                                        <div className="detail-label">Total Amount:</div>
                                        <div className="detail-value">₹{booking.price_total}</div>
                                    </div>
                                </div>

                                <div className="booking-card-actions">
                                    <button className="action-btn btn-receipt" onClick={() => handleDownloadSlip(booking)}>
                                        <Download size={16} />
                                        Download Order Slip
                                    </button>

                                    {booking.report_path ? (
                                        <button className="action-btn btn-report" onClick={() => downloadReport(booking.id)}>
                                            <Download size={16} />
                                            Download Report
                                        </button>
                                    ) : (
                                        <button className="action-btn btn-report-disabled" disabled>
                                            <Download size={16} />
                                            Report Pending
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <Book size={48} strokeWidth={1} />
                        </div>
                        <h3>No bookings found</h3>
                        <p>Try adjusting your search or filters to find what you're looking for.</p>
                        <button className="btn btn-primary" onClick={() => navigate('/tests')}>
                            Book a Test
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
