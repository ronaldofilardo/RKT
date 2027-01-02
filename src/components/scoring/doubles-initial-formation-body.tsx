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
  const d1ActiveId = isP1Serving ? activeServerId : activeReceiverDeuceId;
  const d2ActiveId = isP1Serving ? activeReceiverDeuceId : activeServerId;
  const onSelectD1 = isP1Serving ? onSelectServer : onSelectReceiverDeuce;
  const onSelectD2 = isP1Serving ? onSelectReceiverDeuce : onSelectServer;

  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-bold text-telemetry-text-muted block mb-2">
          1. Qual dupla começa no saque?
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button" onClick={() => onServingSideChange('player1')}
            className={`p-3 rounded-xl border text-left transition-colors ${isP1Serving ? 'border-telemetry-blue-light bg-telemetry-blue/20 text-white' : 'border-telemetry-border/10 bg-telemetry-elevated/40 text-telemetry-text-muted hover:text-telemetry-text-primary'}`}
          >
            <span className="text-xs font-bold block text-telemetry-blue-light">Dupla 1</span>
            <span className="text-xs truncate block">{p1.name} &amp; {p1Partner.name}</span>
          </button>
          <button
            type="button" onClick={() => onServingSideChange('player2')}
            className={`p-3 rounded-xl border text-left transition-colors ${!isP1Serving ? 'border-telemetry-volt bg-telemetry-volt/20 text-white' : 'border-telemetry-border/10 bg-telemetry-elevated/40 text-telemetry-text-muted hover:text-telemetry-text-primary'}`}
          >
            <span className="text-xs font-bold block text-telemetry-volt">Dupla 2</span>
            <span className="text-xs truncate block">{p2.name} &amp; {p2Partner.name}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl border border-telemetry-blue-light/30 bg-telemetry-card/80 space-y-2">
          <span className="text-xs font-bold text-telemetry-blue-light block">
            {isP1Serving ? 'Quem começa sacando na Dupla 1?' : 'Recebedor no Deuce (Lado Direito) - Dupla 1'}
          </span>
          <div className="flex flex-col gap-1.5">
            {[p1, p1Partner].map((pl) => (
              <button
                key={pl.id} type="button" onClick={() => onSelectD1(pl.id)}
                className={`py-2 px-3 text-xs rounded-lg text-left transition-colors ${d1ActiveId === pl.id ? 'bg-telemetry-blue text-white font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}
              >
                {isP1Serving ? `1º: ${pl.name}` : `Deuce: ${pl.name}`}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl border border-telemetry-volt/30 bg-telemetry-card/80 space-y-2">
          <span className="text-xs font-bold text-telemetry-volt block">
            {!isP1Serving ? 'Quem começa sacando na Dupla 2?' : 'Recebedor no Deuce (Lado Direito) - Dupla 2'}
          </span>
          <div className="flex flex-col gap-1.5">
            {[p2, p2Partner].map((pl) => (
              <button
                key={pl.id} type="button" onClick={() => onSelectD2(pl.id)}
                className={`py-2 px-3 text-xs rounded-lg text-left transition-colors ${d2ActiveId === pl.id ? 'bg-telemetry-volt text-telemetry-base font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}
              >
                {!isP1Serving ? `1º: ${pl.name}` : `Deuce: ${pl.name}`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
