import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RuntimeEnvScript } from '../src'

const scriptProps = vi.hoisted(() => ({
  current: undefined as Record<string, unknown> | undefined,
}))

vi.mock('next/script', async () => {
  const { createElement: create } = await import('react')

  return {
    default: (props: Record<string, unknown>) => {
      scriptProps.current = props
      const { strategy, ...rest } = props
      void strategy
      return create('script', rest)
    },
  }
})

beforeEach(() => {
  scriptProps.current = undefined
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('RuntimeEnvScript', () => {
  it('exposes every RUNTIME_PUBLIC variable with beforeInteractive', () => {
    vi.stubEnv('RUNTIME_PUBLIC_FIRST', 'first')
    vi.stubEnv('RUNTIME_PUBLIC_SECOND', 'second')
    vi.stubEnv('SECRET_VALUE', 'secret')

    const html = renderToStaticMarkup(createElement(RuntimeEnvScript))

    expect(html).toContain('window["RUNTIME_PUBLIC_FIRST"]="first";')
    expect(html).toContain('window["RUNTIME_PUBLIC_SECOND"]="second";')
    expect(html).not.toContain('SECRET_VALUE')
    expect(scriptProps.current?.strategy).toBe('beforeInteractive')
  })

  it('forwards a nonce and custom script props', () => {
    vi.stubEnv('RUNTIME_PUBLIC_VALUE', 'value')

    const html = renderToStaticMarkup(
      createElement(RuntimeEnvScript, {
        nonce: 'test-nonce',
        nextScriptProps: { strategy: 'afterInteractive', id: 'runtime-env' },
      }),
    )

    expect(html).toContain('nonce="test-nonce"')
    expect(html).toContain('id="runtime-env"')
    expect(scriptProps.current?.strategy).toBe('afterInteractive')
    expect(scriptProps.current?.nonce).toBe('test-nonce')
  })

  it('can render a plain script tag instead of next/script', () => {
    vi.stubEnv('RUNTIME_PUBLIC_VALUE', 'value')

    const html = renderToStaticMarkup(
      createElement(RuntimeEnvScript, {
        nonce: 'test-nonce',
        disableNextScript: true,
      }),
    )

    expect(scriptProps.current).toBeUndefined()
    expect(html).toContain('nonce="test-nonce"')
    expect(html).toContain('window["RUNTIME_PUBLIC_VALUE"]="value";')
  })
})
