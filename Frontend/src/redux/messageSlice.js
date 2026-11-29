import { createSlice } from "@reduxjs/toolkit";
import { setSelectConversation } from "./conversation.slice.js";

const messageSlice = createSlice({
    name: "message",
    initialState: {
        messages: [],
        messagesByConversation: {},
        artifacts: [],
        artifactsByConversation: {},
        isLoading: false,
        loadingConversationId: null,
        activeConversationId: null
    },
    reducers: {
        setMessages: (state, action) =>{
            state.messages = action.payload
        },
        setActiveConversation: (state, action) => {
            const conversationId = action.payload || null
            if (state.activeConversationId !== conversationId) {
                state.activeConversationId = conversationId
                state.messages = conversationId
                    ? [...(state.messagesByConversation[conversationId] || [])]
                    : []
                state.artifacts = conversationId
                    ? [...(state.artifactsByConversation[conversationId] || [])]
                    : []
            }
        },
        setMessagesForConversation: (state, action) => {
            const { conversationId, messages } = action.payload
            state.messagesByConversation[conversationId] = messages
            if (state.activeConversationId === conversationId) {
                state.messages = [...messages]
            }
        },
        addMessageForConversation: (state, action) => {
            const { conversationId, message } = action.payload
            if (!state.messagesByConversation[conversationId]) {
                state.messagesByConversation[conversationId] = []
            }
            state.messagesByConversation[conversationId].push(message)
            if (state.activeConversationId === conversationId) {
                state.messages = [...state.messagesByConversation[conversationId]]
            }
        },
        addMessage:(state, action) => {
            state.messages.push(action.payload)
        },
        setArtifacts:(state, action) => {
            state.artifacts = action.payload
        },
        setArtifactsForConversation: (state, action) => {
            const { conversationId, artifacts } = action.payload
            state.artifactsByConversation[conversationId] = artifacts
            if (state.activeConversationId === conversationId) {
                state.artifacts = [...artifacts]
            }
        },
        setIsLoading:(state, action) => {
            state.isLoading = action.payload
            if (!action.payload) {
                state.loadingConversationId = null
            }
        },
        setLoadingConversationId: (state, action) => {
            state.loadingConversationId = action.payload || null
        }
    },
    extraReducers: (builder) => {
        builder.addCase(setSelectConversation, (state, action) => {
            const conversationId = action.payload?._id || null
            if (state.activeConversationId !== conversationId) {
                state.activeConversationId = conversationId
                state.messages = conversationId
                    ? [...(state.messagesByConversation[conversationId] || [])]
                    : []
                state.artifacts = conversationId
                    ? [...(state.artifactsByConversation[conversationId] || [])]
                    : []
            }
        })
    }
})

export const {
    setMessages,
    setActiveConversation,
    setMessagesForConversation,
    addMessageForConversation,
    addMessage,
    setArtifacts,
    setArtifactsForConversation,
    setIsLoading,
    setLoadingConversationId
} = messageSlice.actions
export default messageSlice.reducer