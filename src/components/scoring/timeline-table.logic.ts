/**
 * Bug 3 — determina se um dado set (1-based) é um Match Tiebreak decisivo
 * para o formato em questão.
 *
 * O engine só cria o N-ésimo set quando o placar de sets já chegou ao empate
 * que exige o MT (1x1 ou 2x2), portanto basta checar o número do set e o formato:
 *   - MATCH_TB_10              → sempre (único set, sempre MT)
 *   - BEST_OF_3_MATCH_TB,
 *     SHORT_SET_2V2_NO_AD,
 *     BEST_OF_3_NO_AD          → 3º set
 *   - BEST_OF_5                → 5º set (Grand Slam super-tiebreak)
 */
export function isSetMatchTiebreak(format: string | undefined, setNumber: number): boolean {
  if (!format) return false;
  if (format === 'MATCH_TB_10') return true;
  if (
    (format === 'BEST_OF_3_MATCH_TB' ||
      format === 'SHORT_SET_2V2_NO_AD' ||
      format === 'BEST_OF_3_NO_AD') &&
    setNumber === 3
  ) return true;
  if ((format === 'BEST_OF_5' || format === 'BEST_OF_5_MATCH_TB') && setNumber === 5) return true;
  return false;
}
