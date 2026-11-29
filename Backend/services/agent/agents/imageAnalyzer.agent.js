import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llmModels.js"
import fs, { stat } from "fs/promises"
import { deductCredits } from "../utils/deductCredits.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const imageAnalyzer = async (state) => {
    try {
        await checkAgentLimit(state.userId, "image")
        const llm = await getModel("imageAnalyzer");

        const imageBuffer = fs.readFile(state.file)
        const base64Image = imageBuffer.toString("base64")

        const messages = [
            new SystemMessage(
                `You are CortexAI image analyzer Agent.
                
                Rules:
                
                -Analyze only the uploaded image.
                - Answer the user's question accuretly.
                - If text exists in the image, extract it.
                - If something is unclear, say so.
                - Use Markdown when helpful.
                - Do not hellicinate.
                `
            ),
            new HumanMessage(
                {
                    content: [
                        {
                            type: "text",
                            text: state.prompt || "analyze the image"
                        },
                        {
                            type: "image_url",
                            "image_url": {
                                url: `data:${state.file.mimetype}; base64,${base64Image}`
                            }
                        }
                    ]
                }
            )
        ]

        const response = await llm.invoke(messages)
                await deductCredits(state.userId, "vision")
        return {
            ...state,
            aiResponse: response.content
        }
    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to Analyze file"
        }
    }
    finally{
        await fs.unlink(state.file.path)
    }
}