import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import {
  AmountField,
  AmountKeypadFooter,
  AmountKeypadProvider,
} from './AmountKeypad'

function TestDialog({ autoFocus = false }: { autoFocus?: boolean }) {
  const [first, setFirst] = useState(100)
  const [second, setSecond] = useState(50)

  return (
    <section role="dialog" aria-label="Payer details">
      <AmountKeypadProvider>
        <AmountField
          label="Amount"
          member="Alex"
          autoFocus={autoFocus}
          amount={first}
          onCommit={setFirst}
        />
        <AmountField
          label="Amount"
          member="Sam"
          amount={second}
          onCommit={setSecond}
        />
        <div data-testid="committed">
          {first} / {second}
        </div>
        <AmountKeypadFooter>
          <button type="button">Save details</button>
        </AmountKeypadFooter>
      </AmountKeypadProvider>
    </section>
  )
}

function press(name: string) {
  const keypad = screen.getByRole('group', { name: 'Amount keypad' })
  fireEvent.click(within(keypad).getByRole('button', { name }))
}

it('commits on Done and restores the form actions after the keypad exits', async () => {
  render(<TestDialog autoFocus />)

  const field = screen.getByRole('textbox', { name: 'Amount · Alex' })
  expect(field.getAttribute('inputmode')).toBe('none')
  for (const key of ['Add', '5', '0', 'Multiply', '2', 'Equals']) press(key)

  expect(screen.getByRole('status').textContent).toBe('Result 200')
  expect(screen.getByTestId('committed').textContent).toBe('100 / 50')
  const keypad = screen.getByRole('group', { name: 'Amount keypad' })
  press('Done')
  expect(screen.getByTestId('committed').textContent).toBe('200 / 50')
  expect(keypad.hasAttribute('inert')).toBe(true)
  expect(screen.queryByRole('button', { name: 'Save details' })).toBeNull()
  expect(
    await screen.findByRole('button', { name: 'Save details' })
  ).toBeTruthy()
  expect(keypad.isConnected).toBe(false)
})

it('discards the draft when changing members or cancelling', () => {
  render(<TestDialog />)
  const first = screen.getByRole('textbox', { name: 'Amount · Alex' })
  const second = screen.getByRole('textbox', { name: 'Amount · Sam' })

  expect(screen.queryByRole('group', { name: 'Amount keypad' })).toBeNull()
  fireEvent.click(first)
  press('6')
  fireEvent.click(second)
  expect(screen.getByText('Sam')).toBeTruthy()
  fireEvent.change(second, { target: { value: '12/0' } })
  press('Done')
  expect(screen.getByRole('alert').textContent).toContain('valid amount')
  press('Cancel')
  expect(screen.getByTestId('committed').textContent).toBe('100 / 50')

  fireEvent.click(second)
  fireEvent.change(second, { target: { value: '1.234' } })
  fireEvent.keyDown(second, { key: 'Enter' })
  expect(screen.getByTestId('committed').textContent).toBe('100 / 1.234')
})

it('continues a preview with a physical operator key', () => {
  render(<TestDialog autoFocus />)
  const field = screen.getByRole('textbox', { name: 'Amount · Alex' })
  fireEvent.change(field, { target: { value: '1/3' } })
  fireEvent.keyDown(field, { key: '=' })
  fireEvent.keyDown(field, { key: '*' })
  press('3')
  fireEvent.keyDown(field, { key: 'Enter' })
  expect(screen.getByTestId('committed').textContent).toBe('1 / 50')
})
