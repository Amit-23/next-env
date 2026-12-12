import { describe, expect, expectTypeOf, it } from 'vitest'
import { v, ValidationError, type Infer } from '../src'

describe('v.string()', () => {
  it('accepts strings', () => {
    expect(v.string().parse('hello')).toBe('hello')
    expect(v.string().parse('')).toBe('')
  })

  it('rejects non-strings', () => {
    for (const [input, type] of [
      [42, 'number'],
      [true, 'boolean'],
      [null, 'null'],
      [undefined, 'undefined'],
      [[], 'array'],
      [{}, 'object'],
    ] as const) {
      expect(v.string().safeParse(input)).toEqual({
        success: false,
        error: new ValidationError([
          { path: [], message: `Expected string, received ${type}` },
        ]),
      })
    }
  })

  it('throws from parse', () => {
    expect(() => v.string().parse(42)).toThrow(ValidationError)
    expect(() => v.string().parse(42)).toThrow(
      'Expected string, received number',
    )
  })
})

describe('v.number()', () => {
  it('accepts finite numbers', () => {
    expect(v.number().parse(0)).toBe(0)
    expect(v.number().parse(-1.5)).toBe(-1.5)
    expect(v.number().parse(Number.MAX_SAFE_INTEGER)).toBe(
      Number.MAX_SAFE_INTEGER,
    )
  })

  it('rejects non-numbers', () => {
    expect(v.number().safeParse('1')).toMatchObject({
      success: false,
      error: { message: 'Expected number, received string' },
    })
    expect(v.number().safeParse(null)).toMatchObject({
      success: false,
      error: { message: 'Expected number, received null' },
    })
  })

  it('rejects NaN and infinity', () => {
    expect(v.number().safeParse(Number.NaN)).toMatchObject({
      success: false,
      error: { message: 'Expected a finite number, received NaN' },
    })
    expect(v.number().safeParse(Number.POSITIVE_INFINITY)).toMatchObject({
      success: false,
      error: { message: 'Expected a finite number, received Infinity' },
    })
  })
})

describe('v.boolean()', () => {
  it('accepts booleans', () => {
    expect(v.boolean().parse(true)).toBe(true)
    expect(v.boolean().parse(false)).toBe(false)
  })

  it('rejects truthy and falsy non-booleans', () => {
    expect(v.boolean().safeParse(1)).toMatchObject({
      success: false,
      error: { message: 'Expected boolean, received number' },
    })
    expect(v.boolean().safeParse('true')).toMatchObject({
      success: false,
      error: { message: 'Expected boolean, received string' },
    })
    expect(v.boolean().safeParse(undefined)).toMatchObject({
      success: false,
      error: { message: 'Expected boolean, received undefined' },
    })
  })
})

describe('v.url()', () => {
  it('accepts absolute URLs', () => {
    expect(v.url().parse('https://example.com')).toBe('https://example.com')
    expect(v.url().parse('http://localhost:3000/path?q=1#hash')).toBe(
      'http://localhost:3000/path?q=1#hash',
    )
  })

  it('rejects relative and malformed URLs', () => {
    expect(v.url().safeParse('/relative')).toMatchObject({
      success: false,
      error: { message: 'Invalid URL, received "/relative"' },
    })
    expect(v.url().safeParse('not a url')).toMatchObject({
      success: false,
      error: { message: 'Invalid URL, received "not a url"' },
    })
  })

  it('rejects non-strings', () => {
    expect(v.url().safeParse(42)).toMatchObject({
      success: false,
      error: { message: 'Expected URL string, received number' },
    })
  })
})

describe('v.enum()', () => {
  it('accepts allowed string values', () => {
    const schema = v.enum(['development', 'staging', 'production'])

    expect(schema.parse('staging')).toBe('staging')
    expect(schema.safeParse('development')).toEqual({
      success: true,
      data: 'development',
    })
  })

  it('accepts allowed number values', () => {
    const schema = v.enum([1, 2, 3])

    expect(schema.parse(2)).toBe(2)
  })

  it('rejects values outside the enum', () => {
    const schema = v.enum(['a', 'b'])

    expect(schema.safeParse('c')).toMatchObject({
      success: false,
      error: {
        message: 'Invalid enum value. Expected "a" | "b", received "c"',
      },
    })
    expect(schema.safeParse(1)).toMatchObject({
      success: false,
      error: {
        message: 'Invalid enum value. Expected "a" | "b", received 1',
      },
    })
  })

  it('infers the union of allowed values', () => {
    const schema = v.enum(['red', 'green', 3])

    expectTypeOf<Infer<typeof schema>>().toEqualTypeOf<'red' | 'green' | 3>()
  })
})

describe('safeParse()', () => {
  it('returns the parsed data on success', () => {
    expect(v.number().safeParse(7)).toEqual({ success: true, data: 7 })
  })

  it('returns a ValidationError with issues on failure', () => {
    const result = v.string().safeParse(false)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toBeInstanceOf(ValidationError)
      expect(result.error.name).toBe('ValidationError')
      expect(result.error.issues).toEqual([
        { path: [], message: 'Expected string, received boolean' },
      ])
    }
  })
})
