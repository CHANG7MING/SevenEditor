const superscriptDigitMap: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
}

const stripLatexBoundaryArtifacts = (value: string) =>
  value
    .replace(/\\_/g, '_')
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/^\s*(?:["']+>?|>|\$)+\s*/, '')
    .replace(/\s*(?:["']+>?|\/span>?|<\/span>|>|\$)+\s*$/i, '')

const stripStrayInlineMathDelimiters = (value: string) =>
  value
    .replace(/\$(?=\\[A-Za-z]+|\{)/g, '')
    .replace(/(?<=\})\$(?=\{)/g, '')

const normalizeLatexSyntax = (value: string) =>
  value
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (digits) =>
      `^${digits.split('').map((digit) => superscriptDigitMap[digit] || digit).join('')}`
    )
    .replace(/([A-Za-z])\u0302\s*\^\s*([A-Za-z0-9])/g, '$1^$2')
    .replace(/([A-Za-z])\u0302\s*([0-9])/g, '$1^$2')
    .replace(/([A-Za-z])\u0302/g, '$1')
    .replace(/\\\^(?=[A-Za-z0-9({])/g, '^')
    .replace(/([A-Za-z])([0-9]+)[ˆ^]/g, '$1^$2')
    .replace(/([A-Za-z])ˆ\s*([A-Za-z0-9])/g, '$1^$2')
    .replace(/ˆ/g, '^')
    .replace(/\b([A-Z])([0-9]+)(?=[/\\×+\-=])/g, '$1^$2')
    .replace(/\b([A-Z])([0-9]+)([A-Z]{2,4})\b/g, '$1^$2$3')
    .replace(/(\^(?:\{[^{}]+\}|[A-Za-z0-9]+))\^(?=[/\\+\-=×\s]|$)/g, '$1')
    .replace(/\^\(([^()]+)\)/g, '^{$1}')
    .replace(/\^([0-9]{2,})(?![A-Za-z])/g, '^{$1}')
    .replace(/×/g, '\\times ')
    .replace(/\s+/g, ' ')
    .trim()

export const normalizeLatexCandidate = (raw?: string | null) => {
  if (!raw) return ''
  const text = stripStrayInlineMathDelimiters(
    stripLatexBoundaryArtifacts(String(raw).trim())
  )

  if (/^\$\$[\s\S]*\$\$$/.test(text)) {
    return normalizeLatexSyntax(text.slice(2, -2))
  }

  if (/^\$[\s\S]*\$$/.test(text)) {
    return normalizeLatexSyntax(text.slice(1, -1))
  }

  return normalizeLatexSyntax(text)
}

const legacyPlaceholderToken = String.raw`(?:\\_|\_){3}MATH(?:\\_|\_)PLACEHOLDER(?:\\_|\_)(\d+)(?:\\_|\_){3}`

const rendererClassPattern =
  '(?:mord|mspace|mrel|base|strut|katex-html|accent|vlist|vlist-t|vlist-r|pstrut|accent-body|mathnormal|mbin)'

const stripLegacyPlaceholderTokens = (text: string) =>
  text.replace(new RegExp(legacyPlaceholderToken, 'g'), '')

const decodeLegacyHtmlEntities = (text: string) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

const normalizeMalformedRendererTags = (text: string) =>
  text
    .replace(/<\s*spanclass/gi, '<span class')
    .replace(/<\s*\/\s*span\s*>/gi, '</span>')
    .replace(/mordmathnormal/gi, 'mord mathnormal')

const plainTextFromHtmlish = (value?: string | null) => {
  if (!value) return ''
  const decoded = normalizeMalformedRendererTags(
    decodeLegacyHtmlEntities(String(value).replace(/\\_/g, '_'))
  )

  let text = decoded
  if (typeof document !== 'undefined') {
    const container = document.createElement('div')
    container.innerHTML = decoded
    text = container.textContent || decoded
  } else {
    text = decoded.replace(/<[^>]*>/g, '')
  }

  return stripLegacyPlaceholderTokens(text)
    .replace(/You can't use 'macro parameter character #' in math mode/g, '')
    .replace(/Missing open brace for subscript/g, '')
    .replace(/\b(?:class|data-[\w-]+|contenteditable|style)=["'][^"']*["']/gi, '')
    .replace(/\b(?:class|data-[\w-]+|contenteditable|style)=\S*/gi, '')
    .replace(/<\s*\/\s*mark\s*>/gi, '')
    .replace(/<\s*\/\s*[a-z][^>]*>/gi, '')
    .replace(/(?:&quot;|["'])?&gt;|["']?>/g, '')
    .replace(/\/span&gt;|<\/span>/gi, '')
    .replace(/\b[A-Z](?:\s+[A-Z]){1,4}\b/g, (letters) => letters.replace(/\s+/g, ''))
    .replace(/\b([A-Z])\s*=\s*([A-Z]{2,5})\b/g, '$1=$2')
    .replace(/\s+/g, ' ')
    .trim()
}

const stripRendererSpanBlocks = (text: string) => {
  let next = text
  let previous = ''
  const actualSpanBlock = new RegExp(
    `<\\s*span\\b(?=[^>]*class\\s*=\\s*["'][^"']*${rendererClassPattern}\\b)[^>]*>[\\s\\S]*?<\\s*\\/\\s*span\\s*>`,
    'gi'
  )
  const escapedSpanBlock = new RegExp(
    `&lt;\\s*span\\b(?=[\\s\\S]*?class\\s*=\\s*&quot;[^&]*${rendererClassPattern}\\b)[\\s\\S]*?&gt;[\\s\\S]*?&lt;\\s*\\/\\s*span\\s*&gt;`,
    'gi'
  )

  while (next !== previous) {
    previous = next
    next = next.replace(actualSpanBlock, '').replace(escapedSpanBlock, '')
  }

  return next
}

const stripLegacyMathRendererNoise = (text: string) =>
  stripLegacyPlaceholderTokens(stripRendererSpanBlocks(text))
    .replace(/You can't use 'macro parameter character #' in math mode/g, '')
    .replace(/Missing open brace for subscript/g, '')
    .replace(/<\/?mjx-[^>]*>/gi, '')
    .replace(/&lt;\/?mjx-[\s\S]*?&gt;/gi, '')
    .replace(/<\/?math\b[^>]*>/gi, '')
    .replace(/&lt;\/?math\b[\s\S]*?&gt;/gi, '')
    .replace(
      new RegExp(
        `<\\s*\\/?\\s*span\\b(?=[^>]*class\\s*=\\s*["'][^"']*${rendererClassPattern}\\b)[^>]*>`,
        'gi'
      ),
      ''
    )
    .replace(
      new RegExp(
        `&lt;\\s*\\/?\\s*span\\b(?=[\\s\\S]*?class\\s*=\\s*&quot;[^&]*${rendererClassPattern}\\b)[\\s\\S]*?&gt;`,
        'gi'
      ),
      ''
    )
    .replace(/<\s*spanclass\s*=\s*["'][^"']*["'][^>]*>/gi, '')
    .replace(/&lt;\s*spanclass\s*=\s*&quot;[\s\S]*?&gt;/gi, '')
    .replace(/<\s*\/\s*span\s*>/gi, '')
    .replace(/&lt;\s*\/\s*span\s*&gt;/gi, '')
    .replace(/\s*data-mathjax=["'][^"']*["']/gi, '')
    .replace(/\s*contenteditable=["'][^"']*["']/gi, '')

const latexToVisibleText = (latex: string) =>
  normalizeLatexCandidate(latex)
    .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1/$2')
    .replace(/\\times\b\s*/g, '×')
    .replace(/\\cdot\b\s*/g, '·')
    .replace(/\\left|\\right/g, '')
    .replace(/\^\{([^{}]+)\}/g, '$1')
    .replace(/\^([A-Za-z0-9]+)/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, '')

const isFormulaBoundary = (char?: string) =>
  !char || /[\s，。；、,.!?！？;:：）)\]}]/.test(char)

const trimRepeatedFormulaPrefix = (text: string, latex: string) => {
  const visible = latexToVisibleText(latex)
  if (!visible) return text

  if (visible.length === 1) {
    if (text.startsWith(visible + visible)) {
      return text.replace(new RegExp(`^${visible.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}+`), '')
    }
    if (text.startsWith(visible) && isFormulaBoundary(text[visible.length])) {
      return text.slice(visible.length)
    }
    return text
  }

  let bestLength = 0
  for (let offset = 0; offset < visible.length; offset += 1) {
    let index = 0
    while (
      index < text.length &&
      text[index] === visible[(offset + index) % visible.length]
    ) {
      index += 1
    }

    if (index >= visible.length && isFormulaBoundary(text[index])) {
      bestLength = Math.max(bestLength, index)
    }
  }

  return bestLength > 0 ? text.slice(bestLength) : text
}

const trimRepeatedFormulaSuffix = (text: string, latex: string) => {
  const visible = latexToVisibleText(latex)
  if (visible.length <= 1) return text

  let repeated = ''
  while (repeated.length < text.length + visible.length) {
    repeated += visible
  }

  for (let length = Math.min(text.length, repeated.length); length >= visible.length; length -= 1) {
    const suffix = text.slice(-length)
    if (repeated.endsWith(suffix) && isFormulaBoundary(text[text.length - length - 1])) {
      return text.slice(0, -length)
    }
  }

  return text
}

const trimFormulaTailFromText = (text: string) => {
  let next = text
  let previous = ''

  while (next !== previous) {
    previous = next
    next = next.replace(/^\s*["']+(?=[\s，。,.!?！？;:：]|$)/, '')
    next = next.replace(/^(?:["']+>\$?|["']?&gt;\$?|["']?>\$?|\/span&gt;|<\/span>|\$)+/i, '')
    next = next.replace(/^\s*(?:class|data-[\w-]+|contenteditable|style)=["'][^"']*["']\s*/i, '')
  }

  return next
}

const trimFormulaHeadFromText = (text: string) => {
  let next = text
  let previous = ''

  while (next !== previous) {
    previous = next
    next = next.replace(/\$+$/g, '')
    next = next.replace(/(?:["']?&gt;|["']?>|\/span&gt;|<\/span>)$/i, '')
  }

  return next
}

const collapseAdjacentDuplicateText = (text: string) => {
  let next = text
  let previous = ''

  while (next !== previous) {
    previous = next
    next = next.replace(
      /(^|[\s，。,.!?！？;:：、])([\u4e00-\u9fffA-Za-z0-9][\u4e00-\u9fffA-Za-z0-9，。,.!?！？;:：、]{2,40})\s+\2(?=$|[\s，。,.!?！？;:：、])/g,
      '$1$2'
    )
    next = next.replace(
      /(^|[\s，。,.!?！？;:：、])((?:[\u4e00-\u9fffA-Za-z0-9]{1,12}\s+){1,6}[\u4e00-\u9fffA-Za-z0-9]{1,12})\s*\2(?=$|[\s，。,.!?！？;:：、])/g,
      '$1$2'
    )
    next = next.replace(
      /([\u4e00-\u9fff]{1,8}\s+[A-Za-z]{1,8}\s+[\u4e00-\u9fff]{1,8}?)(?:\s*\1)+/g,
      '$1'
    )
  }

  return next
}

const extractAdjacentFormulaTail = (text: string) => {
  const match = text.match(
    /^\s*((?:(?:[/+\-=]|\\{1,2}times|×)\s*[A-Za-z](?:[A-Za-z0-9]|\^\{?[A-Za-z0-9]+\}?)*\s*)+)/
  )
  if (!match?.[1]) return null

  const rawTail = match[1]
  const latexTail = rawTail
    .replace(/\\{1,2}times|×/g, '\\times ')
    .replace(/\s+/g, ' ')
    .trim()

  return {
    rawLength: match[0].length,
    latexTail,
  }
}

const extractAdjacentFormulaHead = (text: string) => {
  const match = text.match(
    /([A-Za-z])(?:\\+_|_)(?:\{(\\text\{[^{}]+\}|[^{}]+)\}|([\u4e00-\u9fffA-Za-z0-9]+))\s*$/
  )
  if (!match?.[1]) return null

  const rawHead = match[0]
  const subscript = match[2] || match[3] || ''
  const latexHead = `${match[1]}_{${subscript}}`

  if (!looksLikeValidLatex(latexHead)) return null

  return {
    rawLength: rawHead.length,
    latexHead,
  }
}

const startsWithFormulaContinuation = (latex: string) =>
  /^\s*(?:=|[+\-*/:：]|\\(?:times|cdot|div)\b|×|÷)/.test(latex)

// 只清除残缺属性尾巴（`">`、`&quot;&gt;`）；正文里单独的 `>`（如 `a > b`、`->`）是内容，不能删。
const stripLegacyTextFragments = (text: string) =>
  collapseAdjacentDuplicateText(
    text
      .replace(/(?:&quot;|["'])(?:&gt;|>)/g, '')
      .replace(/\b(?:class|data-[\w-]+|contenteditable|style)=["'][^"']*["']/gi, '')
      .replace(/\/span&gt;|<\/span>/gi, '')
      .replace(/<\s*\/\s*mark\s*>/gi, '')
      .replace(/&lt;\s*\/\s*mark\s*&gt;/gi, '')
      .replace(/^\s*["']+(?=[\s，。,.!?！？;:：]|$)/, '')
      .replace(/\$rk>?(?=[\s，。,.!?！？;:：]|$)/g, '')
      .replace(/\$(?=[\u4e00-\u9fffA-Za-z])/g, '')
      .replace(/\$(?=[\s，。,.!?！？;:：]|$)/g, '')
  )

const cleanupLegacyTextArtifacts = (root: Element) => {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  let current = walker.nextNode()
  while (current) {
    textNodes.push(current as Text)
    current = walker.nextNode()
  }

  for (const textNode of textNodes) {
    if (
      textNode.parentElement?.closest(
        '[data-type="math-inline"], [data-type="math-block"], .katex, pre, code, script, style'
      )
    ) {
      continue
    }

    const text = textNode.textContent || ''
    if (
      /(?:<|&lt;)\s*span|spanclass|mord|mrel|mspace|mathnormal|data-mathjax|contenteditable|merror|mtext/i.test(
        text
      )
    ) {
      const fragment = buildFormulaLikeFragment(textNode.ownerDocument, plainTextFromHtmlish(text))
      if (fragment) {
        textNode.replaceWith(fragment)
        continue
      }
      textNode.textContent = stripLegacyTextFragments(plainTextFromHtmlish(text).replace(/["']/g, ''))
      continue
    }

    textNode.textContent = stripLegacyTextFragments(text)
  }
}

const cleanupAdjacentLegacyMathText = (root: Element) => {
  const mathNodes = Array.from(
    root.querySelectorAll('span[data-type="math-inline"], div[data-type="math-block"]')
  )

  for (const node of mathNodes) {
    let latex = node.getAttribute('data-katex') || ''

    const nextSibling = node.nextSibling
    if (nextSibling?.nodeType === Node.TEXT_NODE && nextSibling.textContent) {
      const adjacentTail = extractAdjacentFormulaTail(nextSibling.textContent)
      if (adjacentTail && /[A-Za-z0-9)}\]]$/.test(normalizeLatexCandidate(latex))) {
        latex = normalizeLatexCandidate(`${latex}${adjacentTail.latexTail}`)
        node.setAttribute('data-katex', latex)
        node.setAttribute('data-latex-source', latex)
        nextSibling.textContent = nextSibling.textContent.slice(adjacentTail.rawLength)
      }

      nextSibling.textContent = trimRepeatedFormulaPrefix(
        trimFormulaTailFromText(nextSibling.textContent),
        latex
      )
    }

    const prevSibling = node.previousSibling
    if (prevSibling?.nodeType === Node.TEXT_NODE && prevSibling.textContent) {
      const adjacentHead = extractAdjacentFormulaHead(prevSibling.textContent)
      if (adjacentHead && startsWithFormulaContinuation(latex)) {
        const mergedLatex = normalizeLatexCandidate(`${adjacentHead.latexHead} ${latex}`)
        if (looksLikeValidLatex(mergedLatex)) {
          latex = mergedLatex
          node.setAttribute('data-katex', latex)
          node.setAttribute('data-latex-source', latex)
          prevSibling.textContent = prevSibling.textContent.slice(
            0,
            prevSibling.textContent.length - adjacentHead.rawLength
          )
        }
      }

      prevSibling.textContent = trimRepeatedFormulaSuffix(
        trimFormulaHeadFromText(prevSibling.textContent),
        latex
      )
    }
  }
}

const cleanupDuplicateAdjacentMathNodes = (root: Element) => {
  const mathNodes = Array.from(
    root.querySelectorAll('span[data-type="math-inline"], div[data-type="math-block"]')
  )

  for (const node of mathNodes) {
    const nextSibling = node.nextSibling
    if (
      nextSibling instanceof Element &&
      nextSibling.getAttribute('data-type') === node.getAttribute('data-type') &&
      nextSibling.getAttribute('data-katex') === node.getAttribute('data-katex')
    ) {
      nextSibling.remove()
    }
  }
}

const cleanupTrailingTransportArtifacts = (root: Element) => {
  const lastChild = root.lastChild
  if (lastChild?.nodeType === Node.TEXT_NODE && /^[\s}]+$/.test(lastChild.textContent || '')) {
    lastChild.remove()
  }
}

const invalidLatexFallbackText = (value?: string | null) => {
  if (!value) return ''
  return stripLatexBoundaryArtifacts(String(value))
    .replace(/\$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export const repairLegacyMathPlaceholderText = (input?: string | null) => {
  if (!input) return ''
  const raw = String(input)
  const hasCanonicalMathElement = /data-type=["']math-(?:inline|block)["']/.test(raw)
  const hasSevereLegacyMathNoise =
    /MATH(?:\\_|\_)PLACEHOLDER|macro parameter character|Missing open brace|data-mathjax|&lt;\s*span\b|\/span&gt;|spanclass/i.test(
      raw
    )
  const hasStrongLegacyMathNoise =
    /MATH(?:\\_|\_)PLACEHOLDER|macro parameter character|Missing open brace|katex-html|data-mathjax|class\s*=\s*["'][^"']*(?:mord|mspace|mrel|base|strut|mathnormal)\b|&lt;\s*span\b|\/span&gt;/i.test(
      raw
    )
  if (hasCanonicalMathElement && !hasSevereLegacyMathNoise) {
    return raw
  }

  if (!hasStrongLegacyMathNoise) {
    return raw
  }

  let text = raw.replace(/\\_/g, '_')
  const placeholder = new RegExp(legacyPlaceholderToken, 'g')

  text = text.replace(placeholder, (_match, id) => {
    return ''
  })

  return stripLegacyMathRendererNoise(text)
    .replace(/\${3,}/g, '$$')
    .replace(/\$([A-Za-z0-9\\^/={}+\-\s]+)\$\$/g, (_match, latex) => `$${latex}$`)
    .replace(/(\$[^$\n]+\$)["']?>\s*\$/g, (_match, formula) => formula)
    .replace(/(\$[^$\n]+\$)(?:["']+>\$?|["']?&gt;\$?|["']?>\$?)+/g, '$1')
    .replace(
      /(\$[^$\n]+\$)[A-Za-z0-9\\^ˆ/={}+\-\s×]*(?:(?:&quot;|["'])?&gt;|["']?>)\s*\$/g,
      '$1'
    )
    .replace(/(\$[^$\n]+\$)\s*\/span&gt;/g, '$1')
    .replace(/\${2,}([^$\n]+)\$/g, (_match, latex) => `$${latex}$`)
    .replace(/\b([A-Z][0-9]+[A-Z]+)\b/g, (_match, formula) => `$${normalizeFormulaLikeText(formula)}$`)
}

export const looksLikeValidLatex = (value?: string | null) => {
  const text = normalizeLatexCandidate(value)
  if (!text) return false
  if (text.includes('$')) return false
  const textOutsideBraceGroups = text.replace(/\{[^{}]*\}/g, '{}')
  if (/[\u4e00-\u9fff]/.test(textOutsideBraceGroups)) return false
  if (
    /<[^>]+>|&lt;[^&]+&gt;|<\/|data-|class=|style=|contenteditable/i.test(text) ||
    /MATH_PLACEHOLDER|MathJax|katex-html|mjx-|data-mathjax/i.test(text) ||
    /You can't use|Missing open brace|macro parameter character/i.test(text)
  ) {
    return false
  }

  let balance = 0
  for (const char of text) {
    if (char === '{') balance += 1
    if (char === '}') balance -= 1
    if (balance < 0) return false
  }

  return balance === 0
}

const containsLegacyRendererNoise = (value?: string | null) =>
  Boolean(
    value &&
      /<[^>]+>|&lt;[^&]+&gt;|<\/|data-|class=|style=|contenteditable|MATH_PLACEHOLDER|MathJax|katex-html|mjx-|data-mathjax|You can't use|Missing open brace|macro parameter character/i.test(
        value
      )
  )

const extractFirstDelimitedLatex = (value?: string | null) => {
  if (!value) return ''
  const text = String(value).trim()

  const block = text.match(/\$\$([^$\n][\s\S]*?[^$\n]?)\$\$/)
  if (block?.[1] && looksLikeValidLatex(block[1])) {
    return normalizeLatexCandidate(block[1])
  }

  const inline = text.match(/\$([^$\n]+?)\$/)
  if (inline?.[1] && looksLikeValidLatex(inline[1])) {
    return normalizeLatexCandidate(inline[1])
  }

  return ''
}

const splitMathElementContent = (
  doc: Document,
  element: Element,
  latex: string
) => {
  const content =
    element.getAttribute('data-latex-source') ||
    element.getAttribute('data-katex') ||
    element.textContent ||
    ''
  const normalized = String(content).replace(/\\_/g, '_')
  const firstFormula = normalized.match(/\$+[^$\n]+?\$+/)
  if (!firstFormula || firstFormula.index == null) return null
  const nextChar = normalized[firstFormula.index + firstFormula[0].length]
  if (nextChar === '{') return null
  const rawDelimitedLatex = firstFormula[0].replace(/^\$+|\$+$/g, '')
  if (!looksLikeValidLatex(rawDelimitedLatex)) return null

  const before = stripLegacyMathRendererNoise(normalized.slice(0, firstFormula.index))
  const afterRaw = normalized.slice(firstFormula.index + firstFormula[0].length)
  const after = stripLegacyMathRendererNoise(afterRaw)
    .replace(/<[^>]*$/g, '')
    .replace(/&lt;[^&]*$/g, '')
    .replace(/^["']?>\s*/, '')

  const hasUsefulText = (value: string) =>
    /[\u4e00-\u9fffA-Za-z0-9]/.test(value.replace(/<[^>]+>|&lt;[^&]+&gt;/g, ''))

  if (!hasUsefulText(before) && !hasUsefulText(after)) return null

  const fragment = doc.createDocumentFragment()
  if (hasUsefulText(before)) {
    fragment.appendChild(doc.createTextNode(before))
  }
  fragment.appendChild(createMathNode(doc, latex, { blockAsInline: true }))
  if (hasUsefulText(after)) {
    fragment.appendChild(doc.createTextNode(after))
  }

  return fragment
}

const splitPollutedMathElementContent = (doc: Document, element: Element) => {
  const content =
    element.getAttribute('data-latex-source') ||
    element.getAttribute('data-katex') ||
    element.textContent ||
    ''
  const plain = plainTextFromHtmlish(content)
  const cleaned = stripLegacyMathRendererNoise(String(content).replace(/\\_/g, '_'))
    .replace(/["']?>/g, '')
    .replace(/\/span&gt;/g, '')

  if (!cleaned.includes('$')) {
    if (!/[\u4e00-\u9fffA-Za-z0-9]/.test(plain)) return null
    return buildFormulaLikeFragment(doc, plain)
  }

  const fragment = doc.createDocumentFragment()
  let index = 0
  let insertedMath = false
  const formulaPattern = /\$+([^$\n<>]+?)\$+/g

  for (const match of cleaned.matchAll(formulaPattern)) {
    const start = match.index ?? 0
    const rawLatex = match[1]?.trim() || ''
    const latex = looksLikeValidLatex(rawLatex) ? normalizeLatexCandidate(rawLatex) : ''

    const before = cleaned.slice(index, start)
    if (before.trim()) {
      fragment.appendChild(doc.createTextNode(before))
    }

    if (latex) {
      fragment.appendChild(createMathNode(doc, latex, { blockAsInline: true }))
      insertedMath = true
    } else {
      fragment.appendChild(doc.createTextNode(match[0]))
    }

    index = start + match[0].length
  }

  const after = cleaned.slice(index)
  if (after.trim()) {
    fragment.appendChild(doc.createTextNode(after))
  }

  return insertedMath ? fragment : null
}

const getMathElementRawContent = (element: Element) =>
  element.getAttribute('data-latex-source') ||
  element.getAttribute('data-katex') ||
  element.textContent ||
  ''

const normalizeFormulaLikeText = (value: string) => {
  const compact = value.replace(/\s+/g, '').replace(/\\(?=[ˆ^])/g, '')
  if (!compact) return ''

  const repeatedEquationRhs = compact.match(/^([A-Z])=([A-Z]{2,})\2$/)
  if (repeatedEquationRhs) {
    return `${repeatedEquationRhs[1]}=${repeatedEquationRhs[2]}`
  }

  const exponentWithRendererTail = compact.match(
    /^([A-Z](?:(?:[ˆ^]\{?\d+\}?)|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)[A-Z]{1,2})[A-Z]{2,}$/
  )
  if (exponentWithRendererTail?.[1]) {
    return exponentWithRendererTail[1]
  }

  if (/^[A-Z][0-9]+[A-Z]+$/.test(compact)) {
    return compact.replace(/^([A-Z])([0-9]+)([A-Z]+)$/, '$1^$2$3')
  }

  if (/^[A-Z][0-9]+[ˆ^][A-Z]+$/.test(compact)) {
    return compact.replace(/^([A-Z])([0-9]+)[ˆ^]([A-Z]+)$/, '$1^$2$3')
  }

  return compact
}

const formulaLikePattern =
  /\b(?:[A-Z][0-9]+\\?[ˆ^]?(?:\s*[\/\\×]\s*[A-Z]+)+|[A-Z][0-9]+\\?[ˆ^]?[A-Z]+|[A-Z](?:\\?[ˆ^]\{?\d+\}?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)[A-Z]*|[A-Z]\s*\/\s*[A-Z]|[A-Z](?:\\?[ˆ^]\{?\d+\}?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?(?:\s*[+×=]\s*[A-Z]{1,4}(?:\\?[ˆ^]\{?\d+\}?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)+)\b/g

const explicitLatexCommandPattern =
  /(?:[A-Za-z](?:_\{[^{}]+\}|_[A-Za-z0-9]+|\^\{?[A-Za-z0-9]+\}?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*\s*=\s*)?\\(?:frac|sqrt|sum|int|lim|log|sin|cos|tan|cdot|times|div|le|ge|neq|approx)\b(?:\s*\{[^{}]*\}){0,3}(?:\s*[+\-=×*/]\s*[A-Za-z](?:_\{[^{}]+\}|_[A-Za-z0-9]+|\^\{?[A-Za-z0-9]+\}?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*)*/g

const explicitLatexScriptEquationPattern =
  /\b[A-Za-z](?:_\{[^{}]+\}|_[A-Za-z0-9]+|\^\{[^{}]+\}|\^[A-Za-z0-9]+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?:\s*[+\-=×*/]\s*[A-Za-z](?:_\{[^{}]+\}|_[A-Za-z0-9]+|\^\{[^{}]+\}|\^[A-Za-z0-9]+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)+\b/g

const collectFormulaLikeMatches = (text: string) => {
  formulaLikePattern.lastIndex = 0
  explicitLatexCommandPattern.lastIndex = 0
  explicitLatexScriptEquationPattern.lastIndex = 0

  return [
    ...Array.from(text.matchAll(explicitLatexCommandPattern)),
    ...Array.from(text.matchAll(explicitLatexScriptEquationPattern)),
    ...Array.from(text.matchAll(formulaLikePattern)),
  ].sort((left, right) => (left.index ?? 0) - (right.index ?? 0))
}

function createMathNode(
  doc: Document,
  content: string,
  options?: { blockAsInline?: boolean }
) {
  const normalized = normalizeLatexCandidate(content)
  const isBlock = !options?.blockAsInline
  const node = doc.createElement(isBlock ? 'div' : 'span')
  node.setAttribute('data-type', isBlock ? 'math-block' : 'math-inline')
  node.setAttribute('data-katex', normalized)
  node.setAttribute('class', isBlock ? 'math-block' : 'math-inline')
  if (!isBlock) {
    node.setAttribute('data-display-mode', 'false')
  }
  return node
}

const buildFormulaLikeFragment = (doc: Document, text: string) => {
  if (!/[A-Z](?:\\?[ˆ^]|[0-9⁰¹²³⁴⁵⁶⁷⁸⁹_\/+×=])|\\[A-Za-z]+/.test(text)) return null

  const matches = collectFormulaLikeMatches(text)
  if (!matches.length) return null

  const fragment = doc.createDocumentFragment()
  let index = 0
  let insertedMath = false

  for (const match of matches) {
    const start = match.index ?? 0
    if (start < index) continue
    const raw = match[0]
    const latex = normalizeFormulaLikeText(raw)
    if (!looksLikeValidLatex(latex)) continue

    if (start > index) {
      fragment.appendChild(doc.createTextNode(text.slice(index, start)))
    }
    fragment.appendChild(createMathNode(doc, latex, { blockAsInline: true }))
    insertedMath = true
    index = start + raw.length
  }

  if (!insertedMath) return null
  if (index < text.length) {
    fragment.appendChild(doc.createTextNode(text.slice(index)))
  }

  return fragment
}

const extractFormulaLikeLatexFromHtmlish = (value?: string | null) => {
  const plain = plainTextFromHtmlish(value)
  if (!plain || /[\u4e00-\u9fff]/.test(plain)) return ''

  formulaLikePattern.lastIndex = 0
  const candidates = Array.from(plain.matchAll(formulaLikePattern))
    .map((match) => normalizeFormulaLikeText(match[0]))
    .filter(looksLikeValidLatex)

  if (!candidates.length) return ''

  return candidates.sort((left, right) => {
    const score = (latex: string) =>
      latex.length +
      (latex.includes('^') ? 10 : 0) +
      (/[=+\/\\-]|\\times/.test(latex) ? 5 : 0)

    return score(right) - score(left)
  })[0]
}

const wrapFormulaLikeTextNodes = (doc: Document, root: Element) => {
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  let current = walker.nextNode()
  while (current) {
    textNodes.push(current as Text)
    current = walker.nextNode()
  }

  for (const textNode of textNodes) {
    const parentElement = textNode.parentElement
    if (!parentElement) continue
    if (
      parentElement.closest(
        '[data-type="math-inline"], [data-type="math-block"], .katex, pre, code, script, style'
      )
    ) {
      continue
    }

    const text = textNode.textContent || ''
    if (!/[A-Z](?:\\?[ˆ^]|[0-9⁰¹²³⁴⁵⁶⁷⁸⁹_\/+×=])|\\[A-Za-z]+/.test(text)) continue

    const matches = collectFormulaLikeMatches(text)
    if (!matches.length) continue

    const fragment = doc.createDocumentFragment()
    let index = 0
    for (const match of matches) {
      const start = match.index ?? 0
      if (start < index) continue
      const raw = match[0]
      const latex = normalizeFormulaLikeText(raw)
      if (!looksLikeValidLatex(latex)) continue

      if (start > index) {
        fragment.appendChild(doc.createTextNode(text.slice(index, start)))
      }
      fragment.appendChild(createMathNode(doc, latex, { blockAsInline: true }))
      index = start + raw.length
    }

    if (index === 0) continue
    if (index < text.length) {
      fragment.appendChild(doc.createTextNode(text.slice(index)))
    }
    textNode.replaceWith(fragment)
  }
}

const mathMlOperatorMap: Record<string, string> = {
  '−': '-',
  '–': '-',
  '—': '-',
  '∗': '*',
  '×': '\\times ',
  '÷': '\\div ',
  '±': '\\pm ',
  '∓': '\\mp ',
  '≤': '\\le ',
  '≥': '\\ge ',
  '≠': '\\ne ',
  '≈': '\\approx ',
  '·': '\\cdot ',
}

const getElementChildren = (element: Element) =>
  Array.from(element.children).filter(
    (child) => child.tagName.toLowerCase() !== 'annotation'
  )

const convertMathMlNodeToLatex = (node?: Element | null): string => {
  if (!node) return ''
  const tag = node.tagName.toLowerCase()
  const children = getElementChildren(node)

  switch (tag) {
    case 'math':
    case 'mrow':
    case 'semantics':
      return children.map(convertMathMlNodeToLatex).join('')
    case 'mi':
    case 'mn':
      return (node.textContent || '').trim()
    case 'mtext':
      return `\\text{${(node.textContent || '').trim()}}`
    case 'mo': {
      const text = (node.textContent || '').trim()
      return mathMlOperatorMap[text] ?? text
    }
    case 'msub': {
      const [base, sub] = children
      return `${convertMathMlNodeToLatex(base)}_{${convertMathMlNodeToLatex(sub)}}`
    }
    case 'msup': {
      const [base, sup] = children
      return `${convertMathMlNodeToLatex(base)}^{${convertMathMlNodeToLatex(sup)}}`
    }
    case 'msubsup': {
      const [base, sub, sup] = children
      return `${convertMathMlNodeToLatex(base)}_{${convertMathMlNodeToLatex(sub)}}^{${convertMathMlNodeToLatex(sup)}}`
    }
    case 'mfrac': {
      const [num, den] = children
      return `\\frac{${convertMathMlNodeToLatex(num)}}{${convertMathMlNodeToLatex(den)}}`
    }
    case 'msqrt': {
      const [body] = children
      return `\\sqrt{${convertMathMlNodeToLatex(body)}}`
    }
    case 'mroot': {
      const [body, index] = children
      return `\\sqrt[${convertMathMlNodeToLatex(index)}]{${convertMathMlNodeToLatex(body)}}`
    }
    case 'mfenced': {
      const open = node.getAttribute('open') || '('
      const close = node.getAttribute('close') || ')'
      return `${open}${children.map(convertMathMlNodeToLatex).join('')}${close}`
    }
    default:
      return children.map(convertMathMlNodeToLatex).join('') || (node.textContent || '').trim()
  }
}

export const extractLatexFromMathElement = (element: Element) => {
  const htmlElement = element as HTMLElement

  const latexSource = htmlElement.getAttribute('data-latex-source')
  const latexFromSource = extractFirstDelimitedLatex(latexSource)
  if (latexFromSource) {
    return latexFromSource
  }
  if (looksLikeValidLatex(latexSource)) {
    return normalizeLatexCandidate(latexSource)
  }
  const formulaLikeFromSource = extractFormulaLikeLatexFromHtmlish(latexSource)
  if (formulaLikeFromSource) {
    return formulaLikeFromSource
  }

  const dataKatex = htmlElement.getAttribute('data-katex')
  const dataKatexText = String(dataKatex || '').trim()
  const latexFromDataKatex = /^\${1,2}[\s\S]*\${1,2}$/.test(dataKatexText)
    ? extractFirstDelimitedLatex(dataKatex)
    : ''
  if (latexFromDataKatex) {
    return latexFromDataKatex
  }
  if (looksLikeValidLatex(dataKatex) && !String(dataKatex || '').includes('$')) {
    return normalizeLatexCandidate(dataKatex)
  }

  const annotation = element.querySelector('annotation[encoding="application/x-tex"]')
  const annotationText = annotation?.textContent || ''
  if (looksLikeValidLatex(annotationText) && !String(annotationText || '').includes('$')) {
    return normalizeLatexCandidate(annotationText)
  }

  const math = element.querySelector('math')
  if (math) {
    const latex = convertMathMlNodeToLatex(math)
    if (looksLikeValidLatex(latex)) {
      return normalizeLatexCandidate(latex)
    }
  }

  const formulaLikeFromDataKatex = extractFormulaLikeLatexFromHtmlish(dataKatex)
  if (formulaLikeFromDataKatex) {
    return formulaLikeFromDataKatex
  }

  const textContent = htmlElement.textContent || ''
  const latexFromText = extractFirstDelimitedLatex(textContent)
  if (latexFromText) {
    return latexFromText
  }
  if (looksLikeValidLatex(textContent)) {
    return normalizeLatexCandidate(textContent)
  }

  const fallback = dataKatex || annotationText || textContent
  if (containsLegacyRendererNoise(fallback)) {
    return ''
  }

  return looksLikeValidLatex(fallback) ? normalizeLatexCandidate(fallback) : ''
}

export const normalizeMathHtmlString = (input?: string | null) => {
  if (!input) return ''
  const text = String(input)

  const mightContainMath =
    /data-katex\s*=/.test(text) ||
    /data-type=["']math-(inline|block)["']/.test(text) ||
    /class=["'][^"']*\bmath-(inline|block)\b[^"']*["']/.test(text) ||
    /class=["'][^"']*\bkatex\b[^"']*["']/.test(text) ||
    /application\/x-tex/.test(text) ||
    /(?:<|&lt;)\s*span|spanclass|mord|mrel|mspace|mathnormal|data-mathjax|merror|mtext/i.test(text)

  if (!mightContainMath || typeof window === 'undefined') {
    return text
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div id="__math_root__">${text}</div>`, 'text/html')
  const root = doc.getElementById('__math_root__')
  if (!root) return text

  const candidates = Array.from(
    root.querySelectorAll(
      'span[data-type="math-inline"], div[data-type="math-block"], span.math-inline, div.math-block, span.katex, div.katex'
    )
  )

  const replaced = new Set<Element>()

  for (const element of candidates) {
    if (replaced.has(element)) continue

    const host =
      element.closest('span[data-type="math-inline"], div[data-type="math-block"], span.math-inline, div.math-block') ||
      element

    if (!host || replaced.has(host)) continue

    const isBlock =
      host.getAttribute('data-type') === 'math-block' ||
      host.tagName.toLowerCase() === 'div'

    const latex = extractLatexFromMathElement(host)
    if (!latex) {
      const pollutedSplitContent = splitPollutedMathElementContent(doc, host)
      if (pollutedSplitContent) {
        host.replaceWith(pollutedSplitContent)
        replaced.add(host)
        continue
      }

      const rawContent = getMathElementRawContent(host)
      if (containsLegacyRendererNoise(rawContent)) {
        const plain = stripLegacyTextFragments(plainTextFromHtmlish(rawContent).replace(/["']/g, ''))
        host.replaceWith(buildFormulaLikeFragment(doc, plain) || doc.createTextNode(plain))
        replaced.add(host)
      } else if (rawContent && !looksLikeValidLatex(rawContent)) {
        host.replaceWith(doc.createTextNode(invalidLatexFallbackText(rawContent)))
        replaced.add(host)
      }
      continue
    }

    const splitContent = splitMathElementContent(doc, host, latex)
    if (splitContent) {
      host.replaceWith(splitContent)
      replaced.add(host)
      continue
    }

    const normalizedNode = doc.createElement(isBlock ? 'div' : 'span')
    normalizedNode.setAttribute('data-type', isBlock ? 'math-block' : 'math-inline')
    normalizedNode.setAttribute('data-katex', latex)
    normalizedNode.setAttribute('class', isBlock ? 'math-block' : 'math-inline')
    if (!isBlock) {
      normalizedNode.setAttribute('data-display-mode', 'false')
    }

    host.replaceWith(normalizedNode)
    replaced.add(host)
  }

  root.normalize()
  cleanupLegacyTextArtifacts(root)
  cleanupAdjacentLegacyMathText(root)
  root.normalize()
  cleanupLegacyTextArtifacts(root)
  cleanupAdjacentLegacyMathText(root)
  cleanupDuplicateAdjacentMathNodes(root)
  cleanupTrailingTransportArtifacts(root)

  return root.innerHTML
}

const restoreEscapedText = (text: string) =>
  text.replace(/\uE000/g, '$').replace(/\\_/g, '_')

const findClosingDelimiter = (
  text: string,
  start: number,
  delimiter: '$' | '$$'
) => {
  let index = start
  while (index < text.length) {
    if (delimiter === '$$') {
      if (text[index] === '$' && text[index + 1] === '$') {
        return index
      }
      index += 1
      continue
    }

    if (text[index] === '$') {
      return index
    }
    if (text[index] === '\n') {
      return -1
    }
    index += 1
  }
  return -1
}

const buildFragmentFromText = (
  doc: Document,
  rawText: string,
  options?: { blockAsInline?: boolean }
) => {
  const fragment = doc.createDocumentFragment()
  const protectedText = rawText.replace(/\\\$/g, '\uE000')

  let index = 0
  let buffer = ''

  const flushBuffer = () => {
    if (!buffer) return
    fragment.appendChild(doc.createTextNode(restoreEscapedText(buffer)))
    buffer = ''
  }

  while (index < protectedText.length) {
    const char = protectedText[index]

    if (char !== '$') {
      buffer += char
      index += 1
      continue
    }

    const isBlock = protectedText[index + 1] === '$'
    const delimiter = isBlock ? '$$' : '$'
    const contentStart = index + delimiter.length
    const closeIndex = findClosingDelimiter(protectedText, contentStart, delimiter as '$' | '$$')

    if (closeIndex === -1) {
      buffer += delimiter
      index += delimiter.length
      continue
    }

    const content = protectedText.slice(contentStart, closeIndex)
    const restoredContent = restoreEscapedText(content)
    const normalizedLatex = normalizeLatexCandidate(restoredContent)
    if (!content.trim() || !looksLikeValidLatex(normalizedLatex)) {
      buffer += delimiter + content + delimiter
      index = closeIndex + delimiter.length
      continue
    }

    flushBuffer()
    fragment.appendChild(
      createMathNode(doc, normalizedLatex, {
        blockAsInline: isBlock ? options?.blockAsInline ?? true : true,
      })
    )
    index = closeIndex + delimiter.length
  }

  flushBuffer()
  return fragment
}

export const wrapMathTextOutsideMathHtml = (
  input?: string | null,
  options?: { blockAsInline?: boolean }
) => {
  if (!input) return ''
  const text = String(input)

  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(text)
  if (typeof window === 'undefined') {
    return text
  }

  if (!looksLikeHtml) {
    const doc = document.implementation.createHTMLDocument('')
    const container = doc.createElement('div')
    container.appendChild(buildFragmentFromText(doc, text, options))
    container.normalize()
    cleanupLegacyTextArtifacts(container)
    container.normalize()
    cleanupLegacyTextArtifacts(container)
    cleanupAdjacentLegacyMathText(container)
    cleanupDuplicateAdjacentMathNodes(container)
    cleanupTrailingTransportArtifacts(container)
    return container.innerHTML
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div id="__math_text_root__">${text}</div>`, 'text/html')
  const root = doc.getElementById('__math_text_root__')
  if (!root) return text

  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  let current = walker.nextNode()
  while (current) {
    textNodes.push(current as Text)
    current = walker.nextNode()
  }

  for (const textNode of textNodes) {
    const parentElement = textNode.parentElement
    if (!parentElement) continue

    if (
      parentElement.closest(
        '[data-type="math-inline"], [data-type="math-block"], .katex, pre, code, script, style, [record_id]'
      )
    ) {
      continue
    }

    if (!textNode.textContent || !textNode.textContent.includes('$')) {
      continue
    }

    const fragment = buildFragmentFromText(doc, textNode.textContent, options)
    textNode.replaceWith(fragment)
  }

  root.normalize()
  cleanupLegacyTextArtifacts(root)
  root.normalize()
  cleanupLegacyTextArtifacts(root)
  cleanupAdjacentLegacyMathText(root)
  cleanupDuplicateAdjacentMathNodes(root)
  cleanupTrailingTransportArtifacts(root)

  return root.innerHTML
}
