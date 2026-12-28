import { test, expect } from '@playwright/test';
import { acceptSignupTerms } from '../helpers/accept-terms';

const PASSWORD = 'Teste123!';

function generateValidCpf(): string {
  const digits: number[] = [];
  for (let i = 0; i < 9; i++) digits.push(Math.floor(Math.random() * 10));
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += digits[i] * (10 - i);
  let dv = 11 - (sum % 11);
  if (dv >= 10) dv = 0;
  digits.push(dv);
  sum = 0;
  for (let i = 0; i < 10; i++) sum += digits[i] * (11 - i);
  dv = 11 - (sum % 11);
  if (dv >= 10) dv = 0;
  digits.push(dv);
  return digits.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function generateValidCnpj(): string {
  const digits: number[] = [];
  for (let i = 0; i < 12; i++) digits.push(Math.floor(Math.random() * 10));
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += digits[i] * w1[i];
  let dv = 11 - (sum % 11);
  if (dv >= 10) dv = 0;
  digits.push(dv);
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  sum = 0;
  for (let i = 0; i < 13; i++) sum += digits[i] * w2[i];
  dv = 11 - (sum % 11);
  if (dv >= 10) dv = 0;
  digits.push(dv);
  return digits.join('').replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

test.describe('Onboarding no primeiro login', () => {
  test('cadastro, seis etapas do onboarding e chegada ao painel', async ({ page }) => {
    const email = `onboarding.e2e.${Date.now()}@rkt.com`;

    // 1. Cadastro de um atleta novo (sem flag de onboarding no navegador).
    await page.goto('/signup');
    await page.getByLabel('Nome completo').fill('Atleta Onboarding Playwright');
    await page.getByLabel('E-mail ou CPF').fill(email);
    await page.getByLabel('Senha', { exact: true }).fill(PASSWORD);
    await page.locator('#signup-role-select').selectOption('ATLETA');
    await page.getByLabel('Data de nascimento do atleta *').fill('1990-01-01');
    await page.getByRole('button', { name: 'Prefiro começar grátis primeiro' }).click();
    await acceptSignupTerms(page);
    await page.getByRole('button', { name: 'Criar conta' }).click();

    // 2. Auto-login do signup leva direto ao onboarding do atleta.
    await page.waitForURL(/\/onboarding\?.*perfil=ATLETA/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Início e menu' })).toBeVisible();

    // 3. Percorre as seis etapas atuais do perfil Atleta.
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Configurar partida e formato' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Minhas Partidas e Relatórios' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Fluxo de anotação em 2–3 toques' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Atalhos operacionais do footer' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Treino: desfecho, modal e Undo' })).toBeVisible();

    await page.getByRole('checkbox', { name: 'Não mostrar esta introdução novamente' }).check();
    await page.getByRole('button', { name: 'Concluir' }).click();

    // 4. Chega ao painel do atleta e grava a flag local.
    await page.waitForURL(/\/atleta$/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Início e menu' })).toHaveCount(0);

    const onboardingKeys = await page.evaluate(() =>
      Object.keys(window.localStorage).filter((key) => key.startsWith('rkt_onboarded_')),
    );
    expect(onboardingKeys).toHaveLength(1);

    // 5. A introdução não se repete em uma nova visita direta.
    await page.goto('/onboarding');
    await page.waitForURL(/\/atleta$/, { timeout: 20_000 });
  });

  test('pular introdução vai direto ao painel e não repete', async ({ page }) => {
    const email = `onboarding.pular.e2e.${Date.now()}@rkt.com`;

    // 1. Cadastro de um atleta novo.
    await page.goto('/signup');
    await page.getByLabel('Nome completo').fill('Atleta Pular Introducao');
    await page.getByLabel('E-mail ou CPF').fill(email);
    await page.getByLabel('Senha', { exact: true }).fill(PASSWORD);
    await page.locator('#signup-role-select').selectOption('ATLETA');
    await page.getByLabel('Data de nascimento do atleta *').fill('1990-01-01');
    await page.getByRole('button', { name: 'Prefiro começar grátis primeiro' }).click();
    await acceptSignupTerms(page);
    await page.getByRole('button', { name: 'Criar conta' }).click();

    // 2. Auto-login do signup leva ao onboarding do atleta.
    await page.waitForURL(/\/onboarding\?.*perfil=ATLETA/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Início e menu' })).toBeVisible();

    // 3. Marca para não repetir e pula a introdução na primeira etapa.
    await page.getByRole('checkbox', { name: 'Não mostrar esta introdução novamente' }).check();
    await page.getByRole('button', { name: 'Pular Introdução' }).click();

    // 4. Chega ao painel do atleta e grava a flag local.
    await page.waitForURL(/\/atleta$/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Início e menu' })).toHaveCount(0);

    const onboardingKeys = await page.evaluate(() =>
      Object.keys(window.localStorage).filter((key) => key.startsWith('rkt_onboarded_')),
    );
    expect(onboardingKeys).toHaveLength(1);

    // 5. A introdução não se repete em uma nova visita direta.
    await page.goto('/onboarding');
    await page.waitForURL(/\/atleta$/, { timeout: 20_000 });
  });

  test('gestor cadastro, seis etapas do onboarding e chegada ao painel do CT', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    const email = `gestor.e2e.${Date.now()}@rkt.com`;
    const cnpj = generateValidCnpj();
    const cpf = generateValidCpf();
    const legalRepEmail = `gestor.resp.e2e.${Date.now()}@rkt.com`;

    // 1. Cadastro de gestor (abre o modal de clube).
    await page.goto('/signup?perfil=GESTOR');
    await page.getByLabel('Nome completo').fill('Gestor Teste');
    await page.getByLabel('E-mail ou CPF').fill(email);
    await page.getByLabel('Senha', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Prefiro começar grátis primeiro' }).click();
    await acceptSignupTerms(page);
    await page.getByRole('button', { name: 'Avançar: cadastrar clube' }).click();

    // 2. Modal step 1: dados do clube e responsável legal.
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('CNPJ').fill(cnpj);
    await dialog.getByLabel('Razão Social').fill('CT E2E Ltda');
    await dialog.getByLabel('Nome Fantasia (Academia)').fill('CT E2E');
    await dialog.getByLabel('Telefone').first().fill('(11) 98765-4321');
    await dialog.getByLabel('E-mail institucional').fill(`ct.e2e.${Date.now()}@rkt.com`);
    await dialog.getByLabel('Rua').fill('Rua das Flores');
    await dialog.getByLabel('Número').fill('123');
    await dialog.getByLabel('Complemento').fill('Sala 1');
    await dialog.getByLabel('Bairro').fill('Centro');
    await dialog.getByLabel('Cidade').fill('São Paulo');
    await dialog.getByLabel('Estado (UF)').fill('SP');
    await dialog.getByLabel('CEP').fill('01310-000');
    await dialog.getByLabel('Nome completo').fill('João Silva E2E');
    await dialog.getByLabel('CPF').fill(cpf);
    await dialog.getByLabel('E-mail', { exact: true }).fill(legalRepEmail);
    await dialog.getByLabel('Telefone').last().fill('(11) 98765-4321');

    await dialog.getByRole('button', { name: 'Avançar para Responsável' }).click();

    // 3. Modal step 2: responsável (mesmo que o legal) e senha.
    await dialog
      .getByRole('checkbox', {
        name: 'O responsável pelo sistema é o mesmo representante legal da PJ',
      })
      .check();
    await dialog.getByPlaceholder('Mínimo 8 caracteres').fill(PASSWORD);
    await dialog.getByPlaceholder('Repita a senha').fill(PASSWORD);
    await dialog.getByRole('button', { name: 'Concluir Cadastro do Clube' }).click();

    // 4. Auto-login do gestor leva ao onboarding do CT (compilação cold de /clube/gestor no next dev pode demorar >20s).
    await page.waitForURL(/\/onboarding\?.*perfil=GESTOR/, { timeout: 45_000 });
    await expect(page.getByRole('heading', { name: 'Governança e painel do clube' })).toBeVisible();

    // 5. Percorre as seis etapas atuais do perfil Gestor.
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Treinadores e links de primeiro acesso' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Base de atletas e conformidade ECA' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Partidas: criar, designar e Anotar' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Anotação ao vivo e offline-first' })).toBeVisible();
    await page.getByRole('button', { name: 'Avançar' }).click();
    await expect(page.getByRole('heading', { name: 'Controles operacionais do footer' })).toBeVisible();

    await page.getByRole('checkbox', { name: 'Não mostrar esta introdução novamente' }).check();
    await page.getByRole('button', { name: 'Concluir' }).click();

    // 6. Chega ao painel do gestor e grava a flag local.
    await page.waitForURL(/\/clube\/gestor$/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Governança e painel do clube' })).toHaveCount(0);

    const onboardingKeys = await page.evaluate(() =>
      Object.keys(window.localStorage).filter((key) => key.startsWith('rkt_onboarded_')),
    );
    expect(onboardingKeys).toHaveLength(1);

    // 7. A introdução não se repete em uma nova visita direta.
    await page.goto('/onboarding');
    await page.waitForURL(/\/clube\/gestor$/, { timeout: 20_000 });
  });
});
