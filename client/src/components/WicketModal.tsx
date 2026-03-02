import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Badge } from './ui/badge';

interface Batsman {
  player: string;
  name: string;
  jerseyNumber: number;
}

interface WicketModalProps {
  isOpen: boolean;
  batsmen: Batsman[];
  onConfirm: (dismissedBatsman: string, dismissalMode: string, preOutRuns?: number) => void;
  onCancel: () => void;
}

const dismissalModes = [
  'Bowled',
  'Caught',
  'LBW',
  'Stumped',
  'Run Out',
  'Hit Wicket',
  'Handled Ball',
  'Obstructing Field',
];

export function WicketModal({
  isOpen,
  batsmen,
  onConfirm,
  onCancel,
}: WicketModalProps) {
  const [selectedBatsman, setSelectedBatsman] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<string>('');
  const [preOutRuns, setPreOutRuns] = useState<number>(0);

  const handleConfirm = () => {
    if (selectedBatsman && selectedMode) {
      onConfirm(selectedBatsman, selectedMode, selectedMode === 'Run Out' ? preOutRuns || 0 : 0);
      setSelectedBatsman('');
      setSelectedMode('');
      setPreOutRuns(0);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-2xl">Wicket!</DialogTitle>
          <DialogDescription>Select the batsman and dismissal mode</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Batsman Selection */}
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">
              Dismissed Batsman
            </label>
            <Select value={selectedBatsman} onValueChange={setSelectedBatsman}>
              <SelectTrigger className="bg-white dark:bg-slate-800">
                <SelectValue placeholder="Select batsman" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800">
                {batsmen.filter(b => !(b as unknown as { dismissal?: string | null }).dismissal).map((batsman) => (
                  <SelectItem key={batsman.player} value={batsman.player}>
                    <div className="flex items-center gap-2">
                      <span>{batsman.name}</span>
                      <Badge variant="outline">#{batsman.jerseyNumber}</Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Dismissal Mode Selection */}
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">
              Mode of Dismissal
            </label>
            <Select value={selectedMode} onValueChange={setSelectedMode}>
              <SelectTrigger className="bg-white dark:bg-slate-800">
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800">
                {dismissalModes.map((mode) => (
                  <SelectItem key={mode} value={mode}>
                    {mode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {selectedMode === 'Run Out' && (
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">
                Runs Completed Before Wicket
              </label>
              <input
                type="number"
                min={0}
                value={preOutRuns}
                onChange={(e) => setPreOutRuns(Number(e.target.value) || 0)}
                className="w-full rounded-md border bg-white dark:bg-slate-800 p-2"
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedBatsman || !selectedMode || (selectedMode === 'Run Out' && preOutRuns < 0)}
            className="bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800"
          >
            Confirm Wicket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
