import { describe, expect, it } from 'vitest'
import { getRuntimeEnvScript, getRuntimePublicEnv } from '../src'

describe('runtime env', () => {
  it('collects only RUNTIME_PUBLIC variables', () => {
    expect(
      getRuntimePublicEnv({
        RUNTIME_PUBLIC_VALUE: 'value',
        NEXT_PUBLIC_VALUE: 'next',
        SECRET_VALUE: 'secret',
        RUNTIME_PUBLIC_UNDEFINED: undefined,
      }),
    ).toEqual({ RUNTIME_PUBLIC_VALUE: 'value' })
  })

  it('builds safe window assignments', () => {
    expect(getRuntimeEnvScript({ RUNTIME_PUBLIC_VALUE: '</script>' })).toBe(
      'window["RUNTIME_PUBLIC_VALUE"]="\\u003c/script>";',
    )
  })
})
