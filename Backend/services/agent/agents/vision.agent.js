import { getModel } from "../config/llmModels.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
import { generateImage } from "./imageGen.js"

export const visionAgent = async function name(state) {
    try {
        await checkAgentLimit(state.userId, "image")
        const llm = getModel("vision")
        const res= await llm.invoke(`
        You are an elite AI Image prompt engineer.
        
        Convert the user request into a highly detailed image generation prompt.

        Requirements:

        - Cinematic lighting
        - Professional composiyion
        - Ultra realistics
        - High details
        - Beautiful color palette
        - Sharp focus
        - 8K quality
        - Photorealistic
        - Depth of field
        - Professional photography
        - Stunning visulas

        Return only the image prompt.
        
        User Request:
        ${state.prompt}
        `)
        const prompt = res.content.trim()

        const buffer = await generateImage(prompt)
        await deductCredits(state.userId, "vision")
        const filename = `image-${Date.now()}.jpg`

        await uploadToS3(filename, buffer, "image/jpeg")
        const imageDisplayUrl = await getFromS3(filename, 24 * 60 * 60)
        const downloadUrl = await getFromS3(
            filename,
            24 * 60 * 60,
            `attachment; filename="${filename}"`
        )

        return {
            ...state,
            aiResponse: [
                "## Image generated",
                "",
                `📥 [Download Image](${downloadUrl})`,
                "",
                "⌛ Link expires in 24 hours."
            ].join("\n"),
            images: [imageDisplayUrl]
        }
    } catch (error) {
        console.error("Vision image generation failed:", error)
        return {
            ...state,
            aiResponse: error?.data?.message || `❌ Failed to generate image: ${error.message || "Unknown error"}`
        }
    }
}