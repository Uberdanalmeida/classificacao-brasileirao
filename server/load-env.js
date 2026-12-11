import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const localEnvFile = resolve(projectRoot, '.env.local')
const envFile = resolve(projectRoot, '.env')

if (existsSync(localEnvFile)) {
  process.loadEnvFile(localEnvFile)
} else if (existsSync(envFile)) {
  process.loadEnvFile(envFile)
}
