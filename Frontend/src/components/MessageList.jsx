import { useSelector } from 'react-redux'
import MessageBubble from './MessageBubble'
import LoadingAnimation from "./loadingAnimation"
import { useEffect, useRef } from 'react'

const MessageList = () => {
  const {selectedConversation} = useSelector(state=>state.conversation)
  const {messages, isLoading, loadingConversationId} =
    useSelector(state=>state.message)
  const selectedConversationId = selectedConversation?._id
  const visibleMessages = messages
  const isCurrentConversationLoading =
    isLoading && loadingConversationId === selectedConversationId
  const botomRef = useRef(null)

  useEffect(() => {
    requestAnimationFrame(()=>{
      botomRef?.current.scrollIntoView({
        behavior: "smooth",
        block: "end"
      })
    })
  }, [visibleMessages.length, isCurrentConversationLoading])
  return (
    <div className='flex-1 overflow-y-auto px-6 py-6 space-y-5 
    scrollbar-none [&::-webkit-scrollbar]:hidden'>
      {(!visibleMessages.length && !isCurrentConversationLoading) || !selectedConversation ?(
        <div className='h-full flex flex-col items-center justify-center gap-4 
        text-center'>
          <div className='flex flex-col gap-1.5'>
            <h1 className='text-[20px] font-semibold text-slate-200 tracking-tight'>CortexAI</h1>
            <p className='text-[15px] font-semibold text-slate-400 tracking-tight'>How Can I Help You?</p>
            <p className='text-[13px] text-slate-600 max-w-65 leading-relaxed'>Ask me anything - code, ideas, explanations, or just a quick question.</p>
          </div>
          <div className='flex flex-wrap justify-center gap-2 mt-1'> 
            {["Write a Netflix Clone", "Explain Redis", "Build a Dashboard"].map((s)=>(
              <button key={s} className='text-[12px] text-slate-400 bg-white/4 border border-white/7 px-3
              py-1.5 rounded-lg hover:bg-white/8 hover:text-slate-200 transition-colors duration-150
              cursor-pointer'>
                {s}
              </button>
            ))}
          </div>
        </div>
      ):
      <div className='space-y-5'>
        {visibleMessages.map((msg, i)=>(
          <div key={msg?._id || `${msg?.role}-${i}`}>
            <MessageBubble
              role={msg?.role}
              content={msg?.content}
              images={msg.images || []}
              attachment={msg?.attachment}
            />
          </div>
        ))}
        {isCurrentConversationLoading && <LoadingAnimation/>}
      </div>
      }
      <div ref={botomRef}/>
    </div>
  )
}

export default MessageList