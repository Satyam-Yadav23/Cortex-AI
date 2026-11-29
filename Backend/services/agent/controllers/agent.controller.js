import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js"
import redis from "../../../shared/redis/redis.js"

export const agent = async (req, res, next) => {
    try {
        const {prompt, conversationId, agent} = req.body
        const file = req.file
        const userId = req.headers["x-user-id"]
        // await redis.del(`messages-${conversationId})
        await axios.post( `${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "user",
            content: prompt,
            attachment: file
                ? {
                    name: file.originalname,
                    mimetype: file.mimetype,
                    size: file.size
                }
                : undefined
        })
        const result = await graph.invoke({
            prompt, conversationId, agent, userId, file
        })
        const response = result?.aiResponse

        if (typeof response !== "string") {
            throw new Error("Agent returned an invalid response.")
        }

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "assistant",
            content: response,
            images: result?.images,
            artifacts: result?.artifacts
        })
        await addMessage(conversationId, "assistant", response)
        return res.status(200).json({
            answer: response,
            images: result?.images,
            artifacts: result?.artifacts
        })
    } catch (error) {
        next(error)
    }
}