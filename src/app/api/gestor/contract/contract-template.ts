import { CONTRACT_STYLES } from './contract-styles';
import {
  type ContractAcceptanceData,
  escapeHtml,
  formatAcceptanceSection,
  formatCnpj,
  renderContractClauses,
} from './contract-clauses';

export type { ContractAcceptanceData };
export { escapeHtml, formatCnpj };

export interface ClubAddress {
  rua?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  estado?: string | null;
  cep?: string | null;
}

export interface ContractClubData {
  name: string;
  legalName: string | null;
  cnpj: string | null;
  email: string | null;
  phone: string | null;
  address: ClubAddress | null;
}

/** Gera HTML imprimível do contrato A.1 do clube com aceite digital e escape contra XSS. */
export function buildContractHtml(ct: ContractClubData, acceptance?: ContractAcceptanceData | null): string {
  const esc = (v: string | null | undefined, fallback = 'Não informado') => escapeHtml(v || fallback);
  const addr = ct.address ?? {};
  const rawAddr = [addr.rua, addr.numero, addr.complemento, addr.bairro, addr.cidade, addr.estado, addr.cep]
    .filter(Boolean).join(', ') || 'Não informado';
  const today = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const clausesHtml = renderContractClauses(today);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Contrato de Prestação de Serviços — RKT (A.1)</title>
  <style>${CONTRACT_STYLES}</style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()" style="padding:8px 16px;background:#1a1a1a;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:13px;">
      Imprimir / Salvar como PDF
    </button>
    <span style="margin-left:12px;font-size:12px;color:#666;">Use Ctrl+P → Salvar como PDF para gerar o arquivo.</span>
  </div>
  <div class="header">
    <img src="/brand/logo.webp" alt="Logo RKT" class="header-logo" />
    <div class="header-text">
      <h1>CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE PLATAFORMA</h1>
      <p>Instrumento A.1 — Versão 1.0</p>
    </div>
  </div>
  <div class="parties">
    <section class="party-box">
      <h2>CONTRATADA (PLATAFORMA)</h2>
      <p><span>Razão Social:</span> BE SMART LTDA</p>
      <p><span>CNPJ:</span> 55.405.487/0001-84</p>
      <p><span>Endereço:</span> Av. República Argentina, 2773, Curitiba/PR, CEP 81480-270</p>
      <p><span>E-mail:</span> suporte@omni-sistemas.com</p>
      <p><span>Foro:</span> Comarca de Curitiba/PR</p>
    </section>
    <section class="party-box">
      <h2>CONTRATANTE (CLUBE / ACADEMIA)</h2>
      <p><span>Nome Fantasia:</span> ${esc(ct.name)}</p>
      <p><span>Razão Social:</span> ${esc(ct.legalName)}</p>
      <p><span>CNPJ:</span> ${escapeHtml(formatCnpj(ct.cnpj))}</p>
      <p><span>Endereço:</span> ${escapeHtml(rawAddr)}</p>
      <p><span>E-mail:</span> ${esc(ct.email)}</p>
      <p><span>Telefone:</span> ${esc(ct.phone)}</p>
    </section>
  </div>
  ${formatAcceptanceSection(acceptance)}
  ${clausesHtml}
  <div class="footer">Gerado em ${escapeHtml(today)} · Plataforma RKT (BE SMART LTDA) · Instrumento A.1 v1.0</div>
</body>
</html>`;
}
