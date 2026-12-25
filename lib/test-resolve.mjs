// Lets `node --test` read the app's own imports, which leave off ".ts" and use "@/". No test library needed.
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

registerHooks({
  resolve(name, context, next) {
    const path = name.startsWith('@/') ? resolve(name.slice(2)) : name.startsWith('.') && context.parentURL ? fileURLToPath(new URL(name, context.parentURL)) : ''
    return path && existsSync(`${path}.ts`) ? next(pathToFileURL(`${path}.ts`).href, context) : next(name, context)
  },
})
