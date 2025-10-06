'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

interface SocketContextType {
  socket: Socket | null
  connected: boolean
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      const newSocket = io(process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000', {
        transports: ['websocket'],
        timeout: 20000,
      })

      newSocket.on('connect', () => {
        console.log('Socket connected')
        setConnected(true)
        
        // Join user's room
        newSocket.emit('join-room', user.id)
      })

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected')
        setConnected(false)
      })

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error)
        setConnected(false)
      })

      // Event notifications
      newSocket.on('new-event', (data) => {
        if (user.role === 'student') {
          toast.success(`New event: ${data.event.title}`, {
            duration: 5000,
          })
        }
      })

      newSocket.on('new-notice', (data) => {
        toast.info(`New notice: ${data.notice.title}`, {
          duration: 5000,
        })
      })

      newSocket.on('new-resource', (data) => {
        if (user.role === 'student') {
          toast.success(`New resource: ${data.resource.title}`, {
            duration: 5000,
          })
        }
      })

      newSocket.on('new-registration', (data) => {
        if (user.role === 'admin') {
          toast.info(data.message, {
            duration: 4000,
          })
        }
      })

      newSocket.on('new-feedback', (data) => {
        if (user.role === 'admin') {
          toast.info(data.message, {
            duration: 4000,
          })
        }
      })

      newSocket.on('badge-earned', (data) => {
        toast.success(`🎉 ${data.message}`, {
          duration: 6000,
        })
      })

      newSocket.on('new-notification', (data) => {
        toast.info(data.message, {
          duration: 4000,
        })
      })

      setSocket(newSocket)

      return () => {
        newSocket.close()
      }
    } else {
      // Disconnect socket when user logs out
      if (socket) {
        socket.close()
        setSocket(null)
        setConnected(false)
      }
    }
  }, [user])

  const value = {
    socket,
    connected,
  }

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}
