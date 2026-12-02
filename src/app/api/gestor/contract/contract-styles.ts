/** Estilos CSS inline para impressão do contrato HTML do clube. */
export const CONTRACT_STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Georgia', serif;
    font-size: 11pt;
    line-height: 1.65;
    color: #1a1a1a;
    background: #fff;
    padding: 40px;
    max-width: 800px;
    margin: 0 auto;
  }
  .no-print { margin-bottom: 24px; }
  .header { display: flex; align-items: center; gap: 16px; margin-bottom: 32px; border-bottom: 2px solid #1a1a1a; padding-bottom: 16px; }
  .header-logo { width: 68px; height: 68px; object-fit: contain; flex-shrink: 0; }
  .header-text { flex: 1; text-align: center; }
  .header h1 { font-size: 14pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
  .header p { font-size: 9pt; color: #555; margin-top: 4px; }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
  .party-box { border: 1px solid #ccc; border-radius: 4px; padding: 16px; }
  .party-box h2 { font-size: 10pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 6px; }
  .party-box p { font-size: 10pt; margin: 3px 0; }
  .party-box span { font-weight: bold; }
  .acceptance-box { border: 1px solid #ccc; border-radius: 4px; padding: 16px; margin-bottom: 28px; background: #fafafa; }
  .acceptance-box h2 { font-size: 10pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 6px; }
  .acceptance-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
  .acceptance-box p { font-size: 10pt; margin: 2px 0; }
  .acceptance-box span { font-weight: bold; }
  .clauses h3 { font-size: 11pt; font-weight: bold; margin: 20px 0 8px; }
  .clauses h4 { font-size: 10.5pt; font-weight: bold; margin: 14px 0 6px; }
  .clauses p { text-align: justify; margin-bottom: 6px; font-size: 10.5pt; }
  .clauses li { margin-left: 20px; margin-bottom: 4px; font-size: 10.5pt; text-align: justify; }
  .signature { margin-top: 48px; display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
  .sig-block { border-top: 1px solid #1a1a1a; padding-top: 8px; }
  .sig-block p { font-size: 10pt; }
  .page-break { page-break-before: always; }
  .footer { margin-top: 40px; font-size: 9pt; color: #888; text-align: center; border-top: 1px solid #eee; padding-top: 12px; }
  @media print {
    .no-print { display: none !important; }
    body { padding: 20px; }
  }
`;
