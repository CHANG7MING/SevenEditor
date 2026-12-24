import { copyFileSync, cpSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

mkdirSync(dist, { recursive: true })
copyFileSync(resolve(root, 'src/styles.css'), resolve(dist, 'style.css'))

const katexDist = resolve(root, 'node_modules/katex/dist')
copyFileSync(resolve(katexDist, 'katex.min.css'), resolve(dist, 'katex.css'))
cpSync(resolve(katexDist, 'fonts'), resolve(dist, 'fonts'), { recursive: true })
console.log('Copied styles -> dist/style.css, KaTeX CSS + fonts -> dist/katex.css, dist/fonts')
