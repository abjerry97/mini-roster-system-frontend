"use client"
import { useState, createContext, useContext, ReactNode } from 'react'
import { User, UserRole } from '../types'
interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  signIn: (email: string, password: string, role: UserRole) => Promise<void>
  signOut: () => void
}
const AuthContext = createContext<AuthContextType | undefined>(undefined)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const signIn = async (email: string, password: string, role: UserRole) => { 
    await new Promise((resolve) => setTimeout(resolve, 1000)) 
    const mockUser: User = {
      id: role === 'ADMIN' ? '6' : '1',
      name: role === 'ADMIN' ? 'Admin User' : 'Sarah Johnson',
      email,
      role,
    }
    setUser(mockUser)
  }
  const signOut = () => {
    setUser(null)
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
