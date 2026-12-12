#!/usr/bin/env node

import { parseArgs } from 'node:util'

const { positionals } = parseArgs({ allowPositionals: true })

const [command] = positionals

switch (command) {
  case 'build': {
    build()
    break
  }

  case undefined: {
    console.error('Usage: next-env <command>')
    process.exitCode = 1
    break
  }

  default: {
    console.error(`Unknown command: ${command}`)
    process.exitCode = 1
  }
}

function build(): void {}
