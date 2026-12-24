import { common, createLowlight } from 'lowlight'

export const lowlight = createLowlight(common)

export const CODE_LANGUAGES = lowlight.listLanguages().slice().sort()
