import { defineConfig } from 'tsdown'

export default defineConfig({
  platform: 'neutral',
  entry: ['src/index.ts', 'src/cli.ts'],
  deps: {
    neverBundle: [/^node:/],
  },
  dts: true,
  exports: {
    exclude: ['cli'],
  },
  // ...config options
})
