/**
 * Lógica de validação e estado do modal de onboarding de Gestor.
 */

import { isValidCnpj } from '@/lib/validators/cnpj.validator';
import { isValidCpf } from '@/lib/validators/cpf.validator';
import { isValidPhone } from '@/lib/validators/phone.validator';
import { isValidEmail } from '@/lib/validators/email.validator';
import { isValidCep } from '@/lib/validators/cep.validator';
import { isValidUf } from '@/lib/validators/uf.validator';

export interface AddressForm {
  rua: string; numero: string; complemento: string; bairro: string; cidade: string; estado: string; cep: string;
}

export interface GestorFormStep1 {
  cnpj: string; razaoSocial: string; nomeFantasia: string; telefone: string; email: string;
  endereco: AddressForm;
  legalRepName: string; legalRepCpf: string; legalRepEmail: string; legalRepPhone: string;
}

export interface GestorFormStep2 {
  sameAsLegalRep: boolean; name: string; cpf: string; email: string; password: string; confirmPassword: string;
}

export const initialStep1: GestorFormStep1 = {
  cnpj: '', razaoSocial: '', nomeFantasia: '', telefone: '', email: '',
  endereco: { rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '', cep: '' },
  legalRepName: '', legalRepCpf: '', legalRepEmail: '', legalRepPhone: '',
};

export const initialStep2: GestorFormStep2 = {
  sameAsLegalRep: false, name: '', cpf: '', email: '', password: '', confirmPassword: '',
};

const STEP1_CHECKS: Array<[check: (f: GestorFormStep1) => boolean, message: string]> = [
  [(f) => isValidCnpj(f.cnpj), 'CNPJ inválido'],
  [(f) => Boolean(f.razaoSocial.trim()), 'Razão Social é obrigatória'],
  [(f) => Boolean(f.nomeFantasia.trim()), 'Nome Fantasia é obrigatório'],
  [(f) => isValidPhone(f.telefone), 'Telefone institucional inválido'],
  [(f) => isValidEmail(f.email), 'E-mail institucional inválido'],
  [(f) => Boolean(f.endereco.rua.trim()), 'Rua é obrigatória'],
  [(f) => Boolean(f.endereco.numero.trim()), 'Número é obrigatório'],
  [(f) => Boolean(f.endereco.bairro.trim()), 'Bairro é obrigatório'],
  [(f) => Boolean(f.endereco.cidade.trim()), 'Cidade é obrigatória'],
  [(f) => isValidUf(f.endereco.estado), 'Estado (UF) inválido'],
  [(f) => isValidCep(f.endereco.cep), 'CEP inválido'],
  [(f) => Boolean(f.legalRepName.trim()), 'Nome do representante legal é obrigatório'],
  [(f) => isValidCpf(f.legalRepCpf), 'CPF do representante legal inválido'],
  [(f) => isValidEmail(f.legalRepEmail), 'E-mail do representante legal inválido'],
  [(f) => isValidPhone(f.legalRepPhone), 'Telefone do representante legal inválido'],
];

export function validateStep1(form: GestorFormStep1): string | null {
  return STEP1_CHECKS.find(([check]) => !check(form))?.[1] ?? null;
}

export function validateStep2(step2: GestorFormStep2): string | null {
  const { sameAsLegalRep, name, cpf, email, password, confirmPassword } = step2;
  if (!sameAsLegalRep) {
    if (!name.trim()) return 'Nome do responsável é obrigatório';
    if (!isValidCpf(cpf)) return 'CPF do responsável inválido';
    if (!isValidEmail(email)) return 'E-mail do responsável inválido';
  }
  if (!password.trim()) return 'Senha é obrigatória';
  if (password.length < 8) return 'Senha deve ter pelo menos 8 caracteres';
  if (password !== confirmPassword) return 'Senhas não conferem';
  return null;
}
