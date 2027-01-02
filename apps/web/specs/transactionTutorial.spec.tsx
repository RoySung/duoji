import { Modal, ModalContent, ModalHeader } from '@heroui/react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import TransactionTutorial from '../src/components/onboarding/TransactionTutorial'

jest.mock('next/router', () => ({
  useRouter: () => ({ query: { id: 'book-1', onboarding: '6' } }),
}))

jest.mock('../src/stores/accountBook', () => ({
  useAccountBookStore: (select: (state: { accountBooks: [] }) => unknown) =>
    select({ accountBooks: [] }),
}))

function TransactionTourExample() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <TransactionTutorial>
      <button
        data-onboarding-anchor="create-transaction"
        onClick={() => setIsOpen(true)}
        type="button"
      >
        New Transaction
      </button>
      <Modal isOpen={isOpen} disableAnimation hideCloseButton>
        <ModalContent>
          <ModalHeader>New Transaction</ModalHeader>
          <label data-onboarding-anchor="transaction-form-amount">
            Amount
            <input autoFocus />
          </label>
        </ModalContent>
      </Modal>
    </TransactionTutorial>
  )
}

it('keeps the amount instructions accessible inside the open transaction dialog', async () => {
  const scrollIntoView = HTMLElement.prototype.scrollIntoView
  HTMLElement.prototype.scrollIntoView = jest.fn()

  try {
    render(<TransactionTourExample />)
    fireEvent.click(screen.getByRole('button', { name: 'New Transaction' }))

    await screen.findByText('Enter the amount')
    const dialog = within(
      screen.getByRole('dialog', { name: 'New Transaction' })
    )
    expect(dialog.getByRole('heading', { name: 'Enter the amount' })).toBeTruthy()
  } finally {
    HTMLElement.prototype.scrollIntoView = scrollIntoView
  }
})

it('lets the amount field and keypad receive pointer events while the tour measures them', async () => {
  const scrollIntoView = HTMLElement.prototype.scrollIntoView
  HTMLElement.prototype.scrollIntoView = jest.fn()

  try {
    render(<TransactionTourExample />)
    fireEvent.click(screen.getByRole('button', { name: 'New Transaction' }))
    await screen.findByRole('heading', { name: 'Enter the amount' })

    const maskClickArea = document.querySelector<SVGElement>(
      '.reactour__mask rect[style*="clip-path"]'
    )
    expect(maskClickArea?.style.pointerEvents).toBe('none')
  } finally {
    HTMLElement.prototype.scrollIntoView = scrollIntoView
  }
})
