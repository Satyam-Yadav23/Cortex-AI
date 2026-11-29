const urlPattern =
  /(?:https?:\/\/|www\.)[^\s<]+|(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}(?:\/[^\s<]*)?/gi

const linkifyText = (value) => {
  const nodes = []
  let cursor = 0

  for (const match of value.matchAll(urlPattern)) {
    const rawUrl = match[0]
    const start = match.index
    if (value[start - 1] === "@") continue

    const url = rawUrl.replace(/[.,!?;:)\]}]+$/, "")
    if (!url) continue

    if (start > cursor) {
      nodes.push({ type: "text", value: value.slice(cursor, start) })
    }

    nodes.push({
      type: "link",
      url: /^https?:\/\//i.test(url) ? url : `https://${url}`,
      children: [{ type: "text", value: url }]
    })
    cursor = start + url.length
  }

  if (cursor === 0) return null
  if (cursor < value.length) {
    nodes.push({ type: "text", value: value.slice(cursor) })
  }
  return nodes
}

const linkifyChildren = (parent, insideLink = false) => {
  if (!Array.isArray(parent.children)) return

  const children = []
  for (const child of parent.children) {
    if (child.type === "text" && !insideLink) {
      children.push(...(linkifyText(child.value) || [child]))
      continue
    }

    linkifyChildren(
      child,
      insideLink || child.type === "link" || child.type === "linkReference"
    )
    children.push(child)
  }
  parent.children = children
}

const remarkLinkifyBareDomains = () => (tree) => {
  linkifyChildren(tree)
}

export default remarkLinkifyBareDomains
