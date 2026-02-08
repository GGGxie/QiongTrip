import { useState, useCallback } from 'react'
import { chatApi } from '../services/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || loading) return

      setError(null)
      const userMessage: Message = { role: 'user', content: text }
      setMessages((prev) => [...prev, userMessage])
      setLoading(true)

      try {
        const response = await chatApi.send({
          message: text,
          session_id: sessionId,
          history: messages,
        })

        setSessionId(response.session_id)
        const assistantMessage: Message = {
          role: 'assistant',
          content: response.reply,
        }
        setMessages((prev) => [...prev, assistantMessage])
      } catch (err) {
        console.error('Chat error:', err)
        setError('发送消息失败，请稍后再试')
        const errorMessage: Message = {
          role: 'assistant',
          content: '抱歉，服务暂时不可用，请稍后再试。',
        }
        setMessages((prev) => [...prev, errorMessage])
      } finally {
        setLoading(false)
      }
    },
    [messages, sessionId, loading]
  )

  const clearMessages = useCallback(() => {
    setMessages([])
    setSessionId('')
    setError(null)
  }, [])

  return {
    messages,
    loading,
    error,
    sessionId,
    sendMessage,
    clearMessages,
  }
}
