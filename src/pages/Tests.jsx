import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useCart } from '../context/CartContext'

export default function Tests() {
    const [allTests, setAllTests] = useState([])
    const [displayTests, setDisplayTests] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [toasts, setToasts] = useState([])
    const { addToCart, openCart } = useCart()
    const [showMobileFilter, setShowMobileFilter] = useState(false)

    // Delivery Selection Modal State
    const [deliveryModalOpen, setDeliveryModalOpen] = useState(false)
    const [selectedProductForDelivery, setSelectedProductForDelivery] = useState(null)

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 9

    // Filter States
    const [sort, setSort] = useState('relevance')
    const [homeCollectionOnly, setHomeCollectionOnly] = useState(false)
    const [selectedCategories, setSelectedCategories] = useState({
        'Blood Tests': true,
        'Organ Function': false,
        'Vitamin Tests': false,
        'Hormone Tests': false
    })
    const [priceRange, setPriceRange] = useState('all')

    useEffect(() => {
        fetchTests()
    }, [search])

    useEffect(() => {
        if (allTests.length > 0) {
            applyFilters()
        }
    }, [sort, homeCollectionOnly, priceRange, selectedCategories, allTests])

    const fetchTests = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/tests`, {
                params: { search }
            })
            setAllTests(response.data)
        } catch (error) {
            console.error('Failed to fetch tests:', error)
        } finally {
            setLoading(false)
        }
    }

    const applyFilters = () => {
        let result = [...allTests]

        if (homeCollectionOnly) {
            result = result.filter(t => t.delivery_options === 'home' || t.delivery_options === 'both')
        }

        if (priceRange === '0-500') {
            result = result.filter(t => parseFloat(t.price) <= 500)
        } else if (priceRange === '500-1000') {
            result = result.filter(t => parseFloat(t.price) > 500 && parseFloat(t.price) <= 1000)
        } else if (priceRange === '1000+') {
            result = result.filter(t => parseFloat(t.price) > 1000)
        }

        if (sort === 'price_asc') {
            result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
        } else if (sort === 'price_desc') {
            result.sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
        }

        setDisplayTests(result)
        setCurrentPage(1)
    }

    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentItems = displayTests.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(displayTests.length / itemsPerPage)

    const paginate = (pageNumber) => {
        setCurrentPage(pageNumber)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleCategoryChange = (category) => {
        setSelectedCategories(prev => ({
            ...prev,
            [category]: !prev[category]
        }))
    }

    const handleAddToCart = (test) => {
        // Add to cart directly without asking for delivery mode (default to empty or generic)
        processAddToCart(test)
    }

    const processAddToCart = (test, mode) => {
        addToCart({
            id: test.id,
            type: 'test',
            name: test.name,
            price: parseFloat(test.price),
            deliveryMode: mode
        })
        addToast(test.name)
    }

    const addToast = (productName) => {
        const id = Date.now()
        setToasts(prev => [...prev, { id, message: `${productName} added to cart` }])
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, 3000)
    }

    const resetFilters = () => {
        setSort('relevance')
        setHomeCollectionOnly(false)
        setPriceRange('all')
    }

    return (
        <div className="section">
            <div className="toast-container">
                {toasts.map(toast => (
                    <div key={toast.id} className="toast">
                        <div className="toast-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                        </div>
                        <div className="toast-content">
                            <h4>Product Added</h4>
                            <p>{toast.message}</p>
                            <button onClick={() => openCart()} className="view-cart-btn">
                                View Cart
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>



            {showMobileFilter && (
                <div className="mobile-filter-modal">
                    <div className="mobile-filter-header">
                        <button onClick={() => setShowMobileFilter(false)} style={{ background: 'none', border: 'none' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="19" y1="12" x2="5" y2="12" />
                                <polyline points="12 19 5 12 12 5" />
                            </svg>
                        </button>
                        <span className="mobile-filter-title">Filter By</span>
                        <button className="mobile-filter-reset" onClick={resetFilters}>Reset</button>
                    </div>

                    <div className="mobile-filter-section">
                        <h3>Sort by</h3>
                        <label className="mobile-filter-option">
                            <span>Popular</span>
                            <input type="radio" name="mobile-sort" checked={sort === 'relevance'} onChange={() => setSort('relevance')} />
                        </label>
                        <label className="mobile-filter-option">
                            <span>Price: Low to High</span>
                            <input type="radio" name="mobile-sort" checked={sort === 'price_asc'} onChange={() => setSort('price_asc')} />
                        </label>
                        <label className="mobile-filter-option">
                            <span>Price: High to Low</span>
                            <input type="radio" name="mobile-sort" checked={sort === 'price_desc'} onChange={() => setSort('price_desc')} />
                        </label>
                    </div>

                    <div className="mobile-filter-section">
                        <h3>Availability</h3>
                        <label className="mobile-filter-option">
                            <span>Home Collection Available</span>
                            <input type="checkbox" checked={homeCollectionOnly} onChange={(e) => setHomeCollectionOnly(e.target.checked)} />
                        </label>
                    </div>

                    <button className="mobile-apply-btn" onClick={() => setShowMobileFilter(false)}>
                        Apply Filters
                    </button>
                </div>
            )}

            <div className="mobile-only">
                <h1 className="section-title" style={{ marginBottom: '16px' }}>Individual Tests</h1>
                <div className="search-container">
                    <div className="search-input-wrapper">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input type="text" placeholder="Search tests..." value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <button className="filter-btn" onClick={() => setShowMobileFilter(true)}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="4" y1="21" x2="4" y2="14" />
                            <line x1="4" y1="10" x2="4" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="12" />
                            <line x1="12" y1="8" x2="12" y2="3" />
                            <line x1="20" y1="21" x2="20" y2="16" />
                            <line x1="20" y1="12" x2="20" y2="3" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="page-layout">
                <aside className="filter-sidebar desktop-only">
                    <div className="filter-header">Filter By</div>
                    <div className="filter-group">
                        <div className="filter-group-title">
                            Test Category
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="18 15 12 9 6 15" />
                            </svg>
                        </div>
                        {Object.keys(selectedCategories).map(cat => (
                            <label key={cat} className="filter-option">
                                <input type="checkbox" checked={selectedCategories[cat]} onChange={() => handleCategoryChange(cat)} /> {cat}
                            </label>
                        ))}
                    </div>
                    <div className="filter-group">
                        <div className="filter-group-title">
                            Collection Method
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </div>
                        <label className="filter-option">
                            <input type="radio" name="collection" checked={!homeCollectionOnly} onChange={() => setHomeCollectionOnly(false)} /> All
                        </label>
                        <label className="filter-option">
                            <input type="radio" name="collection" checked={homeCollectionOnly} onChange={() => setHomeCollectionOnly(true)} /> Home Collection
                        </label>
                    </div>
                    <div className="filter-group">
                        <div className="filter-group-title">
                            Price Range
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </div>
                        <label className="filter-option">
                            <input type="radio" name="price" checked={priceRange === 'all'} onChange={() => setPriceRange('all')} /> All Prices
                        </label>
                        <label className="filter-option">
                            <input type="radio" name="price" checked={priceRange === '0-500'} onChange={() => setPriceRange('0-500')} /> ₹0 - ₹500
                        </label>
                        <label className="filter-option">
                            <input type="radio" name="price" checked={priceRange === '500-1000'} onChange={() => setPriceRange('500-1000')} /> ₹500 - ₹1000
                        </label>
                        <label className="filter-option">
                            <input type="radio" name="price" checked={priceRange === '1000+'} onChange={() => setPriceRange('1000+')} /> ₹1000+
                        </label>
                    </div>
                    <div className="filter-group">
                        <div className="filter-group-title">Sort By</div>
                        <label className="filter-option">
                            <input type="radio" name="sort" checked={sort === 'relevance'} onChange={() => setSort('relevance')} /> Relevance
                        </label>
                        <label className="filter-option">
                            <input type="radio" name="sort" checked={sort === 'price_asc'} onChange={() => setSort('price_asc')} /> Price: Low to High
                        </label>
                        <label className="filter-option">
                            <input type="radio" name="sort" checked={sort === 'price_desc'} onChange={() => setSort('price_desc')} /> Price: High to Low
                        </label>
                    </div>
                    <button className="apply-btn" onClick={applyFilters}>Apply Filters</button>
                </aside>

                <main>
                    <div className="desktop-only">
                        <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>All Diagnostic Tests</h1>
                        <div className="content-header">
                            <span className="results-count">Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, displayTests.length)} of {displayTests.length} results</span>
                        </div>
                        <div className="search-bar-large">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input type="text" placeholder="Search for tests or conditions..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading"><div className="spinner"></div></div>
                    ) : displayTests.length > 0 ? (
                        <>
                            <div className="product-grid">
                                {currentItems.map(test => (
                                    <div key={test.id} className="product-card">
                                        <div className="product-icon-box desktop-only-hide">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M10 2v7.31" />
                                                <path d="M14 2v7.31" />
                                                <path d="M8.5 2h7" />
                                                <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
                                            </svg>
                                        </div>
                                        <div className="product-content">
                                            <h3 className="product-title">{test.name}</h3>
                                            <div className={`availability-tag ${(test.delivery_options === 'home' || test.delivery_options === 'both') ? 'home' : 'lab'}`}>
                                                {(test.delivery_options === 'home' || test.delivery_options === 'both') ? (
                                                    <>
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                                            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                                        </svg>
                                                        Home Collection
                                                    </>
                                                ) : (
                                                    <>
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                                            <path d="M10 2v7.31" />
                                                            <path d="M14 2v7.31" />
                                                            <path d="M8.5 2h7" />
                                                            <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
                                                        </svg>
                                                        Lab Visit Only
                                                    </>
                                                )}
                                            </div>
                                            <div className="product-price-row mobile-only">
                                                <span className="product-mrp">₹{(parseFloat(test.price) * 1.2).toFixed(0)}</span>
                                                <span className="product-price">₹{parseFloat(test.price).toFixed(0)}</span>
                                            </div>
                                            <div className="card-bottom desktop-only">
                                                <div className="price-block">
                                                    <span className="current-price">₹{parseFloat(test.price).toFixed(0)}</span>
                                                    <span className="original-price">₹{(parseFloat(test.price) * 1.2).toFixed(0)}</span>
                                                </div>
                                                <button className="add-btn-orange" onClick={() => handleAddToCart(test)}>Add</button>
                                            </div>
                                        </div>
                                        <div className="product-action mobile-only">
                                            <button className="add-btn-pill" onClick={() => handleAddToCart(test)}>Add</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {totalPages > 1 && (
                                <div className="pagination desktop-only">
                                    <button className="page-btn" onClick={() => paginate(Math.max(1, currentPage - 1))} disabled={currentPage === 1}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                                    </button>
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => paginate(i + 1)}>{i + 1}</button>
                                    ))}
                                    <button className="page-btn" onClick={() => paginate(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="empty-state">
                            <div className="icon">🔬</div>
                            <h3>No tests found</h3>
                            <p>Try adjusting filters or search</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}
