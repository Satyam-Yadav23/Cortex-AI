import redis from "../../../shared/redis/redis.js"
import { getMessages } from "../utils/getMessages.js"

export const getMemory = async (conversationId) => {
    const key = `messages-${conversationId}`
    const cached = await redis.get(key)
    if(cached) {
        return JSON.parse(cached)
    }
    const messages = await getMessages(conversationId) 
    await redis.set(key, JSON.stringify(messages), "EX", 24*60*60)

    return messages
}

export const addMessage = async (conversationId, role, content) => {
    const messages = await getMemory(conversationId)
    const latestMessage = messages[messages.length - 1]

    if (latestMessage?.role !== role || latestMessage?.content !== content) {
        messages.push({ role, content })
    }

    while (messages.length > 20) {
        messages.shift()
    }

    await redis.set(`messages-${conversationId}`, JSON.stringify(messages), "EX", 24 * 60 * 60)
}