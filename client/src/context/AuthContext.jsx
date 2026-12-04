import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('token') || null,
  )

  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    })

    const { access_token, user } = response.data

    localStorage.setItem('token', access_token)
    localStorage.setItem('user', JSON.stringify(user))

    setToken(access_token)
    setUser(user)

    return user
  }

  const register = async (name, email, password, phone) => {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      phone,
    })

    const { access_token, user } = response.data

    localStorage.setItem('token', access_token)
    localStorage.setItem('user', JSON.stringify(user))

    setToken(access_token)
    setUser(user)

    return user
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, isAuthenticated: !!token }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}