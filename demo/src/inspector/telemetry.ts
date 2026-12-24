export interface TelemetryTimer {
  name: string
  duration: number
  status: string
}

export interface Telemetry {
  metadata: {
    displayName: string
    package: string
    group?: string | null
    description?: string
    additional?: Record<string, unknown>
  }
  injectedSlices: { name: string; value: unknown }[]
  consumedSlices: { name: string; value: unknown }[]
  recordedTimers: TelemetryTimer[]
  waitTimers: TelemetryTimer[]
}

export interface InspectorSource {
  id: number
  read: () => Telemetry[]
  nodeTypes: string[]
  markTypes: string[]
}

export interface EditorSignal {
  editorId: number
  path: string[]
  marks: string[]
  docTick: number
}
