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
  _id: string;
  name: string;
  jerseyNumber: number;
}

interface WicketModalProps {
  isOpen: boolean;
  batsmen: Batsman[];
  onConfirm: (dismissedBatsman: string, dismissalMode: string) => void;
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

  const handleConfirm = () => {
    if (selectedBatsman && selectedMode) {
      onConfirm(selectedBatsman, selectedMode);
      setSelectedBatsman('');
      setSelectedMode('');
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
                {batsmen.map((batsman) => (
                  <SelectItem key={batsman._id} value={batsman._id}>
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
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedBatsman || !selectedMode}
            className="bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800"
          >
            Confirm Wicket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}