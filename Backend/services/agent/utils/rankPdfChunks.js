const stopWords = new Set([
    "a", "about", "an", "and", "are", "as", "at", "be", "by", "can", "could",
    "do", "does", "for", "from", "how", "in", "is", "it", "me", "of", "on",
    "or", "please", "that", "the", "this", "to", "was", "what", "when",
    "where", "which", "who", "why", "with", "would", "document", "file",
    "pdf", "content", "contents", "summary", "summarize"
])

const tokenize = (text) => text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []

export const rankPdfChunks = (documents, query, limit = 5) => {
    if (documents.length <= limit) return documents

    const queryTerms = [...new Set(tokenize(query).filter((term) => !stopWords.has(term)))]
    if (!queryTerms.length) return documents.slice(0, limit)

    const documentTerms = documents.map((document) => {
        const frequencies = new Map()
        for (const term of tokenize(document.pageContent)) {
            frequencies.set(term, (frequencies.get(term) || 0) + 1)
        }
        return frequencies
    })
    const documentFrequencies = new Map()

    for (const term of queryTerms) {
        documentFrequencies.set(
            term,
            documentTerms.filter((frequencies) => frequencies.has(term)).length
        )
    }

    const averageLength = documentTerms.reduce(
        (total, frequencies) => total + [...frequencies.values()].reduce((sum, count) => sum + count, 0),
        0
    ) / documents.length

    return documents
        .map((document, index) => {
            const frequencies = documentTerms[index]
            const length = [...frequencies.values()].reduce((sum, count) => sum + count, 0)
            let score = 0

            for (const term of queryTerms) {
                const frequency = frequencies.get(term) || 0
                if (!frequency) continue

                const documentFrequency = documentFrequencies.get(term)
                const inverseFrequency = Math.log(
                    1 + (documents.length - documentFrequency + 0.5) / (documentFrequency + 0.5)
                )
                score += inverseFrequency * (frequency * 2.2) /
                    (frequency + 1.2 * (1 - 0.75 + 0.75 * length / averageLength))
            }

            return { document, index, score }
        })
        .filter((result) => result.score > 0)
        .sort((left, right) => right.score - left.score || left.index - right.index)
        .slice(0, limit)
        .map((result) => result.document)
}
