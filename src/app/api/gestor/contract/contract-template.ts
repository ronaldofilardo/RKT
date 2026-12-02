import { CONTRACT_STYLES } from './contract-styles';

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
  legalRepName: string | null;
  legalRepCpf: string | null;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

export function formatCnpj(cnpj: string | null | undefined): string {
  if (!cnpj) return 'Não informado';
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length !== 14) return cnpj;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

/** Gera HTML imprimível do contrato padrão do clube com escape contra XSS. */
export function buildContractHtml(ct: ContractClubData): string {
  const addr = ct.address ?? {};
  const rawAddr = [addr.rua, addr.numero, addr.complemento, addr.bairro, addr.cidade, addr.estado, addr.cep]
    .filter(Boolean).join(', ') || 'Não informado';
  const today = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const esc = (v: string | null | undefined, fallback = 'Não informado') => escapeHtml(v || fallback);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Contrato de Prestação de Serviços — RKT</title>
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
    <h1>Contrato de Prestação de Serviços de Plataforma</h1>
    <p>Instrumento A.1 — Versão 1.0</p>
  </div>
  <div class="parties">
    <div class="party-box">
      <h2>Contratada (Plataforma)</h2>
      <p><span>Razão Social:</span> RKT Tecnologia Esportiva Ltda.</p>
      <p><span>CNPJ:</span> [CNPJ DA RKT]</p>
      <p><span>Endereço:</span> Curitiba, PR</p>
      <p><span>E-mail:</span> contato@rkt.com.br</p>
      <p><span>Foro:</span> Comarca de Curitiba/PR</p>
    </div>
    <div class="party-box">
      <h2>Contratante (Clube / Academia)</h2>
      <p><span>Nome Fantasia:</span> ${esc(ct.name)}</p>
      <p><span>Razão Social:</span> ${esc(ct.legalName)}</p>
      <p><span>CNPJ:</span> ${escapeHtml(formatCnpj(ct.cnpj))}</p>
      <p><span>Endereço:</span> ${escapeHtml(rawAddr)}</p>
      <p><span>E-mail:</span> ${esc(ct.email)}</p>
      <p><span>Telefone:</span> ${esc(ct.phone)}</p>
      <p><span>Representante:</span> ${esc(ct.legalRepName)}</p>
      <p><span>CPF Rep.:</span> ${esc(ct.legalRepCpf)}</p>
    </div>
  </div>
  <div class="page-break"></div>
  <div class="clause"><h3>Cláusula 1 — Objeto</h3><p>[CLÁUSULAS A INSERIR — texto jurídico do instrumento A.1 será injetado nesta seção após aprovação final pela equipe jurídica.]</p></div>
  <div class="clause"><h3>Cláusula 2 — Plano, Billing e Reajuste</h3><p>[A INSERIR]</p></div>
  <div class="clause"><h3>Cláusula 3 — Inadimplência, Suspensão e Rescisão</h3><p>[A INSERIR]</p></div>
  <div class="clause"><h3>Cláusula 4 — Dados após Rescisão</h3><p>[A INSERIR]</p></div>
  <div class="clause"><h3>Cláusula 5 — Corresponsabilidade</h3><p>[A INSERIR]</p></div>
  <div class="clause"><h3>Cláusula 6 — Foro e Resolução de Conflitos</h3><p>Fica eleito o foro da Comarca de Curitiba, Estado do Paraná, para dirimir quaisquer litígios decorrentes deste instrumento, com renúncia expressa a qualquer outro, por mais privilegiado que seja.</p></div>
  <div class="signature">
    <div class="sig-block"><p><strong>Contratada</strong></p><p>RKT Tecnologia Esportiva Ltda.</p><p style="margin-top:40px;">_________________________________</p><p>Assinatura / Aceite digital</p></div>
    <div class="sig-block"><p><strong>Contratante</strong></p><p>${esc(ct.legalRepName || ct.name)}</p><p style="margin-top:40px;">_________________________________</p><p>Aceite qualificado na plataforma</p></div>
  </div>
  <div class="footer">Gerado em ${escapeHtml(today)} · Plataforma RKT · Instrumento A.1 v1.0</div>
</body>
</html>`;
}
