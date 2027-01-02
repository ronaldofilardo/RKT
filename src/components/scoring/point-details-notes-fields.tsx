import { Tabs, type TabItem } from '@/components/ui/tabs';
import { MessageSquareIcon, MicIcon } from '@/components/ui/status-icons';

interface NoteModeTabsProps {
  noteMode: 'text' | 'voice';
  onModeChange: (mode: 'text' | 'voice') => void;
}

const NOTE_MODE_ITEMS: ReadonlyArray<TabItem<'text' | 'voice'>> = [
  { key: 'text', label: 'Texto', icon: <MessageSquareIcon className="w-4 h-4 shrink-0" /> },
  { key: 'voice', label: 'Voz', icon: <MicIcon className="w-4 h-4 shrink-0" /> },
];

export function NoteModeTabs({ noteMode, onModeChange }: NoteModeTabsProps) {
  return (
    <Tabs
      variant="segmented"
      items={NOTE_MODE_ITEMS}
      activeKey={noteMode}
      onChange={onModeChange}
      ariaLabel="Modo de observação"
      className="mb-4"
    />
  );
}

interface NoteTextareaProps {
  value: string;
  onChange: (value: string) => void;
}

export function NoteTextarea({ value, onChange }: NoteTextareaProps) {
  return (
    <div>
      <textarea
        aria-label="Observações do ponto"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Ex: jogador estava cansado, vento forte, etc."
        maxLength={500}
        rows={4}
        className="w-full px-3 py-2 rounded-xl bg-telemetry-elevated border border-telemetry-border/15 text-telemetry-text-primary placeholder-telemetry-text-muted/50 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-telemetry-volt focus:border-telemetry-volt"
      />
      <p className="text-telemetry-text-muted text-xs text-right mt-1">{value.length}/500</p>
    </div>
  );
}

interface NoteFooterButtonsProps {
  hasContent: boolean;
  onSave: () => void;
  onClear: () => void;
}

export function NoteFooterButtons({ hasContent, onSave, onClear }: NoteFooterButtonsProps) {
  return (
    <div className="flex flex-col gap-2 mt-4">
      <button
        onClick={onSave}
        className="w-full py-2.5 rounded-xl bg-telemetry-blue hover:bg-telemetry-active text-white font-bold transition-colors text-sm border border-telemetry-border/10"
      >
        {hasContent ? 'Guardar' : 'Fechar'}
      </button>
      {hasContent && (
        <button
          onClick={onClear}
          className="w-full py-2.5 rounded-xl bg-transparent text-telemetry-text-muted font-bold border border-telemetry-border/10 hover:bg-telemetry-elevated/70 hover:text-telemetry-text-primary transition-colors text-sm"
        >
          Limpar observação
        </button>
      )}
    </div>
  );
}
