import { randomUUID } from "node:crypto"
import { readFile, unlink } from "node:fs/promises"
import { PDFParse } from "pdf-parse"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { getModel } from "../config/llmModels.js"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
import { createVectorStore } from "../config/vectorDb.js"
import { rankPdfChunks } from "../utils/rankPdfChunks.js"
 
export const pdfRag = async (state) => {
    let parser
    try {
        if (!state.file?.path) {
            return {
                ...state,
                aiResponse: "Attach a PDF so I can answer questions about its contents."
            }
        }

        await checkAgentLimit(state.userId, "pdf")
        const buffer = await readFile(state.file.path)
        parser = new PDFParse({
            data: buffer
        })

        const result = await parser.getText()
        const text = result.text.trim()
        if (!text) {
            return {
                ...state,
                aiResponse: "I couldn't extract readable text from this PDF. Scanned or image-only PDFs aren't supported yet."
            }
        }

        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200
        })

        const docs = await splitter.createDocuments([text])
        const collectionName = `pdf-${randomUUID()}`

        let relevantDocs
        try {
            const store = await createVectorStore(docs, collectionName)
            relevantDocs = await store.similaritySearch(state.prompt, 5)
        } catch (error) {
            console.warn("PDF vector search unavailable; using local text ranking:", error?.message || error)
            relevantDocs = rankPdfChunks(docs, state.prompt)
        }

        const context = relevantDocs.map(d=> d.pageContent).join("\n\n")
        if (!context.trim()) {
            return {
                ...state,
                aiResponse: "I couldn't find relevant information in this PDF."
            }
        }

        const llm = await getModel("pdf-rag")

        const messages = [
            new SystemMessage(`You are CortexAI PDF Assistant.

                Rules:
                
                - Answer ONLY from the uploaded PDF.

                - Never make up information.

                - If the answer is not present in the PDF, reply:

                "I couldn't find this information in the uploaded PDF."

                - Use Markdown formatting.
            `),
            new HumanMessage(`
                Context: ${context}
                Question: ${state.prompt}
            `)
        ]
        const response = await llm.invoke(messages)
        if (typeof response.content !== "string" || !response.content.trim()) {
            throw new Error("The PDF model returned an empty response.")
        }

        await deductCredits(state.userId, "pdf")
        return {
            ...state,
            aiResponse: response.content.trim()
        }
    } catch (error) {
        console.error("PDF analysis failed:", error?.message || error)
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to Analyze PDF"
        }
    } finally {
        if (parser) {
            try {
                await parser.destroy()
            } catch (error) {
                console.error("Failed to close PDF parser:", error?.message || error)
            }
        }
        if (state.file?.path) {
            try {
                await unlink(state.file.path)
            } catch (error) {
                if (error.code !== "ENOENT") {
                    console.error("Failed to remove uploaded PDF:", error?.message || error)
                }
            }
        }
    }
}