import React, { createContext, useState, useContext, useEffect } from 'react'

const CartContext = createContext()

export const useCart = () => {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error('useCart must be used within CartProvider')
    }
    return context
}

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        try {
            const savedCart = localStorage.getItem('cart')
            return savedCart ? JSON.parse(savedCart) : []
        } catch (error) {
            console.error('Failed to parse cart:', error)
            return []
        }
    })
    const [isOpen, setIsOpen] = useState(false)

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart))
    }, [cart])

    const addToCart = (item) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(
                i => i.id === item.id && i.type === item.type && i.deliveryMode === item.deliveryMode
            )

            if (existingItem) {
                return prevCart.map(i =>
                    i.id === item.id && i.type === item.type && i.deliveryMode === item.deliveryMode
                        ? { ...i, qty: (i.qty || 1) + 1 }
                        : i
                )
            }

            return [...prevCart, { ...item, qty: 1 }]
        })
        // setIsOpen(true) - Removed auto-open
    }

    const removeFromCart = (itemId, itemType, deliveryMode) => {
        setCart(prevCart => prevCart.filter(
            item => !(item.id === itemId && item.type === itemType && item.deliveryMode === deliveryMode)
        ))
    }

    const updateQuantity = (itemId, itemType, deliveryMode, qty) => {
        if (qty <= 0) {
            removeFromCart(itemId, itemType, deliveryMode)
            return
        }

        setCart(prevCart => prevCart.map(item =>
            item.id === itemId && item.type === itemType && item.deliveryMode === deliveryMode
                ? { ...item, qty }
                : item
        ))
    }

    const clearCart = () => {
        setCart([])
    }

    const getTotal = () => {
        return cart.reduce((total, item) => {
            return total + (item.price * (item.qty || 1))
        }, 0)
    }

    const getItemCount = () => {
        return cart.reduce((count, item) => count + (item.qty || 1), 0)
    }

    const openCart = () => setIsOpen(true)
    const closeCart = () => setIsOpen(false)

    const value = {
        cart,
        isOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotal,
        getItemCount,
        openCart,
        closeCart
    }

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
