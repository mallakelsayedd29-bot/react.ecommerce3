'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import axios from 'axios'
import { useQueryClient } from '@tanstack/react-query'
import { verifyToken } from '@/api/services'
import type { JwtUser } from '@/types'

interface AuthContextValue {
  token: string | null
  user: JwtUser | null
  userId: string | undefined
  // false until the saved token was read from the browser (the server can not read localStorage)
  isReady: boolean
  // true after the user pressed logout (used so protected pages send him to a clean /login)
  loggedOut: boolean
  saveToken: (newToken: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// the token is a JWT, the user info (id, name, role) is inside its payload
function decodeToken(token: string): JwtUser | null {
  try {
    let payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    payload += '='.repeat((4 - (payload.length % 4)) % 4)
    const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as JwtUser
  } catch {
    return null
  }
}

function getStoredToken(): string | null {
  const saved = localStorage.getItem('token')
  if (!saved) return null
  const decoded = decodeToken(saved)
  const expired = decoded?.exp && decoded.exp * 1000 < Date.now()
  if (!decoded || expired) {
    localStorage.removeItem('token')
    return null
  }
  return saved
}

/* ---- the token lives in localStorage, React subscribes to it with useSyncExternalStore ---- */
const TOKEN_EVENT = 'freshcart:token-change'

function subscribe(callback: () => void) {
  window.addEventListener(TOKEN_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(TOKEN_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

// on the server (and while hydrating) the snapshot is `undefined` = "not read yet"
const getServerSnapshot = (): string | null | undefined => undefined

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const storedToken = useSyncExternalStore<string | null | undefined>(subscribe, getStoredToken, getServerSnapshot)
  const [loggedOut, setLoggedOut] = useState(false)

  const isReady = storedToken !== undefined
  const token = storedToken ?? null

  const user = useMemo(() => (token ? decodeToken(token) : null), [token])

  const saveToken = useCallback((newToken: string) => {
    localStorage.setItem('token', newToken)
    setLoggedOut(false)
    window.dispatchEvent(new Event(TOKEN_EVENT))
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setLoggedOut(true)
    window.dispatchEvent(new Event(TOKEN_EVENT))
    queryClient.clear()
  }, [queryClient])

  // make sure the saved token is still valid when the app opens
  const checked = useRef(false)
  useEffect(() => {
    if (!isReady || checked.current) return
    checked.current = true
    if (!token) return
    verifyToken().catch((error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) logout()
    })
  }, [isReady, token, logout])

  const value: AuthContextValue = {
    token,
    user,
    userId: user?.id,
    isReady,
    loggedOut,
    saveToken,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
