import { evaluateAmount, normalizeAmountExpression } from './calculation'

describe('amount keypad arithmetic', () => {
  it.each([
    ['100+50*2', 200],
    ['100/5/2', 10],
    ['12-3*2-1', 5],
    ['10/3', 3.33],
    ['1.005+0', 1.01],
    ['0.1+0.2', 0.3],
    ['1.234', 1.234],
  ])('commits %s as %s', (expression, amount) => {
    expect(evaluateAmount(expression)?.amount).toBe(amount)
  })

  it('continues from the exact result after equals', () => {
    const first = evaluateAmount('1/3')
    if (!first) throw new Error('Expected a result for 1/3')
    expect(evaluateAmount(first.text + '*3', first)?.amount).toBe(1)
  })

  it.each(['', '100/0', '1+', '1.2.3', '2**3', '2e3'])(
    'leaves %j available for correction',
    (expression) => {
      expect(evaluateAmount(expression)).toBeNull()
    }
  )

  it('normalizes pasted amounts and localized operator glyphs', () => {
    expect(normalizeAmountExpression('1,000 × 2 ÷ 4 − 1')).toBe('1000*2/4-1')
  })
})
