import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../config/llmModels.js"
import { getMemory } from "../config/memory.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

export const chatAgent = async (state) =>{
    try {
        await checkAgentLimit(state.userId, "chat")
        const llm = await getModel("chat")
        const history = await getMemory(state.conversationId)
        
        const searchContext = state.searchResults? `Web Search Results: 
        ${JSON.stringify(state.searchResults)}
        Answer the user using only the abobe search results.` : ""

        const prompt = `You are CortexAI, an intelligent AI assistant.

        ${searchContext}

        if searchContext exists:
        - Use search results to answer.
        - Do not mention internal tools.

        Rules:

        - For simple questions, greetings, and short queries, respond naturally in plain text.
        - For technical, educational, coding or detailed topics, use clean Markdown.

        Formatting:
        - Use # for titles and ## for setConversations.
        - leave a blank line after headings.
        - Use bullet points for lists.
        - Use numbered lists for steps.
        - Use fenced code block with language tags for code.
        - Keep paragraphs short and redable.
        - Never write headings and content on the same line.
        - Never generate large walls of texts.
        `
        const messages = [
            new SystemMessage(prompt)
        ]

        history.forEach(msg => {
            if(msg.role=="user") {
                messages.push(new HumanMessage(msg.content))
            }
            if(msg.role=="assistant"){
                messages.push(new AIMessage(msg.content))
            }
        });

        messages.push(new HumanMessage(state.prompt));

        const response = await llm.invoke(messages)
        await deductCredits(state.userId, "chat")

        return {
            ...state,
            aiResponse: response.content
        } 
    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to generate Respone."
        } 
    }
}