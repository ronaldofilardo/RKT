import { computeClassesForType } from '@/app/atletas/rankingLogic';
import { getOfficialCategoryForAge } from '@/lib/ranking/rankingConstants';
import { fieldIds, type NewAthleteModalFormProps } from './new-athlete-modal-form.types';

type NewAthleteClassCategorySectionProps = Pick<
  NewAthleteModalFormProps,
  'rankings' | 'form' | 'age' | 'submitting' | 'onRankingFieldChange'
>;

function CategoryByAgeContent({ age }: { age: number | null }) {
  if (age === null) {
    return <p className="text-xs text-telemetry-text-muted italic">Preencha a data de nascimento para identificar a categoria.</p>;
  }
  const cat = getOfficialCategoryForAge(age);
  if (!cat) {
    return <p className="text-xs text-telemetry-text-muted italic">Sem categoria etária disponível para a idade atual ({age} anos).</p>;
  }
  return (
    <div className="space-y-1.5">
      <div className="flex items-center text-sm">
        <span className="font-medium text-telemetry-text-primary">{cat.label}</span>
        <span className="text-telemetry-blue px-2">·</span>
        <span className="text-telemetry-text-primary">{cat.ageLabel}</span>
      </div>
    </div>
  );
}

export function NewAthleteClassCategorySection({
  rankings, form, age, submitting, onRankingFieldChange,
}: NewAthleteClassCategorySectionProps) {
  if (rankings.ESTADUAL.enabled && age !== null && age >= 11 && age <= 90) return null;
  const hasValidAge = age !== null && age >= 11 && age <= 90;
  const canPickClass = hasValidAge && Boolean(form.gender);
  const classOptions = canPickClass ? computeClassesForType(rankings.ESTADUAL.category, form.gender, age) : [];

  return (
    <div className="grid grid-cols-4 gap-4 items-start">
      <div className="col-span-1">
        <label htmlFor={fieldIds.class} className="block text-sm font-medium text-telemetry-text-primary mb-1">Classe</label>
        <select
          id={fieldIds.class} value={rankings.ESTADUAL.class}
          onChange={(e) => onRankingFieldChange('ESTADUAL', 'class', e.target.value)}
          disabled={submitting || !canPickClass}
          className="w-full px-3 py-2 border-2 border-telemetry-border/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-volt focus:border-telemetry-volt bg-telemetry-elevated text-telemetry-text-primary disabled:bg-telemetry-elevated/40 disabled:text-telemetry-text-muted"
        >
          <option value="">{canPickClass ? 'Selecione...' : 'Aguardando...'}</option>
          {classOptions.map((cls) => (
            <option key={cls} value={cls} className="text-telemetry-text-primary">{cls}</option>
          ))}
        </select>
      </div>
      <div className="col-span-3">
        <div className="bg-telemetry-blue/10 border border-telemetry-blue/20 rounded-xl p-4 h-full">
          <h3 className="text-sm font-semibold text-telemetry-text-primary mb-2">Categoria por idade</h3>
          <CategoryByAgeContent age={age} />
        </div>
      </div>
    </div>
  );
}
