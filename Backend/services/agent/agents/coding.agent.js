import { checkAgentLimit } from "../config/agentLimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"
import { formatGeneratedCode } from "../utils/formatGeneratedCode.js"

export const codingAgent = async function name(state) {
    try {
        await checkAgentLimit(state.userId, "coding")
        const intentLlm = await getModel("intent")
        const llm = await getModel("coding")
        const intentResponse = await intentLlm.invoke(`
            You are an intent classifier.

            Return ONLY one of these values.

            CODE_GENERATION
            CODE_REVIEW
            CODE_EXPLANATION
            DEBUGGING
            CONVERSION
            DOCUMENTATION

            Classify requests to write, implement, or generate a program, function,
            algorithm, or code snippet as CODE_GENERATION, including short requests.

            User Request: 
            ${state.prompt}
        `)
        const intent = String(intentResponse.content).trim().toUpperCase()
        if(intent === "CODE_GENERATION") {
            const prompt = `
            You are Cortex AI Coding Agent. Generate exactly what the user asks for.

            Choose the language and deliverable from the user's request:
            - For a program, function, algorithm, or code snippet, return only the
              requested code in one source file. Do not create a project or add
              unrelated files.
            - Use the explicitly requested programming language. Never default to
              HTML, CSS, or JavaScript when another language is requested.
            - For a C++ program, use a single file named main.cpp and provide a
              complete, compilable program when the user asks for a program.
            - Create multiple files or project scaffolding only when the user
              explicitly requests a project, application, or multi-file solution.
            - For web projects, use plain HTML/CSS/JavaScript unless a framework
              such as React, Next.js, or Vue is explicitly requested.

            Return ONLY valid JSON, with no markdown fences or explanation.

            Return this JSON structure:
            {
                "files": [
                    {
                    "name": "index.html",
                    "content": "..."
                    },
                    {
                    "name":"style.css",
                    "content": "..."
                    },
                    {
                    "name":"script.js",
                    "content": "..."
                    }
                ]
            }

            Rules:

            - Output must start with {
            - Output must end with }
            - No explanation
            - Each file content must be a JSON string with newlines and quotes
              escaped as required by JSON.

            User Request:
            ${state.prompt}
            `

            const res = await llm.invoke(prompt)
            const data = JSON.parse(res.content)
            if (!Array.isArray(data.files) || !data.files.length || !data.files.every(
                (file) => typeof file?.name === "string" && typeof file?.content === "string"
            )) {
                throw new Error("Code generation response did not contain valid files.")
            }
            await deductCredits(state.userId, "coding")

            return {
                ...state,
                aiResponse: formatGeneratedCode(data.files),
                artifacts: [
                    {
                        id: Date.now(),
                        type: data.files.length === 1 ? "Code" : "Project",
                        files: data.files,
                        title: state.prompt
                    }
                ]
            }
        }

        const res = await llm.invoke(`
            The user's request is:

            ${intent}

            Return Markdown only.

            Never generate project files.

            Use heading like:

            #Overview

            ## Explanation

            ## Problems

            ## Improvements

            ## Best Practices

            ## Optimized Code (if needed)

            User Request:

            ${state.prompt}
        `)

        const data = res.content
        await deductCredits(state.userId, "coding")
        return {
            ...state,
            aiResponse: data,
            artifacts: []
        }
    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to generate Code",
            artifacts: []
        }
    }
    
}