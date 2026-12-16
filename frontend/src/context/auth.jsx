import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bdsez-user'))
    } catch {
      return null
    }
  })
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('bdsez-token')))

  useEffect(() => {
    const token = localStorage.getItem('bdsez-token')
    if (!token) {
      setChecking(false)
      return
    }
    api('/auth/me')
      .then((payload) => {
        setUser(payload.user)
        localStorage.setItem('bdsez-user', JSON.stringify(payload.user))
      })
      .catch(() => {
        localStorage.removeItem('bdsez-token')
        localStorage.removeItem('bdsez-user')
        setUser(null)
      })
      .finally(() => setChecking(false))
  }, [])

  const value = useMemo(() => ({
    user,
    checking,
    async login(email, password) {
      const result = await api('/auth/login', { method: 'POST', body: { email, password } })
      localStorage.setItem('bdsez-token', result.token)
      localStorage.setItem('bdsez-user', JSON.stringify(result.user))
      setUser(result.user)
      return result.user
    },
    logout() {
      localStorage.removeItem('bdsez-token')
      localStorage.removeItem('bdsez-user')
      setUser(null)
    },
  }), [user, checking])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
