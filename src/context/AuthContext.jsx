import React, { createContext, useState, useContext, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // Configure axios to send cookies with every request
    axios.defaults.withCredentials = true

    useEffect(() => {
        fetchUser()
    }, [])

    const fetchUser = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/users/me`)
            setUser(response.data.user)
        } catch (error) {
            // User not authenticated or token expired
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/auth/logout`)
        } catch (error) {
            console.error('Logout error:', error)
        } finally {
            setUser(null)
        }
    }

    const selectStore = async (storeId) => {
        try {
            const response = await axios.put(
                `${import.meta.env.VITE_API_URL}/users/select-store`,
                { store_id: storeId }
            )
            // Refresh user data
            await fetchUser()
            return response.data
        } catch (error) {
            console.error('Failed to select store:', error)
            throw error
        }
    }

    const updateUser = (userData) => {
        setUser(userData)
    }

    const value = {
        user,
        loading,
        logout,
        selectStore,
        updateUser,
        fetchUser,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        hasSelectedStore: !!user?.selected_store_id
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
