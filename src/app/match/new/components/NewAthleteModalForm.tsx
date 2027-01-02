import { RankingForm } from '@/app/atletas/RankingForm';
import { AthleteOriginSection } from '@/components/athlete/AthleteOriginSection';
import { type NewAthleteModalFormProps } from './new-athlete-modal-form.types';
import { NewAthleteAvulsoToggle } from './NewAthleteAvulsoToggle';
import { NewAthletePersonalFields } from './new-athlete-personal-fields';
import { NewAthleteClassCategorySection } from './new-athlete-class-category-section';
import { NewAthleteSkillsSection } from './new-athlete-skills-section';

export function NewAthleteModalForm({
  form,
  setForm,
  nickname,
  onNicknameChange,
  rankings,
  age,
  submitting,
  nameInputRef,
  myClub = false,
  isAvulso = false,
  onToggleAvulso,
  onRankingToggle,
  onRankingFieldChange
}: NewAthleteModalFormProps) {
  return (
    <div className="space-y-4">
      <NewAthleteAvulsoToggle
        checked={isAvulso}
        disabled={submitting}
        onChange={onToggleAvulso ?? (() => {})}
      />

      <section aria-labelledby="new-athlete-cadastro-title" className="space-y-4 rounded-xl border border-telemetry-border/10 p-4">
        <h3 id="new-athlete-cadastro-title" className="text-base font-semibold text-telemetry-text-primary">1. Cadastro</h3>

        <NewAthletePersonalFields
          form={form}
          setForm={setForm}
          submitting={submitting}
          nameInputRef={nameInputRef}
          age={age}
          nickname={nickname}
          onNicknameChange={onNicknameChange}
          isAvulso={isAvulso}
        />

        {!isAvulso && (
          <>
            <AthleteOriginSection
              uf={(form.uf || null) as import('@/core/athlete/brazilian-states').BrazilianUF | null}
              city={form.city || null}
              club={form.club || null}
              readOnly={myClub}
              onChange={({ uf, city, club }) => {
                setForm((prev) => ({ ...prev, uf: uf ?? '', city: city ?? '', club: club ?? '' }));
              }}
            />

            <NewAthleteClassCategorySection
              rankings={rankings}
              form={form}
              age={age}
              submitting={submitting}
              onRankingFieldChange={onRankingFieldChange}
            />

            <NewAthleteSkillsSection form={form} setForm={setForm} submitting={submitting} />
          </>
        )}
      </section>

      {!isAvulso && (
        <section aria-labelledby="new-athlete-ranking-title" className="space-y-4 rounded-xl border border-telemetry-border/10 p-4">
          <div>
            <h3 id="new-athlete-ranking-title" aria-label="2. Ranking" className="text-base font-semibold text-telemetry-text-primary">
              2. Ranking
            </h3>
            <p className="text-sm text-telemetry-text-muted">Opções de autoranking</p>
          </div>
          <RankingForm
            showHeader={false}
            form={{ gender: form.gender }}
            rankings={rankings}
            age={age}
            saving={submitting}
            onRankingToggle={onRankingToggle}
            onRankingFieldChange={onRankingFieldChange}
          />
        </section>
      )}
    </div>
  );
}
