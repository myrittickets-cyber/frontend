import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import BottomNav from './components/BottomNav'
import CartSidebar from './components/CartSidebar'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Lazy Load Pages for Performance
const Home = lazy(() => import('./pages/Home'))
const Tests = lazy(() => import('./pages/Tests'))
const Packages = lazy(() => import('./pages/Packages'))
const Checkout = lazy(() => import('./pages/Checkout'))
const MyBookings = lazy(() => import('./pages/MyBookings'))
const Contact = lazy(() => import('./pages/Contact'))

// Loading Fallback Component
const PageLoader = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '60vh',
    width: '100%'
  }}>
    <div className="spinner" style={{
      width: '40px',
      height: '40px',
      border: '4px solid #f3f3f3',
      borderTop: '4px solid #e87c46',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }}></div>
    <style>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
)

function AppContent() {
  // UI Protection
  React.useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault()
      return false
    }

    const handleKeyDown = (e) => {
      // Prevent F12, Ctrl+Shift+I, Ctrl+Shift+J (DevTools)
      if (e.keyCode === 123 || (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74))) {
        e.preventDefault()
        return false
      }
      // Prevent Ctrl+U (View Source)
      if (e.ctrlKey && e.keyCode === 85) {
        e.preventDefault()
        return false
      }
      // Prevent Ctrl+S (Save Page)
      if (e.ctrlKey && e.keyCode === 83) {
        e.preventDefault()
        return false
      }
      // Prevent Ctrl+C (Copy) is usually annoying, but requested "protection"
      // Let's rely on user-select-none mostly, but if they hit Ctrl+C, it just won't copy selection.
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <>
      <Header />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tests" element={<Tests />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Suspense>
      <Footer />
      <BottomNav />
      <CartSidebar />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="app-root">
          <AppContent />
        </div>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
