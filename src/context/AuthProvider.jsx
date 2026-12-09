import { useEffect, useMemo, useState } from 'react'
import { authRequest } from '../api/auth'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [connectionError, setConnectionError] = useState('')

  useEffect(() => {
    let active = true
    const loadUser = async () => {
      try {
        let lastError
        for (let attempt = 0; attempt < 4; attempt += 1) {
          try {
            const result = await authRequest('me')
            if (active) setUser(result.user)
            return
          } catch (error) {
            lastError = error
            if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)))
          }
        }
        if (active) setConnectionError(lastError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadUser()
    return () => { active = false }
  }, [])

  const value = useMemo(() => {
    const run = async (endpoint, options) => {
      const result = await authRequest(endpoint, options)
      setConnectionError('')
      if (Object.hasOwn(result || {}, 'user')) setUser(result.user)
      return result
    }
    return {
      user,
      loading,
      connectionError,
      dismissConnectionError: () => setConnectionError(''),
      register: (body) => run('register', { method: 'POST', body }),
      login: (body) => run('login', { method: 'POST', body }),
      logout: async () => {
        await authRequest('logout', { method: 'POST' })
        setConnectionError('')
        setUser(null)
      },
      updateProfile: (body) => run('profile', { method: 'PATCH', body }),
      changePassword: (body) => run('password', { method: 'POST', body }),
    }
  }, [user, loading, connectionError])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
