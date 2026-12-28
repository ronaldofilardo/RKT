import { expect, type Page } from '@playwright/test';

export async function acceptSignupTerms(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Termos de Uso' }).click();

  const dialog = page.getByRole('dialog', { name: 'Termos e Privacidade' });
  await expect(dialog).toBeVisible();

  const scrollBox = dialog.getByTestId('terms-modal-scroll');
  await scrollBox.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    el.dispatchEvent(new Event('scroll'));
  });
  await expect(dialog.getByTestId('terms-modal-instruction')).toContainText(
    /Termos lidos|Ambos os documentos lidos/,
  );

  await dialog.getByRole('button', { name: 'Política de Privacidade' }).click();
  await expect(scrollBox).toContainText('1. Dados Coletados');
  await scrollBox.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    el.dispatchEvent(new Event('scroll'));
  });

  const agreeButton = dialog.getByRole('button', { name: 'Concordo' });
  await expect(agreeButton).toBeEnabled();
  await agreeButton.click();

  await expect(page.locator('#signup-terms-checkbox')).toBeChecked();
}
