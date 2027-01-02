import React from 'react';
import type { RankingType } from '@/lib/ranking/rankingConstants';
import { getOfficialCategoryForAge } from '@/lib/ranking/rankingConstants';
import { computeClassesForType } from '../rankingLogic';
import type { AthleteForm } from '../types';
import type { RankingState } from '../edit-athlete-modal.logic';

interface EditAthleteClassCategorySectionProps {
  rankings: Record<RankingType, RankingState>;
  form: AthleteForm;
  age: number | null;
  saving: boolean;
  onRankingFieldChange: (type: RankingType, field: keyof RankingState, value: string) => void;
}

function EditCategoryByAgeContent({ age }: { age: number | null }) {
  if (age === null) return <p className="text-xs text-telemetry-text-muted italic">Preencha a data de nascimento para identificar a categoria.</p>;
  const cat = getOfficialCategoryForAge(age);
  if (!cat) return <p className="text-xs text-telemetry-text-muted italic">Sem categoria etária disponível para a idade atual ({age} anos).</p>;
  return (
    <div className="space-y-1">
      <div className="flex items-center text-xs">
        <span className="font-medium text-telemetry-text-primary">{cat.label}</span>
        <span className="text-telemetry-blue px-2">·</span>
        <span className="text-telemetry-text-primary">{cat.ageLabel}</span>
      </div>
    </div>
  );
}

export function EditAthleteClassCategorySection({
  rankings, form, age, saving, onRankingFieldChange,
}: EditAthleteClassCategorySectionProps) {
  if (rankings.ESTADUAL.enabled && age !== null && age >= 11 && age <= 90) return null;
  const canPickClass = age !== null && age >= 11 && age <= 90 && Boolean(form.gender);
  const isDisabled = saving || !canPickClass;
  const classes = canPickClass ? computeClassesForType(rankings.ESTADUAL.category, form.gender, age) : [];

  return (
    <div className="grid grid-cols-4 gap-3 items-start">
      <div className="col-span-1">
        <label htmlFor="edit-athlete-class" className="block text-xs font-medium text-telemetry-text-primary mb-1">Classe</label>
        <select
          id="edit-athlete-class" value={rankings.ESTADUAL.class}
          onChange={(e) => onRankingFieldChange('ESTADUAL', 'class', e.target.value)}
          disabled={isDisabled}
          className="w-full px-2.5 py-2 border border-telemetry-border/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-volt bg-telemetry-elevated text-telemetry-text-primary text-xs disabled:opacity-50"
        >
          <option value="">{isDisabled ? 'Aguardando...' : 'Selecione...'}</option>
          {classes.map((cls) => <option key={cls} value={cls} className="text-telemetry-text-primary">{cls}</option>)}
        </select>
      </div>
      <div className="col-span-3">
        <div className="bg-telemetry-blue/10 border border-telemetry-blue/20 rounded-xl p-3 h-full">
          <h3 className="text-xs font-semibold text-telemetry-text-primary mb-1.5">Categoria por idade</h3>
          <EditCategoryByAgeContent age={age} />
        </div>
      </div>
    </div>
  );
}
