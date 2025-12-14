import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface ScoreButtonsProps {
  onScore: (runs: number, extras?: string) => void;
  onWicket: () => void;
  disabled?: boolean;
}

export function ScoreButtons({ onScore, onWicket, disabled = false }: ScoreButtonsProps) {
  const scoreButtons = [
    { label: '0', runs: 0 },
    { label: '1', runs: 1 },
    { label: '2', runs: 2 },
    { label: '3', runs: 3 },
    { label: '4', runs: 4 },
    { label: '6', runs: 6 },
  ];

  const extraButtons = [
    { label: 'Wd', extras: 'wide' },
    { label: 'Nb', extras: 'noBall' },
    { label: 'B', extras: 'bye' },
    { label: 'Lb', extras: 'legBye' },
  ];

  return (
    <div className="space-y-4">
      {/* Regular Runs */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">
          Runs
        </h3>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {scoreButtons.map((btn) => (
            <Button
              key={btn.label}
              onClick={() => onScore(btn.runs)}
              disabled={disabled}
              className={cn(
                'h-12 text-lg font-bold transition-all',
                'bg-gradient-to-br from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700',
                'text-white shadow-lg hover:shadow-xl'
              )}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Extras */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">
          Extras
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {extraButtons.map((btn) => (
            <Button
              key={btn.extras}
              onClick={() => onScore(1, btn.extras)}
              disabled={disabled}
              className={cn(
                'h-12 text-sm font-bold transition-all',
                'bg-gradient-to-br from-amber-400 to-amber-600 hover:from-amber-500 hover:to-amber-700',
                'text-white shadow-lg hover:shadow-xl'
              )}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Wicket */}
      <div>
        <Button
          onClick={onWicket}
          disabled={disabled}
          className={cn(
            'w-full h-12 text-lg font-bold transition-all',
            'bg-gradient-to-br from-red-500 to-red-700 hover:from-red-600 hover:to-red-800',
            'text-white shadow-lg hover:shadow-xl'
          )}
        >
          🏏 Wicket
        </Button>
      </div>
    </div>
  );
}