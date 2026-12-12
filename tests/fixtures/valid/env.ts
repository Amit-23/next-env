const envSchema = Symbol.for('@strollby/next-env/env-schema')

function stringSchema(name) {
  return {
    safeParse(value) {
      return typeof value === 'string'
        ? { success: true, data: value }
        : {
            success: false,
            error: { message: `Expected ${name}, received ${typeof value}` },
          }
    },
  }
}

export const env = {
  [envSchema]: {
    server: {
      DATABASE_URL: stringSchema('DATABASE_URL'),
    },
  },
}
