import { test, expect } from '@playwright/test'

import {
  clearLocalData,
  createAccountBookAndSkipOnboarding,
} from './helpers/onboarding'

test.describe('transaction modal mobile layout', () => {
  test.beforeEach(async ({ page }) => {
    await clearLocalData(page)
  })

  test('opens the amount keypad, previews arithmetic, and supports cancel and confirm', async ({
    page,
  }) => {
    await createAccountBookAndSkipOnboarding(page, 'Mobile Modal Book', {
      name: 'Mobile Modal User',
      email: 'mobile-modal@example.com',
    })

    const createButton = page.getByRole('button', { name: 'New Transaction' })
    await expect(createButton).toBeVisible()
    await createButton.click()

    const dialog = page.getByRole('dialog').first()
    const heading = page.getByRole('heading', { name: 'New Transaction' })
    const amountInput = dialog.locator(
      '[data-onboarding-anchor="transaction-form-amount"] input'
    )
    const submitButton = dialog.locator(
      '[data-onboarding-anchor="transaction-form-submit"] button'
    )
    const viewport = page.viewportSize()

    await expect(dialog).toBeVisible()
    await expect(heading).toBeVisible()
    await expect(amountInput).toHaveAttribute('inputmode', 'none')
    const keypad = dialog.getByRole('group', { name: 'Amount keypad' })
    await expect(keypad).toBeVisible()
    await expect(submitButton).toBeHidden()

    const boxBeforeFocus = await dialog.boundingBox()

    expect(viewport).not.toBeNull()
    expect(boxBeforeFocus).not.toBeNull()
    expect(boxBeforeFocus?.height ?? 0).toBeGreaterThan(
      (viewport?.height ?? 0) * 0.6
    )
    expect(boxBeforeFocus?.y ?? Number.POSITIVE_INFINITY).toBeLessThan(
      (viewport?.height ?? 0) * 0.3
    )

    for (const key of [
      '1',
      '0',
      '0',
      'Add',
      '5',
      '0',
      'Multiply',
      '2',
      'Equals',
    ]) {
      await keypad.getByRole('button', { name: key, exact: true }).tap()
    }

    await expect(keypad.getByRole('status')).toHaveText('Result 200')
    await expect(amountInput).toHaveValue('100+50×2')

    const exitHeights = keypad.evaluate((panel) => {
      const heights: number[] = []
      return new Promise<number[]>((resolve) => {
        const sample = () => {
          if (!panel.isConnected) {
            resolve(heights)
            return
          }
          if (panel.hasAttribute('inert')) {
            heights.push(panel.getBoundingClientRect().height)
          }
          requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      })
    })
    await keypad.getByRole('button', { name: 'Cancel', exact: true }).tap()
    await expect(keypad).toBeHidden()
    const heights = await exitHeights
    expect(heights.length).toBeGreaterThan(1)
    expect(heights[0] - heights[heights.length - 1]).toBeGreaterThan(20)
    await expect(amountInput).toHaveValue('0')
    await expect(submitButton).toBeDisabled()

    await amountInput.tap()
    await amountInput.fill('100÷3')
    await keypad.getByRole('button', { name: 'Done', exact: true }).tap()
    await expect(amountInput).toHaveValue('33.33')
    await expect(submitButton).toBeEnabled()
  })

  test('keeps solid transaction actions white in their computed foreground', async ({
    page,
  }) => {
    await createAccountBookAndSkipOnboarding(page, 'Button Foreground Book', {
      name: 'Button Foreground User',
      email: 'button-foreground@example.com',
    })

    await page.getByRole('button', { name: 'New Transaction' }).click()

    const createDialog = page.getByRole('dialog').first()
    const amountInput = createDialog.locator(
      '[data-onboarding-anchor="transaction-form-amount"] input'
    )
    const submitButton = createDialog.locator(
      '[data-onboarding-anchor="transaction-form-submit"] button'
    )

    await expect(submitButton).toBeHidden()
    await amountInput.fill('150')
    await createDialog
      .getByRole('button', { name: 'Done', exact: true })
      .click()
    await expect(submitButton).toHaveCSS('color', 'rgb(255, 255, 255)')
    await expect(submitButton).toBeEnabled()
    await submitButton.click()
    await expect(createDialog).toBeHidden()

    const transactionRow = page
      .getByTestId('transaction-list')
      .getByRole('button')
      .first()
    await transactionRow.click()

    const editDialog = page.getByRole('dialog').first()
    const deleteButton = editDialog.getByRole('button', { name: 'Delete' })

    await expect(deleteButton).toBeVisible()
    await expect(deleteButton).toHaveCSS('color', 'rgb(255, 255, 255)')
  })

  test('opens the keypad from the full amount field in payer and split details', async ({
    page,
  }) => {
    const name = 'Mobile Detail User'
    await createAccountBookAndSkipOnboarding(page, 'Mobile Detail Book', {
      name,
      email: 'mobile-detail@example.com',
    })
    await page.getByRole('button', { name: 'New Transaction' }).tap()
    const parent = page.getByRole('dialog', { name: 'New Transaction' })
    const total = parent.locator(
      '[data-onboarding-anchor="transaction-form-amount"] input'
    )

    await total.fill('50')
    await parent.getByRole('button', { name: 'Done', exact: true }).tap()

    for (const [button, heading] of [
      ['Paid By', 'Payer Details'],
      ['Split With', 'Split Detail'],
    ]) {
      await total.tap()
      await expect(
        parent.getByRole('group', { name: 'Amount keypad' })
      ).toBeVisible()
      await parent.getByRole('button', { name: button, exact: true }).tap()
      const detail = page.getByRole('dialog', { name: heading })
      const row = detail.locator('[data-amount-member]').filter({ hasText: name })
      const field = row.locator('[data-slot="input-wrapper"]')
      await expect(field).toBeVisible()
      await expect(parent.locator('[data-amount-keypad]')).toHaveCount(0)

      const aligned = await row.evaluate((card) => {
        const [member, amount] = Array.from(card.children, (child) =>
          child.getBoundingClientRect()
        )
        return (
          member.right <= amount.left &&
          member.top < amount.bottom &&
          amount.top < member.bottom
        )
      })
      expect(aligned).toBe(true)

      await field.tap({ position: { x: 8, y: 8 } })
      const keypad = detail.getByRole('group', { name: 'Amount keypad' })
      await expect(keypad).toContainText(name)
      const memberAmount = field.getByRole('textbox')
      await keypad.getByRole('button', { name: '3', exact: true }).tap()
      await keypad.getByRole('button', { name: '5', exact: true }).tap()
      await expect(detail.getByText('Amount still to allocate: 15')).toBeVisible()
      await keypad.getByRole('button', { name: 'Done', exact: true }).tap()
      const save = detail.getByRole('button', { name: 'Save', exact: true })
      await expect(save).toBeDisabled()
      await expect(memberAmount).toHaveValue('35')

      await memberAmount.tap()
      await expect(detail.getByText('Amount still to allocate: 15')).toBeVisible()
      await keypad.getByRole('button', { name: '5', exact: true }).tap()
      await keypad.getByRole('button', { name: '0', exact: true }).tap()
      await keypad.getByRole('button', { name: 'Done', exact: true }).tap()
      await save.tap()
      await expect(detail).toBeHidden()
    }
  })
})
