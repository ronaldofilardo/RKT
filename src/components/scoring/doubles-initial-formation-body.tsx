'use client';

interface PlayerOption {
  id: string;
  name: string;
}

interface DoublesInitialFormationBodyProps {
  servingSide: 'player1' | 'player2';
  onServingSideChange: (side: 'player1' | 'player2') => void;
  p1: PlayerOption;
  p1Partner: PlayerOption;
  p2: PlayerOption;
  p2Partner: PlayerOption;
  activeServerId: string;
  onSelectServer: (id: string) => void;
  activeReceiverDeuceId: string;
  onSelectReceiverDeuce: (id: string) => void;
}

export function DoublesInitialFormationBody({
  servingSide, onServingSideChange, p1, p1Partner, p2, p2Partner,
  activeServerId, onSelectServer, activeReceiverDeuceId, onSelectReceiverDeuce,
}: DoublesInitialFormationBodyProps) {
  const isP1Serving = servingSide === 'player1';
  const servingLabel = isP1Serving ? 'Dupla 1' : 'Dupla 2';
  const receivingLabel = isP1Serving ? 'Dupla 2' : 'Dupla 1';
  const serverOpts = isP1Serving ? [p1, p1Partner] : [p2, p2Partner];
  const receiverOpts = isP1Serving ? [p2, p2Partner] : [p1, p1Partner];

  return (
    <div className="space-y-4">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-telemetry-text-muted block mb-2">
          1. Qual dupla começa no saque?
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button" onClick={() => onServingSideChange('player1')}
            className={`p-3 rounded-xl border text-left transition-all ${isP1Serving ? 'border-telemetry-blue-light bg-telemetry-blue/20 text-white' : 'border-white/10 bg-telemetry-elevated/40 text-telemetry-text-muted hover:text-white'}`}
          >
            <span className="text-xs font-bold block text-telemetry-blue-light">Dupla 1</span>
            <span className="text-xs truncate block">{p1.name} &amp; {p1Partner.name}</span>
          </button>
          <button
            type="button" onClick={() => onServingSideChange('player2')}
            className={`p-3 rounded-xl border text-left transition-all ${!isP1Serving ? 'border-green-400 bg-green-600/20 text-white' : 'border-white/10 bg-telemetry-elevated/40 text-telemetry-text-muted hover:text-white'}`}
          >
            <span className="text-xs font-bold block text-green-400">Dupla 2</span>
            <span className="text-xs truncate block">{p2.name} &amp; {p2Partner.name}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl border border-telemetry-blue-light/30 bg-telemetry-card/80 space-y-2">
          <span className="text-xs font-bold text-telemetry-blue-light block">Quem começa sacando na {servingLabel}?</span>
          <div className="flex flex-col gap-1.5">
            {serverOpts.map((pl) => (
              <button
                key={pl.id} type="button" onClick={() => onSelectServer(pl.id)}
                className={`py-2 px-3 text-xs rounded-lg text-left transition-all ${activeServerId === pl.id ? 'bg-telemetry-blue text-white font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-white'}`}
              >
                1º: {pl.name}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl border border-green-500/30 bg-telemetry-card/80 space-y-2">
          <span className="text-xs font-bold text-green-400 block">Recebedor no Deuce (Lado Direito) - {receivingLabel}</span>
          <div className="flex flex-col gap-1.5">
            {receiverOpts.map((pl) => (
              <button
                key={pl.id} type="button" onClick={() => onSelectReceiverDeuce(pl.id)}
                className={`py-2 px-3 text-xs rounded-lg text-left transition-all ${activeReceiverDeuceId === pl.id ? 'bg-green-600 text-white font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-white'}`}
              >
                Deuce: {pl.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
