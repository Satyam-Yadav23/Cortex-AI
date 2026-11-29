import { Check, Copy, ExternalLink, FileText, Image as ImageIcon, X } from "lucide-react";
import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm"
import remarkLinkifyBareDomains from "../utils/remarkLinkifyBareDomains.js"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {Prism as SyntaxHighlighter} from "react-syntax-highlighter"

const normalizeDownloadMarkdown = (content) => {
  if (typeof content !== "string" || !/\[Download (?:PDF|PPT|Image)\]/i.test(content)) {
    return content
  }

  const lines = content.split(/\r?\n/)
  const nonEmptyLines = lines.filter((line) => line.trim())
  if (!nonEmptyLines.length) return content

  const commonIndent = Math.min(
    ...nonEmptyLines.map((line) => line.match(/^[ \t]*/)[0].length)
  )

  return lines
    .map((line) => line.slice(Math.min(commonIndent, line.length)))
    .join("\n")
    .trim()
}

function MessageBubble({ role, content, images = [], attachment }) {
  const isuser = role === "user";
  const [lightBox, setLightBox] = useState(null);
  const [copiedCode, setCoiedCode] = useState("")
  const markdownContent = normalizeDownloadMarkdown(content)

  const copyCode = async (code) =>{
    await navigator.clipboard.writeText(code);
    setCoiedCode(code)
    setTimeout(() => {
      setCoiedCode("")
    }, 2*1000);
  }
  return (
    <div className={`flex ${isuser ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-fit max-w-[92vw] md:max-w-[72%] px-4 py-2.5 rounded-2xl
      wrap-break-words overflow-hidden leading-relaxed ${
        isuser
          ? "bg-linear-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm"
          : " text-slate-200 rounded-tl-sm"
      }`}
      >
        {attachment && (
          <div className="mb-3 flex max-w-full items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            {attachment.mimetype === "application/pdf" ? (
              <FileText size={18} className="shrink-0 text-red-200" />
            ) : (
              <ImageIcon size={18} className="shrink-0 text-indigo-100" />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{attachment.name}</p>
              <p className="text-xs text-white/70">
                {attachment.mimetype === "application/pdf" ? "PDF uploaded" : "Image uploaded"}
              </p>
            </div>
          </div>
        )}
        {images.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-4">
            {images.map((img, i) => (
              <img
                key={i}
                src={img}
                onClick={() => setLightBox(img)}
                loading="lazy"
                onError={(e) => e.currentTarget.remove()}
                className="max-w-full max-h-72 w-auto rounded-xl object-contain border border-white/10 cursor-zoom-in
                hover:opacity-90 transition"
              />
            ))}
          </div>
        )}
        <Markdown 
        remarkPlugins={[remarkGfm, remarkLinkifyBareDomains]}
        components={{
          h1: ({children})=>(
            <h1 className="text-2xl font-bold mt-5 mb-3">{children}</h1>
          ),
          h2: ({children})=>(
            <h2 className="text-xl font-semibold mt-4 mb-2">{children}</h2>
          ),
          h3: ({children})=>(
            <h3 className="text-lg font-semibold mt-3 mb-2">{children}</h3>
          ),
          p: ({children}) => (
            <p className="mb-3 whitespace-pre-wrap wrap-break-word">{children}</p>
          ),
          ul: ({children}) => (
            <ul className="list-disc pl-5 space-y-1 my-2">{children}</ul>
          ),
          ol: ({children}) => (
            <ol className="list-decimal pl-5 space-y-1 my-2">{children}</ol>
          ),
          table: ({children}) => (
            <div className="overflow-x-auto my-4"> 
              <table className="min-w-full border border-white/10">
                {children}
              </table>
            </div>
          ),
          th: ({children}) => (
            <th className="border border-white/10 bg-white/5 px-3 py-2 text-left">
              {children}
            </th>
          ),
          td: ({children}) => (
            <td className="border border-white/10 px-3 py-2">
              {children}
            </td>
          ),
          a: ({href, children}) => {
            const linkHref =
              href && !/^(https?:|mailto:|tel:|\/|#)/i.test(href) &&
              /^(www\.)?([a-z\d-]+\.)+[a-z]{2,}([/?#]|$)/i.test(href)
                ? `https://${href}`
                : href

            return (
            <a href={linkHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 underline inline-flex items-center gap-1 cursor-pointer pointer-events-auto">
              {children}
              <ExternalLink size={14} aria-hidden="true"/>
            </a>
            )
          },
          img: ({src, alt}) => (
            <img
              src={src}
              alt={alt || "Generated image"}
              onClick={() => setLightBox(src)}
              className="max-w-full max-h-72 w-auto rounded-xl border border-white/10 object-contain cursor-zoom-in"
            />
          ),
          code: ({className, children}) => {
            const value = String(children).trim();
            if(!className) {
              return (
                <code className="px-1.5 py-0.5 rounded bg-white/10 text-indigo-300">
                  {value}
                </code>
              )
            }
            const language = className?.replace("language-","")
            return (
              <div className="my-4 overflow-hidden rounded-xl border-white/10 bg-[#111318]">
                <div className="flex items-center justify-center bg-[#1b1d24] border-b border-white/10 px-4 py-2">
                    <span className="uppercase text-xs text-slate-400">
                      {language}
                    </span>
                    <button className="flex items-center gap-1 text-xs"
                    onClick={()=>copyCode(value)}>
                      {
                        copiedCode==value?
                        <>
                          <Check size={14}/>
                          Copied
                        </>:
                        <>
                          <Copy size={14}/>
                          Copy
                        </>
                      }
                    </button>
                </div>

                <SyntaxHighlighter 
                language={language}
                style={oneDark}
                wrapLongLines
                showLineNumbers
                customStyle={{
                  margin: 0,
                  padding: "16px",
                  background: "#0d1117",
                  fontSize: "13px",
                }}>
                  {value}
                </SyntaxHighlighter>
              </div>
            )
          }

        }}>
          {markdownContent}
        </Markdown>
      </div>

      {lightBox && 
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
        <button
        className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 rounded-full p-2"
        onClick={()=>setLightBox(null)}>
          <X/>
        </button>
        <img
        src={lightBox}
        className="max-w-[90vw] max-h-[85vh] rounded-2xl border border-white/10 shadow-2xl object-contain"/>
      </div>}
    </div>
  );
}

export default MessageBubble;
