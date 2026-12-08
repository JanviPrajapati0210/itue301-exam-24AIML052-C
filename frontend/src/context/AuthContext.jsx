import React, { createContext, useCallback, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const login = useCallback(({ user, token }) => {
    setSession({ user, token, role: user.role })
  }, [])
  const logout = useCallback(() => setSession(null), [])

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      token: session?.token ?? null,
      role: session?.role ?? null,
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
