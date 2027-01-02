'use client';

import { maskCpf } from '@/lib/validators/masks';
import { isMinor } from '@/core/access/age';
import type { MemberType } from './cadastrar-membro-confirm-modal';
import { CadastrarMenorResponsavelFields } from './cadastrar-menor-responsavel-fields';

export interface MembroFormData {
  name: string; cpf: string; birthDate: string; email: string;
  gender: 'MASCULINO' | 'FEMININO' | 'OUTRO'; dominance: 'DESTRO' | 'CANHOTO' | 'AMBIDEXTRO';
  guardianName?: string; guardianCpf?: string; guardianPhone?: string; guardianContact?: string;
}

interface CadastrarMembroFormProps {
  type: MemberType; fixedType?: MemberType; setType: (t: MemberType) => void;
  formData: MembroFormData; setFormData: React.Dispatch<React.SetStateAction<MembroFormData>>;
  submitting: boolean; fieldError: string | null; onCancel: () => void; onSubmit: (e: React.FormEvent) => void;
}

const INPUT_BASE = 'w-full bg-telemetry-base border border-telemetry-border/30 text-telemetry-text-primary rounded-lg p-2.5 text-sm focus-visible:border-telemetry-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue';

function fieldCls(fieldError: string | null, field: string): string {
  return fieldError === field ? `${INPUT_BASE} border-telemetry-error` : INPUT_BASE;
}

function isAthleteMinorDate(type: MemberType, rawDate: string): boolean {
  if (type !== 'ATLETA' || !rawDate) return false;
  const d = new Date(rawDate);
  return !Number.isNaN(d.getTime()) && isMinor(d, new Date());
}

function submitButtonLabel(submitting: boolean, type: MemberType): string {
  if (submitting) return 'Adicionando...';
  return type === 'TREINADOR' ? 'Adicionar Treinador' : 'Adicionar Atleta';
}

export function CadastrarMembroForm({
  type, fixedType, setType, formData, setFormData, submitting, fieldError, onCancel, onSubmit,
}: CadastrarMembroFormProps) {
  const handleChange = (key: keyof MembroFormData, value: string) => setFormData((p) => ({ ...p, [key]: value }));
  const isAthleteMinor = isAthleteMinorDate(type, formData.birthDate);

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      {!fixedType && (
        <div className="grid grid-cols-2 gap-2 pb-2 border-b border-telemetry-border/20">
          {(['TREINADOR', 'ATLETA'] as MemberType[]).map((t) => (
            <button key={t} type="button" onClick={() => setType(t)} className={`py-2 text-xs font-semibold rounded-lg border transition-colors ${type === t ? 'bg-telemetry-blue/20 border-telemetry-blue text-telemetry-blue' : 'bg-telemetry-elevated border-telemetry-border/20 text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>
              {t === 'TREINADOR' ? 'Treinador' : 'Atleta'}
            </button>
          ))}
        </div>
      )}
      <div>
        <label htmlFor="membro-nome" className="text-xs font-medium text-telemetry-text-muted block mb-1">Nome completo</label>
        <input id="membro-nome" type="text" required value={formData.name} onChange={(e) => handleChange('name', e.target.value)} className={fieldCls(fieldError, 'name')} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="membro-cpf" className="text-xs font-medium text-telemetry-text-muted block mb-1">CPF</label>
          <input id="membro-cpf" type="text" placeholder="000.000.000-00" required value={formData.cpf} onChange={(e) => handleChange('cpf', maskCpf(e.target.value))} className={fieldCls(fieldError, 'cpf')} />
        </div>
        <div>
          <label htmlFor="membro-nascimento" className="text-xs font-medium text-telemetry-text-muted block mb-1">Data de nascimento</label>
          <input id="membro-nascimento" type="date" required value={formData.birthDate} onChange={(e) => handleChange('birthDate', e.target.value)} className={fieldCls(fieldError, 'birthDate')} />
        </div>
      </div>
      {isAthleteMinor && <CadastrarMenorResponsavelFields formData={formData} setFormData={setFormData} fieldError={fieldError} />}
      <div>
        <label htmlFor="membro-email" className="text-xs font-medium text-telemetry-text-muted block mb-1">E-mail {type === 'ATLETA' && '(opcional)'}</label>
        <input id="membro-email" type="email" required={type === 'TREINADOR'} value={formData.email} onChange={(e) => handleChange('email', e.target.value)} className={fieldCls(fieldError, 'email')} />
      </div>
      {type === 'ATLETA' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="membro-genero" className="text-xs font-medium text-telemetry-text-muted block mb-1">Gênero</label>
            <select id="membro-genero" value={formData.gender} onChange={(e) => handleChange('gender', e.target.value)} className={fieldCls(fieldError, 'gender')}>
              <option value="MASCULINO">Masculino</option><option value="FEMININO">Feminino</option><option value="OUTRO">Outro</option>
            </select>
          </div>
          <div>
            <label htmlFor="membro-lateralidade" className="text-xs font-medium text-telemetry-text-muted block mb-1">Lateralidade</label>
            <select id="membro-lateralidade" value={formData.dominance} onChange={(e) => handleChange('dominance', e.target.value)} className={fieldCls(fieldError, 'dominance')}>
              <option value="DESTRO">Destro</option><option value="CANHOTO">Canhoto</option><option value="AMBIDEXTRO">Ambidestro</option>
            </select>
          </div>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-telemetry-border/20">
        <button type="button" onClick={onCancel} className="text-sm text-telemetry-text-muted hover:text-telemetry-text-primary px-3 py-2">Cancelar</button>
        <button type="submit" disabled={submitting} className="bg-telemetry-blue text-white font-semibold py-2 px-5 rounded-lg hover:bg-telemetry-blue/90 disabled:opacity-50 text-sm">{submitButtonLabel(submitting, type)}</button>
      </div>
    </form>
  );
}
