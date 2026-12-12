import type { Infer, Schema } from './schema'

export type EnvGroup = Record<string, Schema<unknown>>

export interface EnvOptions {
  server?: EnvGroup
  build?: EnvGroup
  clientRuntime?: EnvGroup
}

export type EnvGroupName = keyof EnvOptions

const envSchema: unique symbol = Symbol.for('@strollby/next-env/env-schema')

export type EnvGetter<Group extends EnvGroup> = <
  Key extends keyof Group & string,
>(
  key: Key,
) => Infer<Group[Key]> | undefined

export interface Env<Options extends EnvOptions> {
  server: EnvGetter<NonNullable<Options['server']>>
  client: EnvGetter<NonNullable<Options['build']>>
  runtime: EnvGetter<NonNullable<Options['clientRuntime']>>
  [envSchema]: Options
}

function createGetter<Group extends EnvGroup>(): EnvGetter<Group> {
  return (key) => process.env[key] as unknown as Infer<Group[typeof key]> | undefined
}

function createRuntimeGetter<Group extends EnvGroup>(): EnvGetter<Group> {
  return (key) => {
    if (typeof window === 'undefined') {
      return process.env[key] as unknown as Infer<Group[typeof key]> | undefined
    }

    return (window as unknown as Record<string, unknown>)[key] as
      | Infer<Group[typeof key]>
      | undefined
  }
}

export function createEnv<Options extends EnvOptions>(
  options: Options,
): Env<Options> {
  return {
    server: createGetter(),
    client: createGetter(),
    runtime: createRuntimeGetter(),
    [envSchema]: options,
  }
}

export interface EnvValidationIssue {
  group: EnvGroupName
  key: string
  message: string
}

export function validateEnv(
  options: EnvOptions,
  source: Record<string, string | undefined> = process.env,
): EnvValidationIssue[] {
  const issues: EnvValidationIssue[] = []

  const groups = [
    ['server', options.server],
    ['build', options.build],
    ['clientRuntime', options.clientRuntime],
  ] as const

  for (const [group, schemas] of groups) {
    if (!schemas) {
      continue
    }

    for (const [key, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(source[key])
      if (!result.success) {
        issues.push({ group, key, message: result.error.message })
      }
    }
  }

  return issues
}

export function isEnv<Options extends EnvOptions = EnvOptions>(
  value: unknown,
): value is Env<Options> {
  return typeof value === 'object' && value !== null && envSchema in value
}

export function getEnvOptions<Options extends EnvOptions>(
  env: Env<Options>,
): Options {
  return env[envSchema]
}
