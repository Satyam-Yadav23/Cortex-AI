import { getModel } from "../config/llmModels.js"
import generatePdf from "../utils/generatePdf.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

export const pdfAgent = async function name(state) {
    try {
        await checkAgentLimit(state.userId, "pdf")
        const llm = await getModel("pdf")
        const prompt = `
        You are an expert document writer.

        Return ONLY valid JSON.

        Do NOT return markdown.

        Do NOT return explanations.

        Structure:

        {
        "title": "",
        "subtitle": "",
        "sections":[
        {
        "heading": "",
        "points": []
        }
        ]
        }

        Generate 4-8 sections.

        Each section should have 3-6 concise bullet points.

        Topic:

        ${state.prompt}        
        `

        const res=await llm.invoke(prompt)
        const data = JSON.parse(res.content)
        await deductCredits(state.userId, "pdf")

        const pdfBuffer = await generatePdf(data)

        const filename = `pdf-${Date.now()}.pdf`
        await uploadToS3(filename, pdfBuffer, "application/pdf")

        const downloadUrl = await getFromS3(
            filename,
            24 * 60 * 60,
            `attachment; filename="${filename}"`
        )
        return {
            ...state,
            aiResponse: [
                "# PDF Generated",
                "",
                `**${data.title}**`,
                "",
                `📥 [Download PDF](${downloadUrl})`,
                "",
                "⌛ Link expires in 24 hours."
            ].join("\n")
        }
    } catch (error) {
        console.log(error)
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to Generate PDF..."
        }
    }
}