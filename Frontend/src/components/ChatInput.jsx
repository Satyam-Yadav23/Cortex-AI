import { Code2, FileText, Globe, ImageIcon, MessageSquare, Mic, MicOff, Paperclip, Presentation, Send, X, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import sendMessage from '../features/sendMessage'
import { useDispatch, useSelector } from 'react-redux'
import {
  addMessageForConversation,
  setActiveConversation,
  setArtifactsForConversation,
  setIsLoading,
  setLoadingConversationId
} from '../redux/messageSlice.js'
import { createConversation } from '../features/createConversation.js'
import { addConversation, setConvTitle, setSelectConversation } from '../redux/conversation.slice.js'
import { updateConversation } from '../features/updateConversation.js'
import { useRef } from 'react'

const ChatInput = () => {
  const [value, setValue] = useState("")
  const [selectedAgent, setSelectedAgent] = useState("Auto")
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const { selectedConversation } = useSelector(state => state.conversation)
  const { isLoading } = useSelector(state => state.message)
  const [selectedFile, setSelectedFile] = useState(null)
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)
  const recognitionBaseRef = useRef("")

  const fileRef = useRef(null)
  const dispatch = useDispatch()

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if(!SpeechRecognition) return;

    const recognition = new SpeechRecognition()
    recognition.lang = "en-us"
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = ""

      for(let i=0; i<event?.results?.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setValue(`${recognitionBaseRef.current}${transcript}`)
    }
    recognition.onend = () => {
      setListening(false)
    }

    recognitionRef.current = recognition

    return () => {
      recognition.stop()
      recognitionRef.current = null
    }
  }, [])

  const toggleMic = () => {
    if(!recognitionRef.current) {
      alert("Speech recognition is not supported")
      return
    }
    if(listening) {
      recognitionRef.current.stop()
      setListening(false)
    }else{
      const currentValue = value.trimEnd()
      recognitionBaseRef.current = currentValue ? `${currentValue} ` : ""
      recognitionRef.current.start()
      setListening(true)
    }
  }

  const handleSendMessage = async () => {
    const prompt = value.trim()
    if (!prompt || isSending || isLoading) return

    const fileToSend = selectedFile
    const attachment = fileToSend
      ? {
          name: fileToSend.name,
          mimetype: fileToSend.type,
          size: fileToSend.size
        }
      : undefined

    setIsSending(true)
    setErrorMessage("")
    setValue("")

    try {
      dispatch(setIsLoading(true))
      dispatch(setLoadingConversationId(selectedConversation?._id))
      let conversation = selectedConversation
      if (!conversation) {
        conversation = await createConversation()
        if (!conversation?._id) {
          throw new Error("Could not create a conversation.")
        }
        dispatch(setSelectConversation(conversation))
        dispatch(addConversation(conversation))
        dispatch(setActiveConversation(conversation._id))
      }
      dispatch(setLoadingConversationId(conversation._id))

      dispatch(addMessageForConversation({
        conversationId: conversation._id,
        message: {
          _id: `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          role: "user",
          content: prompt,
          attachment
        }
      }))

      if (conversation.title === "New Chat") {
        await updateConversation({ id: conversation._id, title: prompt })
        dispatch(setConvTitle({ conversationId: conversation._id, title: prompt.slice(0, 40) }))
      }

      const formData = new FormData()
      formData.append("prompt", prompt)
      formData.append("conversationId", conversation._id)
      formData.append("agent", selectedAgent.toLowerCase())
      if (fileToSend) {
        formData.append("file", fileToSend)
      }
      setSelectedFile(null)
      if (fileRef.current) fileRef.current.value = ""
      const data = await sendMessage(formData)

      if (!data || typeof data.answer !== "string") {
        throw new Error("The chat service returned an invalid response.")
      }

      setValue("")
      setSelectedFile(null)
      dispatch(setArtifactsForConversation({
        conversationId: conversation._id,
        artifacts: data.artifacts || []
      }))
      dispatch(addMessageForConversation({
        conversationId: conversation._id,
        message: { role: "assistant", content: data.answer, images: data.images }
      }))
    } catch (error) {
      console.error("Failed to send chat message:", error)
      const status = error.response?.status
      const responseMessage =
        typeof error.response?.data === "object"
          ? error.response.data?.message
          : ""

      if (!status || status >= 500) {
        setErrorMessage("The AI service is temporarily unavailable. Please try again.")
      } else if (status === 401 || status === 403) {
        setErrorMessage("Your session is invalid or has expired. Please sign in again.")
      } else {
        setErrorMessage(responseMessage || "Unable to send your message. Please try again.")
      }
      setValue((currentValue) => currentValue.trim() ? currentValue : prompt)
    } finally {
      dispatch(setIsLoading(false))
      setIsSending(false)
    }
  }

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto"
    },
    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat"
    },
    {
      id: "coding",
      icon: Code2,
      label: "Coding"
    },
    {
      id: "pdf",
      icon: FileText,
      label: "PDF"
    },
    {
      id: "ppt",
      icon: Presentation,
      label: "PPT"
    },
    {
      id: "vision",
      icon: ImageIcon,
      label: "vision"
    },
    {
      id: "search",
      icon: Globe,
      label: "Search"
    }
  ]

  return (
    <div className='w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/6 bg-[#0d0f14]'>
      <div className='flex flex-col gap-2 bg-white/3 border border-white/7 rounded-2xl px-4 pt-3.5 pb-3'>

        <div className='flex w-[80%] gap-2 pr-2 flex-wrap'>
            {agents.map((agent) => {
              const isActive = selectedAgent===agent.label
              const Icon = agent.icon
              return (
                <div key={agent.id} onClick={() => setSelectedAgent(agent.label)}
                className={`shrink-0 cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium
                border transition-all ${
                  isActive 
                  ?
                  "bg-linear-to-r from-indigo-500 to-violet-600 text-white border-transparent shadow-[0_1px_8px_rgba(99, 102, 241, .35)]"
                  : "bg-white/3 text-slate-400 border-white/6 hover:bg-white/7"
                }`}>
                  <Icon size={14}
                  className={
                    isActive? "text-white"
                    : "text-slate-500"
                  }/>

                  {agent.label}
                </div>
              )
            })}
        </div>

        {selectedFile && 
          <div className="my-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4
            px-3 py-2">
              {
                selectedFile?.type === "application/pdf" ? <FileText size={16}
                className="text-red-400"
                />:selectedFile?.type.startsWith("image/") && <img src={URL.createObjectURL(selectedFile)} 
                className="h-10 w-10 rounded-xl object-cover mt-3"/>
              }

              <div>
                <p className="text-xs text-white">
                  {selectedFile?.name}
                </p>
                <p className="text-[10px] text-slate-500">
                  {Math.ceil(selectedFile.size)}KB
                </p>
              </div>
              <button className='ml-2' onClick={()=>{setSelectedFile(null); fileRef.current.value=""}}><X size={14} 
              className='text-slate-500 hover:text-white'/></button>
            </div>
          </div>
        }
        <textarea
          placeholder='Ask CortexAI'
          className='w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 
          leading-relaxed scrollbar-none [&::-webkit-scrollbar]:hidden disabled:opacity-50'
          onChange={(e) => setValue(e.target.value)}
          value={value}
          rows={3}
        />
        {errorMessage && (
          <p role="alert" className="text-sm text-red-400">
            {errorMessage}
          </p>
        )}

        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-1'>
            <input type='file' accept='.pdf, image/*' hidden ref={fileRef} onChange={(e)=>{
              const file = e.target.files[0]
              if(file){
                setSelectedFile(file)
              }
            }}/>
            <button className='flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 
            hover:text-slate-400 hover:bg-white/5 border border-transparent hover:border-white/6 
            transition duration-150 bg-transparent cursor-pointer' onClick={()=>fileRef.current.click()}>
              <Paperclip size={16} />
            </button>

            <button 
            onClick={toggleMic}
            className={`flex items-center justify-center w-8 h-8 rounded-lg 
            hover:text-slate-400 hover:bg-white/5 border border-transparent hover:border-white/6 
            transition-all duration-150 cursor-pointer ${listening
              ?
              "bg-red-500 text-white"
              :
              "text-slate-600 hover:bg-white/5"}`}>
              {listening ? <Mic size={16} /> : <MicOff size={16} /> }
            </button>
          </div>

          <button
            type="button"
            disabled={!value.trim() || isSending || isLoading}
            onClick={handleSendMessage}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none cursor-pointer transition-all duration-150 ${
              value.trim() && !isSending && !isLoading
                ? "bg-linear-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white"
                : "bg-white/5 text-slate-600 cursor-not-allowed"
            }`}
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatInput