import { expect, test } from '@playwright/test'
import {
  clearLocalData,
  createAccountBookAndSkipOnboarding,
} from './helpers/onboarding'

test('opens and saves account book settings from the drawer on touch devices', async ({
  page,
}) => {
  await clearLocalData(page)
  const originalName = 'Mobile Account Book'
  const updatedName = 'Renamed Mobile Book'
  await createAccountBookAndSkipOnboarding(page, originalName)

  const header = page.getByTestId('app-header')
  await header.getByRole('button', { name: originalName }).tap()
  const drawer = page.getByRole('dialog', { name: 'Account books' })
  await drawer.getByRole('link', { name: 'Edit', exact: true }).tap()
  await expect(page).toHaveURL(/\/account-books\/[^/?]+\/settings$/)
  await expect(drawer).toBeHidden()

  const name = page.getByLabel('Name', { exact: true })
  await expect(name).toHaveValue(originalName)
  await name.fill(updatedName)
  await page.getByRole('button', { name: 'Save', exact: true }).tap()
  await expect(header.getByRole('button', { name: updatedName })).toBeVisible()
})
