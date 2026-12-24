import { useEffect, useMemo, useState } from 'react'
import type { Editor } from '../../../src'
import type { Lang } from '../i18n'
import { Inspector } from './Inspector'
import type { EditorSignal, InspectorSource } from './telemetry'
import { buildTelemetry, type InspectorTimings } from './buildTelemetry'
import { setInspectorLocale } from './locale'

let editorCount = 0

interface SevenInspectorProps {
  editor: Editor
  timings: InspectorTimings
  lang: Lang
}

const readCursor = (state: Editor['state']) => {
  const { $from } = state.selection
  const path: string[] = []
  for (let depth = 0; depth <= $from.depth; depth += 1) {
    path.push($from.node(depth).type.name)
  }
  const marks = (state.storedMarks ?? $from.marks()).map((mark) => mark.type.name)
  return { path, marks }
}

export function SevenInspector({ editor, timings, lang }: SevenInspectorProps) {
  setInspectorLocale(lang)
  const editorId = useMemo(() => {
    editorCount += 1
    return editorCount
  }, [editor])
  const [signal, setSignal] = useState<EditorSignal>({
    editorId,
    path: [],
    marks: [],
    docTick: 0,
  })

  const source = useMemo<InspectorSource>(() => {
    const data = buildTelemetry(editor, timings)
    return {
      id: editorId,
      read: () => data.telemetry,
      nodeTypes: data.nodeTypes,
      markTypes: data.markTypes,
    }
  }, [editor, editorId, timings])

  useEffect(() => {
    let timer: number | null = null
    let docTick = 0
    const publish = () => {
      setSignal({ editorId, ...readCursor(editor.state), docTick })
    }
    const schedule = () => {
      if (timer !== null) return
      timer = window.setTimeout(() => {
        timer = null
        publish()
      }, 100)
    }
    const onTransaction = ({ transaction }: { transaction: { docChanged: boolean } }) => {
      if (transaction.docChanged) docTick += 1
      schedule()
    }
    publish()
    editor.on('transaction', onTransaction)
    return () => {
      if (timer !== null) window.clearTimeout(timer)
      editor.off('transaction', onTransaction)
    }
  }, [editor, editorId])

  return <Inspector source={source} signal={signal} />
}
