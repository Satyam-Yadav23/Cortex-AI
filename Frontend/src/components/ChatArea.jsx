import { useEffect } from 'react'
import Nav from './Nav'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useDispatch, useSelector } from 'react-redux'
import {
  setActiveConversation,
  setArtifactsForConversation,
  setLoadingConversationId,
  setMessagesForConversation
} from '../redux/messageSlice'
import getMessages from '../features/getMessages.js'

const ChatArea = () => {
  const { selectedConversation } = useSelector(state => state.conversation);
  const selectedConversationId = selectedConversation?._id
  const { isLoading, loadingConversationId } = useSelector(state => state.message)
  const dispatch = useDispatch()

  useEffect(() => {
    let isCurrent = true
    dispatch(setActiveConversation(selectedConversationId))

    if (!selectedConversationId) {
      return () => {
        isCurrent = false
      }
    }

    if (isLoading && loadingConversationId === selectedConversationId) {
      return () => {
        isCurrent = false
      }
    }

    const loadMessages = async () => {
      try {
        const data = await getMessages(selectedConversationId)
        if (!isCurrent) return
        const messages = Array.isArray(data) ? data : []
        dispatch(setMessagesForConversation({
          conversationId: selectedConversationId,
          messages
        }))
        const latestArtifactMessage = [...messages].reverse().find(msg=>msg.artifacts && msg.artifacts.length>0)
        dispatch(setArtifactsForConversation({
          conversationId: selectedConversationId,
          artifacts: latestArtifactMessage?.artifacts || []
        }))
      } catch (error) {
        if (!isCurrent) return
        console.error("Failed to load conversation messages:", error)
        dispatch(setMessagesForConversation({ conversationId: selectedConversationId, messages: [] }))
        dispatch(setArtifactsForConversation({ conversationId: selectedConversationId, artifacts: [] }))
      }
    }

    loadMessages()
    return () => {
      isCurrent = false
    }
  }, [dispatch, selectedConversationId, isLoading, loadingConversationId])

  useEffect(() => {
    if (!isLoading || loadingConversationId) return
    if (selectedConversationId) {
      dispatch(setLoadingConversationId(selectedConversationId))
    }
  }, [dispatch, isLoading, loadingConversationId, selectedConversationId])

  return (
    <div className='flex-1 flex flex-col min-w-0'>
        <Nav/>
        <MessageList/>
        <ChatInput/>
    </div>
  )
}

export default ChatArea