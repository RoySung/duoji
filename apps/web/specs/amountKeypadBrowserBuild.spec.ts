import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import type { evaluateAmount } from '../src/components/AmountKeypad/calculation'

it('evaluates amounts after compilation with the browser Babel configuration', () => {
  const { transformFileSync } = createRequire(require.resolve('babel-jest'))(
    '@babel/core'
  )
  const cwd = resolve(__dirname, '..')
  const { code } = transformFileSync(
    resolve(cwd, 'src/components/AmountKeypad/calculation.ts'),
    {
      cwd,
      envName: 'development',
      caller: {
        name: 'babel-loader',
        isDev: true,
        isServer: false,
        supportsStaticESM: false,
      },
    }
  )
  const moduleExports = {} as { evaluateAmount: typeof evaluateAmount }
  runInNewContext(code, { exports: moduleExports, require })

  expect(moduleExports.evaluateAmount('1.234')?.amount).toBe(1.234)
  expect(moduleExports.evaluateAmount('1.005+0')?.amount).toBe(1.01)
})
