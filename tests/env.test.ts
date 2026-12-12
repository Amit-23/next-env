import { afterEach, describe, expect, it, vi } from 'vitest'
import { createEnv, validateEnv, z } from '../src'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('createEnv()', () => {
  it('reads values from process.env through each getter', () => {
    vi.stubEnv('DATABASE_URL', 'postgres://localhost:5432/db')
    vi.stubEnv('PORT', '3000')
    vi.stubEnv('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'pk_test_public')
    vi.stubEnv('RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY', 'rpk_test_public')

    const env = createEnv({
      server: {
        DATABASE_URL: z.url(),
        PORT: z.number(),
      },
      build: {
        NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
      },
      clientRuntime: {
        RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
      },
    })

    expect(env.server('DATABASE_URL')).toBe('postgres://localhost:5432/db')
    expect(env.server('PORT')).toBe('3000')
    expect(env.client('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY')).toBe(
      'pk_test_public',
    )
    expect(env.runtime('RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY')).toBe(
      'rpk_test_public',
    )
  })

  it('returns undefined for unset variables', () => {
    delete process.env.MISSING_ENV_VAR

    const env = createEnv({
      server: {
        MISSING_ENV_VAR: z.string(),
      },
    })

    expect(env.server('MISSING_ENV_VAR')).toBeUndefined()
  })

  it('reads runtime variables from window when window is defined', () => {
    vi.stubGlobal('window', {
      RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: 'from-window',
    })
    vi.stubEnv('RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY', 'from-process')

    const env = createEnv({
      clientRuntime: {
        RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
      },
    })

    expect(env.runtime('RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY')).toBe(
      'from-window',
    )
  })

  it('reads runtime variables from process.env when window is undefined', () => {
    vi.stubEnv('RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY', 'from-process')

    const env = createEnv({
      clientRuntime: {
        RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
      },
    })

    expect(env.runtime('RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY')).toBe(
      'from-process',
    )
  })
})

describe('validateEnv()', () => {
  const options = {
    server: {
      DATABASE_URL: z.url(),
      OPEN_AI_API_KEY: z.string(),
    },
    build: {
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
    },
    clientRuntime: {
      RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
    },
  }

  it('returns no issues when every variable is valid', () => {
    const issues = validateEnv(options, {
      DATABASE_URL: 'postgres://localhost:5432/db',
      OPEN_AI_API_KEY: 'sk-test',
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test',
      RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: 'rpk_test',
    })

    expect(issues).toEqual([])
  })

  it('collects issues from every group', () => {
    const issues = validateEnv(options, {})

    expect(issues).toEqual([
      {
        group: 'server',
        key: 'DATABASE_URL',
        message: 'Expected URL string, received undefined',
      },
      {
        group: 'server',
        key: 'OPEN_AI_API_KEY',
        message: 'Expected string, received undefined',
      },
      {
        group: 'build',
        key: 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
        message: 'Expected string, received undefined',
      },
      {
        group: 'clientRuntime',
        key: 'RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY',
        message: 'Expected string, received undefined',
      },
    ])
  })

  it('reports invalid values', () => {
    const issues = validateEnv(options, {
      DATABASE_URL: 'not a url',
      OPEN_AI_API_KEY: 'sk-test',
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test',
      RUNTIME_PUBLIC_CLERK_PUBLISHABLE_KEY: 'rpk_test',
    })

    expect(issues).toEqual([
      {
        group: 'server',
        key: 'DATABASE_URL',
        message: 'Invalid URL, received "not a url"',
      },
    ])
  })
})
