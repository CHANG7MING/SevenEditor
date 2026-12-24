export interface SlashTriggerMatch {
  query: string
  /** Offset of the "/" inside the text passed to matchSlashTrigger. */
  slashOffset: number
}

const SLASH_TRIGGER = /(?:^|\s)\/([^\s\/]*)$/

/**
 * Matches a "/" that starts the current text line or follows whitespace.
 * Slashes inside words and URLs (https://...) are ignored.
 */
export function matchSlashTrigger(text: string): SlashTriggerMatch | null {
  const match = SLASH_TRIGGER.exec(text)
  if (!match) return null
  const query = match[1] ?? ''
  return {
    query,
    slashOffset: text.length - query.length - 1,
  }
}

export function filterSlashItems<T extends { title: string; keywords?: string[] }>(
  items: T[],
  query: string,
): T[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return items
  return items.filter((item) => {
    const haystack = [item.title, ...(item.keywords ?? [])].join(' ').toLowerCase()
    return haystack.includes(needle)
  })
}
