import { readFileSync } from 'fs';
import { join } from 'path';

export interface ContractAcceptanceData {
  acceptedAt: Date | string;
  documentVersion: string | null;
  legalRepName: string | null;
  legalRepCpf: string | null;
  userName: string | null;
  userEmail: string | null;
  userCpf: string | null;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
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

export function formatAcceptanceSection(acceptance: ContractAcceptanceData | null | undefined): string {
  if (!acceptance) {
    return `<section class="acceptance-box"><h2>ACEITE DIGITAL</h2><p>Aceite digital ainda não registrado.</p></section>`;
  }
  const esc = (v: string | null | undefined, fallback = 'Não informado') => escapeHtml(v || fallback);
  const dt = new Date(acceptance.acceptedAt);
  const dateTime = Number.isNaN(dt.getTime())
    ? 'Não informado'
    : dt.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const userName = acceptance.userName || acceptance.legalRepName;
  const userCpf = acceptance.legalRepCpf || acceptance.userCpf;
  return `<section class="acceptance-box">
    <h2>ACEITE DIGITAL</h2>
    <div class="acceptance-grid">
      <p><span>Data e Hora do Aceite:</span> ${escapeHtml(dateTime)}</p>
      <p><span>Versão do Contrato:</span> ${esc(acceptance.documentVersion, '1.0')}</p>
      <p><span>Usuário que Aceitou:</span> ${esc(userName)}</p>
      <p><span>CPF:</span> ${esc(userCpf)}</p>
      <p><span>E-mail:</span> ${esc(acceptance.userEmail)}</p>
    </div>
  </section>`;
}

function formatMarkdownBlock(block: string): string {
  const trimmed = block.trim();
  if (!trimmed || trimmed === '---') return '';
  if (trimmed.startsWith('## ')) return `<h3>${trimmed.slice(3)}</h3>`;
  if (trimmed.startsWith('### ')) return `<h4>${trimmed.slice(4)}</h4>`;
  const lines = trimmed.split(/\r?\n/).map((line) => {
    const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
    return formatted.startsWith('- ') ? `<li>${formatted.slice(2)}</li>` : formatted;
  });
  return lines.some((l) => l.startsWith('<li>'))
    ? lines.map((l) => (l.startsWith('<li>') ? l : `<p>${l}</p>`)).join('\n')
    : `<p>${lines.join('<br>')}</p>`;
}

/** Carrega e converte em HTML as cláusulas do Contrato A.1 a partir da Cláusula 1. */
export function renderContractClauses(publishedDate: string): string {
  const templatePath = join(process.cwd(), 'docs', 'legal', 'CONTRATO_A1_CLUBE_ACADEMIA.md');
  const raw = readFileSync(templatePath, 'utf-8');
  const startIdx = raw.indexOf('## Cláusula 1');
  const body = (startIdx >= 0 ? raw.slice(startIdx) : raw)
    .replace(/\[data de publicação\]/g, publishedDate)
    .replace(/---\s*\*Versão[\s\S]*$/m, '');
  const blocks = body.split(/\r?\n\r?\n/).map(formatMarkdownBlock).filter(Boolean);
  return `<div class="clauses">${blocks.join('\n')}</div>`;
}
