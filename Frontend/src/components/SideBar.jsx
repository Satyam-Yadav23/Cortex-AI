import { Coins, LogOut, Menu, MessageSquare, PanelLeftIcon, PanelRight, PenSquare, Plus, User, X } from "lucide-react"
import { useEffect, useState } from 'react'
import { getConversations } from '../features/getConversatons.js'
import { useDispatch, useSelector } from 'react-redux'
import { addConversation, setConversations, setSelectConversation } from '../redux/conversation.slice.js'
import { createConversation } from '../features/createConversation.js'
import logOut from '../features/logOut.js'
import {setUserdata} from "../redux/userSlice.js"
import BillingDrawer from "./BillingDrawer.jsx"

const SideBar = () => {
    const [collapsed, setCollapsed] = useState(false)
    const dispatch = useDispatch()
    const [imageError, setImageError] = useState(false)
    const {conversations, selectedConversation} = useSelector(state => state.conversation)
    const {userData} = useSelector(state => state.user)
    const [showBilling, setShowBilling] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    useEffect(() => {
        let isCurrent = true

        const getConv = async () => {
            if (!userData?._id) {
                dispatch(setConversations([]))
                dispatch(setSelectConversation(null))
                return
            }

            const data = await getConversations()
            if (isCurrent) {
                dispatch(setConversations(Array.isArray(data) ? data : []))
            }
        }

        getConv()
        return () => {
            isCurrent = false
        }
    }, [dispatch, userData?._id])

    const handleCreateConversation = async () => {
        const data = await createConversation()
        if (!data?._id) {
            console.error('Failed to create conversation: the server returned an invalid response.')
            return
        }

        dispatch(addConversation(data))
        dispatch(setSelectConversation(data))
    }

    if(collapsed) {
        return (
            <div className='hidden lg:flex flex-col items-center w-14 h-dvh bg-[#0d0f14] border-r
            border-white/6 py-4 gap-1 shrink-0'>
                <button type="button" aria-label="Expand sidebar" className='flex items-center justify-center w-9 h-9 rounded-xl text-slate-500
                hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent
                border-none cursor-pointer mb-1'
                onClick={() => setCollapsed(false)}>
                    <PanelRight/>
                </button>

                <button type="button" aria-label="Create new chat" className='flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200
                hover:bg-white/5 transition-colors duration-150 bg-transparent border-none cursor-pointer'
                onClick={handleCreateConversation}>
                    <Plus size={17}/>
                </button>

                <div className='flex-1 overflow-y-auto px-2.5 pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden pt-5'>
                    {conversations.map((conv) => {
                        const isActive = selectedConversation?._id === conv?._id
                        return (
                            <button
                            type="button"
                            key={conv?._id}
                            onClick={() => dispatch(setSelectConversation(conv))}
                            className={`w-full text-left flex items-center gap-2.5 cursor-pointer mb-0.5 px-3 py-2.5 
                            rounded-[10px] border transition-colors duration-150
                            ${isActive ? "bg-indigo-500/10 border-indigo-500/20"
                            : "bg-transparent border-transparent"}`}>
                                <div className={`flex items-center shrink-0 w-5 h-5 
                            rounded-lg transition-colors duration-150
                            ${isActive ? "bg-indigo-500/15 border-indigo-400"
                            : "bg-white/5 text-slate-500"}`}>
                                    <MessageSquare size={13}/>
                                </div>
                            </button>
                        )
                    })}
                </div>

                <div className='relative shrink-0'>
                    {
                        (userData?.avatar && !imageError)
                    ?
                        <img className='w-9 h-9 rounded-[10px] object-cover border-2
                         border-indigo-500/25'
                        src={userData.avatar} 
                        alt={"image"} 
                        onError={()=>setImageError(true)}/>
                    :
                        <div className='w-9 h-9 rounded-[10px] bg-white/6 flex
                        items-center justify-center'>
                            <User size={15} className='text-slate-400'/>
                        </div>
                    }
                </div>
            </div>
        )
    }
  return (
    <>
    <button className="lg:hidden fixed top-3.5 left-4 z-50 flex items-center justify-center w-8 
    h-8 rounded-lg bg-[#0d0f14] border border-white/6 text-slate-400 hover:text-slate-200 
    transition-colors duration-150 cursor-pointer" onClick={()=>setMobileOpen(true)}>
        <Menu size={14}/>
    </button>

    {mobileOpen && <div onClick={()=>setMobileOpen(false)} className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"/>}

    <div className={`fixed lg:static inset-y-0 left-0 z-50 w-67.5
    h-dvh shrink-0 bg-[#0d0f14] border-r border-white/6
    transition-transform duration-250
    ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>

        <div className='flex flex-col h-full min-h-0 pb-[env(safe-area-inset-bottom)]'>
            <div className='flex items-center gap-2.5 px-4 py-4 border-white/6'>
                <div type="button" aria-label="Collapse sidebar" className='hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500
                hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent
                border-none cursor-pointer'
                onClick={() => setCollapsed(true)}>
                    <PanelLeftIcon />
                </div>
                <button type="button" aria-label="Close sidebar" onClick={() => setMobileOpen(false)}
                className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 
                hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent 
                border-none cursor-pointer">
                    <X />
                </button>
                <span className='text-[16px] font-semibold text-slate-100 tracking-tight flex-1'>
                    CortexAI
                </span>
                <span className='text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border
                border-indigo-500/20 px-2 py-0.5 rounded-full tracking-wide'>
                    {userData?.plan || "Free"}
                </span>
                <button type="button" aria-label="Create new chat" className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-500
                hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent
                border-none cursor-pointer' onClick={() => dispatch(setSelectConversation(null))}>
                    <PenSquare size={14}/>
                </button>
            </div>
            <div className='px-4 pt-4 pb-1'>
                <button type="button" className='w-full flex items-center justify-center gap-2 text-sm font-medium text-white
                bg-linear-to-br from-indigo-500 to-violet-700 rounded-xl py-2.5 border-none cursor-pointer
                hover:opacity-90 transition-opacity duration-150' onClick={() => dispatch(setSelectConversation(null))}>
                    <Plus size={15}/>
                    New Chat
                </button>
            </div>

            {conversations.length === 0 
                ? 
                <div className='px-5 pt-4 pb-1.5 text-[10.5px] font-semibold uppercase tracking-widest
                text-slate-600'>
                    No Recent Conversation
                </div>
                :
                (
                    <div className='px-5 pt-4 pb-1.5 text-[10.5px] font-semibold uppercase tracking-widest
                    text-slate-600'>
                        Recents
                    </div>  
                )}

                <div className='flex-1 min-h-0 overflow-y-auto px-2.5 pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden'>
                    {conversations.map((conv) => {
                        const isActive = selectedConversation?._id === conv?._id
                        return (
                            <button
                            type="button"
                            key={conv?._id}
                            onClick={() => dispatch(setSelectConversation(conv))}
                            className={`w-full text-left flex items-center gap-2.5 cursor-pointer mb-0.5 px-3 py-2.5 
                            rounded-[10px] border transition-colors duration-150
                            ${isActive ? "bg-indigo-500/10 border-indigo-500/20"
                            : "bg-transparent border-transparent"}`}>
                                <div className={`flex items-center shrink-0 w-7 h-7 
                            rounded-lg transition-colors duration-150
                            ${isActive ? "bg-indigo-500/15 border-indigo-400"
                            : "bg-white/5 text-slate-500"}`}>
                                    <MessageSquare size={13}/>
                                </div>
                                <span className={`text-[13px] font-medium truncate 
                            ${isActive ? "text-slate-100" : "text-slate-300"}`}>
                                    {conv?.title || "New Chat"}   
                                </span>
                            </button>
                        )
                    })}
                </div>

                <div className='mx-2.5 h-px shrink-0 bg-white/6'/>
                <div className='shrink-0 px-3 py-3.5'>
                    {userData ? (
                        <div className='flex items-center gap-2.5 cursor-pointer rounded-xl px-3 py-2.5
                        hover:bg-white/5 transition-colors duration-150'>
                            <div className='relative shrink-0'>
                                {
                                    (userData?.avatar && !imageError)
                                    ?
                                    <img className='w-9 h-9 rounded-[10px] object-cover border-2
                                    border-indigo-500/25'
                                    src={userData.avatar} 
                                    alt={"image"} 
                                    onError={()=>setImageError(true)}/>
                                    :
                                    <div className='w-9 h-9 rounded-[10px] bg-white/6 flex
                                    items-center justify-center'>
                                        <User size={15} className='text-slate-400'/>
                                    </div>
                                }
                            </div>
                            <div className='flex-1 min-w-0'>
                                <p className='text-[13.5px] font-semibold text-slate-100 truncate'>{userData?.name || "user"}</p>
                                <p className='text-[11px] text-slate-600 mt-px'>
                                    {userData?.plan
                                        ? userData.plan.charAt(0).toUpperCase() + userData.plan.slice(1)
                                        : "Free"}
                                </p>
                            </div>
                            <div className='flex gap-1'>
                                <button 
                                onClick={()=>setShowBilling(true)}
                                type="button" aria-label="View credits" className='flex items-center justify-center w-7 h-7 rounded-[7px]
                                border-none bg-transparent text-yellow-600 cursor-pointer hover:bg-white/8 
                                hover:text-slate-400 transition-all duration-150'>
                                    <Coins size={16}/>
                                </button>
                                <button type="button" aria-label="Log out" className='flex items-center justify-center w-7 h-7 rounded-[7px]
                                border-none bg-transparent text-slate-600 cursor-pointer hover:bg-white/8 
                                hover:text-slate-400 transition-all duration-150'
                                onClick={() => {
                                    logOut();
                                    dispatch(setUserdata(null));
                                }}>
                                    <LogOut size={16}/>
                                </button>
                            </div>
                        </div>)
                        : 
                        <button className='w-full flex items-center justify-center gap-2 text-sm font-medium
                        text-slate-200 bg-white/5 border border-white/8 rounded-xl py-2.75
                        cursor-pointer hover:bg-white/8 transition-colors duration-150'>
                            Login
                        </button>}
                </div>
        </div>
    </div>
    <BillingDrawer
        open={showBilling}
        onClose={()=>setShowBilling(false)}
    />
    </>
  )
}

export default SideBar