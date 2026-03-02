import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface ScoreButtonsProps {
  onScore: (runs: number) => void;
  onExtras: (type: 'wide' | 'noBall' | 'bye' | 'legBye') => void;
  onWicket: () => void;
  onOverthrow: () => void;
  disabled?: boolean;
}

export function ScoreButtons({ onScore, onExtras, onWicket, onOverthrow, disabled = false }: ScoreButtonsProps) {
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
    <div className="space-y-6">
      {/* Regular Runs */}
      <div>
        <h3 className="text-base font-bold mb-4 text-slate-800 dark:text-slate-100 uppercase tracking-wide">
          Runs
        </h3>
        <div className="grid grid-cols-3 gap-4 sm:gap-5">
          {scoreButtons.map((btn) => (
            <Button
              key={btn.label}
              onClick={() => onScore(btn.runs)}
              disabled={disabled}
              className={cn(
                'h-20 text-3xl font-bold transition-all duration-300 transform hover:scale-110',
                'bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700',
                'text-white shadow-lg hover:shadow-2xl rounded-xl',
                'active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
                disabled && 'pointer-events-none'
              )}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Extras */}
      <div>
        <h3 className="text-base font-bold mb-4 text-slate-800 dark:text-slate-100 uppercase tracking-wide">
          Extras
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {extraButtons.map((btn) => (
            <Button
              key={btn.extras}
              onClick={() => onExtras(btn.extras as 'wide' | 'noBall' | 'bye' | 'legBye')}
              disabled={disabled}
              className={cn(
                'h-18 text-lg font-bold transition-all duration-300 transform hover:scale-105',
                'bg-gradient-to-br from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600',
                'text-white shadow-lg hover:shadow-2xl rounded-xl',
                'active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
                disabled && 'pointer-events-none'
              )}
            >
              {btn.label}
            </Button>
          ))}
          <Button
            onClick={onOverthrow}
            disabled={disabled}
            className={cn(
              'h-18 text-lg font-bold transition-all duration-300 transform hover:scale-105',
              'bg-gradient-to-br from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700',
              'text-white shadow-lg hover:shadow-2xl rounded-xl',
              'active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
              disabled && 'pointer-events-none'
            )}
          >
            OT
          </Button>
        </div>
      </div>

      {/* Wicket */}
      <div>
        <h3 className="text-base font-bold mb-4 text-slate-800 dark:text-slate-100 uppercase tracking-wide">
          Wicket
        </h3>
        <Button
          onClick={onWicket}
          disabled={disabled}
          className={cn(
            'w-full h-20 text-2xl font-bold transition-all duration-300 transform hover:scale-105',
            'bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700',
            'text-white shadow-lg hover:shadow-2xl rounded-xl',
            'active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          🏏 Wicket
        </Button>
      </div>
    </div>
  );
}
