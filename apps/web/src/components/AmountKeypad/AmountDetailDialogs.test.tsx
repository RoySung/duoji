import { HeroUIProvider } from '@heroui/react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import PaidByDetailModal from '@/components/TransactionModal/PaidByDetailModal'
import SplitDetailModal from '@/components/TransactionModal/SplitDetailModal'
import type { User } from '@/entities/user'
import {
  AmountField,
  AmountKeypadFooter,
  AmountKeypadProvider,
} from './AmountKeypad'

const users: User[] = ['Alex', 'Sam'].map((name) => ({
  id: name.toLowerCase(),
  name,
  accountBookId: 'book',
  type: 'virtual',
  createdAt: 0,
  updatedAt: 0,
}))
const original = users.map((user, index) => ({
  userId: user.id,
  userType: user.type,
  amount: index === 0 ? 100 : 50,
}))

it('shows no live difference when the previewed member amounts equal the total', () => {
  render(
    <HeroUIProvider disableAnimation>
      <SplitDetailModal
        amount={0.03}
        isOpen
        onOpenChange={jest.fn()}
        onSplitDetailChange={jest.fn()}
        splitDetail={original.map((entry) => ({ ...entry, amount: 0.01 }))}
        users={users}
      />
    </HeroUIProvider>
  )

  expect(screen.getByText('Amount still to allocate: 0.01')).toBeTruthy()
  const amount = screen.getByRole('textbox', { name: 'Amount · Alex' })
  fireEvent.click(amount)
  fireEvent.change(amount, { target: { value: '0.02' } })

  expect(
    screen.queryByText(/Amount (still to allocate|over the total)/)
  ).toBeNull()
})

it.each(['payer', 'split'])(
  'applies the correct member amounts in the %s dialog before saving',
  async (kind) => {
    const onSave = jest.fn()
    const modalProps = {
      amount: 150,
      onOpenChange: jest.fn(),
      users,
    }
    const renderModal = (isOpen: boolean, detail = original) => (
      <HeroUIProvider disableAnimation>
        <AmountKeypadProvider>
          <AmountField label="Transaction total" amount={150} onCommit={onSave} />
          <AmountKeypadFooter>Transaction actions</AmountKeypadFooter>
          {kind === 'payer' ? (
            <PaidByDetailModal
              {...modalProps}
              isOpen={isOpen}
              paidByDetail={detail}
              onPaidByDetailChange={onSave}
            />
          ) : (
            <SplitDetailModal
              {...modalProps}
              isOpen={isOpen}
              splitDetail={detail}
              onSplitDetailChange={onSave}
            />
          )}
        </AmountKeypadProvider>
      </HeroUIProvider>
    )
    const { rerender } = render(renderModal(false))
    fireEvent.click(screen.getByRole('textbox', { name: /Transaction total/ }))
    const parentKeypad = screen.getByRole('group', { name: 'Amount keypad' })
    rerender(renderModal(true))
    expect(parentKeypad.hasAttribute('inert')).toBe(true)

    const dialog = within(await screen.findByRole('dialog'))
    const alex = dialog.getByRole('textbox', {
      name: 'Amount · Alex',
    }) as HTMLInputElement
    const sam = dialog.getByRole('textbox', {
      name: 'Amount · Sam',
    }) as HTMLInputElement
    const keypad = () =>
      within(dialog.getByRole('group', { name: 'Amount keypad' }))
    expect(dialog.queryByRole('group', { name: 'Amount keypad' })).toBeNull()

    const amountSurface = alex.closest('[data-slot="input-wrapper"]')!
    fireEvent.click(amountSurface)
    expect(keypad().getByRole('button', { name: 'Done' })).toBeTruthy()
    fireEvent.change(alex, { target: { value: '90/0' } })
    fireEvent.click(sam)
    expect(keypad().getByRole('alert')).toBeTruthy()
    expect(alex.value).toBe('90÷0')
    expect(sam.value).toBe('50')

    fireEvent.click(keypad().getByRole('button', { name: 'Clear' }))
    fireEvent.click(keypad().getByRole('button', { name: '1' }))
    fireEvent.click(keypad().getByRole('button', { name: '2' }))
    fireEvent.click(keypad().getByRole('button', { name: '5' }))
    if (kind === 'payer') fireEvent.click(sam)
    else act(() => sam.focus())
    expect(alex.value).toBe('125')
    rerender(renderModal(true, original.map((entry) => ({ ...entry }))))
    expect(alex.value).toBe('125')
    expect(sam.value).toBe('50')
    expect(keypad().getByText('Sam')).toBeTruthy()
    expect(dialog.getByText('Amount over the total: 25')).toBeTruthy()
    fireEvent.change(sam, { target: { value: '200' } })
    expect(dialog.getByText('Amount over the total: 175')).toBeTruthy()
    fireEvent.change(sam, { target: { value: '200+' } })
    expect(dialog.queryByText('Amount over the total: 25')).toBeNull()
    fireEvent.click(keypad().getByRole('button', { name: 'Cancel' }))
    expect(alex.value).toBe('125')
    expect(sam.value).toBe('50')
    await dialog.findByRole('button', { name: 'Save' })
    fireEvent.click(sam)
    fireEvent.change(sam, { target: { value: '20' } })
    expect(dialog.getByText('Amount still to allocate: 5')).toBeTruthy()
    fireEvent.click(keypad().getByRole('button', { name: 'Done' }))
    expect(dialog.getByText('Amount still to allocate: 5')).toBeTruthy()
    await dialog.findByRole('button', { name: 'Save' })
    fireEvent.click(sam)
    fireEvent.change(sam, { target: { value: '50/5' } })
    expect(dialog.queryByText('Amount still to allocate: 5')).toBeNull()
    expect(dialog.queryByText('Amount still to allocate: 15')).toBeNull()
    fireEvent.click(keypad().getByRole('button', { name: 'Equals' }))
    expect(dialog.getByText('Amount still to allocate: 15')).toBeTruthy()
    fireEvent.change(sam, { target: { value: '50/2' } })
    expect(dialog.queryByText('Amount still to allocate: 5')).toBeNull()
    fireEvent.click(keypad().getByRole('button', { name: 'Done' }))
    expect(dialog.queryByText('Amount still to allocate: 5')).toBeNull()
    expect(onSave).not.toHaveBeenCalled()
    fireEvent.click(await dialog.findByRole('button', { name: 'Save' }))
    expect(onSave).toHaveBeenCalledWith([
      { ...original[0], amount: 125 },
      { ...original[1], amount: 25 },
    ])
  }
)
