/**
 * Máscara e validação pura de data de nascimento (DD/MM/AAAA, colagem ISO ou ano isolado AAAA).
 */

export interface ParsedBirthDate {
  display: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
}

export function formatBirthDateDisplay(day: string, month: string, year: string): string {
  if (!day && !month && year) return year;
  if (!day && !month) return '';
  if (!month && !year) return day;
  if (!year) return `${day}/${month}`;
  return `${day}/${month}/${year}`;
}

export function parseBirthDateInput(raw: string): ParsedBirthDate {
  const trimmed = raw.trim();
  if (!trimmed) return { display: '', birthDay: '', birthMonth: '', birthYear: '' };

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return { display: `${d}/${m}/${y}`, birthDay: d, birthMonth: m, birthYear: y };
  }

  const digits = trimmed.replace(/\D/g, '').slice(0, 8);
  if (!trimmed.includes('/') && digits.length === 4 && /^(19|20)\d{2}$/.test(digits)) {
    return { display: digits, birthDay: '', birthMonth: '', birthYear: digits };
  }

  const birthDay = digits.slice(0, 2);
  const birthMonth = digits.slice(2, 4);
  const birthYear = digits.slice(4, 8);
  const display = digits.length <= 2 ? birthDay : digits.length <= 4 ? `${birthDay}/${birthMonth}` : `${birthDay}/${birthMonth}/${birthYear}`;
  return { display, birthDay, birthMonth, birthYear };
}

function validateYearOnly(birthYear: string): string | null {
  const y = Number(birthYear);
  const currentYear = new Date().getFullYear();
  return /^\d{4}$/.test(birthYear) && y >= 1900 && y <= currentYear ? null : 'Ano inválido (1900–atual)';
}

function validateFullCalendarDate(d: number, m: number, y: number): string | null {
  const date = new Date(y, m - 1, d);
  const isValidCal = y >= 1900 && m >= 1 && m <= 12 && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
  if (!isValidCal) return 'Data de nascimento inválida';
  return date > new Date() ? 'A data de nascimento não pode ser futura' : null;
}

export function validateBirthDateParts(birthDay: string, birthMonth: string, birthYear: string): string | null {
  if (!birthDay && !birthMonth && !birthYear) return null;
  if (!birthDay && !birthMonth && birthYear) return validateYearOnly(birthYear);
  if (birthDay.length < 2 || birthMonth.length < 2 || birthYear.length < 4) {
    return 'Informe DD/MM/AAAA ou apenas o ano (AAAA)';
  }
  return validateFullCalendarDate(Number(birthDay), Number(birthMonth), Number(birthYear));
}
