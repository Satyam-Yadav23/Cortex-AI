const LANGUAGE_BY_EXTENSION = {
    c: "c",
    cpp: "cpp",
    cs: "csharp",
    css: "css",
    go: "go",
    h: "c",
    htm: "html",
    html: "html",
    java: "java",
    js: "javascript",
    json: "json",
    jsx: "javascript",
    md: "markdown",
    mjs: "javascript",
    php: "php",
    py: "python",
    rb: "ruby",
    rs: "rust",
    sh: "bash",
    sql: "sql",
    ts: "typescript",
    tsx: "typescript",
    xml: "xml",
    yaml: "yaml",
    yml: "yaml"
}

const formatFile = (file) => {
    const name = file.name || "generated-code"
    const content = file.content
    const extension = name.split(".").pop().toLowerCase()
    const language = LANGUAGE_BY_EXTENSION[extension] || "plaintext"
    const longestBacktickRun = Math.max(
        0,
        ...Array.from(content.matchAll(/`+/g), (match) => match[0].length)
    )
    const fence = "`".repeat(Math.max(3, longestBacktickRun + 1))

    return `### ${name}\n\n${fence}${language}\n${content}\n${fence}`
}

export const formatGeneratedCode = (files) => [
    "## Code generated successfully",
    ...files.map(formatFile)
].join("\n\n")
