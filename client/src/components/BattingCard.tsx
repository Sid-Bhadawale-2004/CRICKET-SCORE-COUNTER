import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface Batsman {
  _id: string;
  name: string;
  jerseyNumber: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isStriker: boolean;
}

interface BattingCardProps {
  batsmen: Batsman[];
}

export function BattingCard({ batsmen }: BattingCardProps) {
  const striker = batsmen.find((b) => b.isStriker);
  const nonStriker = batsmen.find((b) => !b.isStriker);

  const strikeRate = (runs: number, balls: number) => {
    return balls > 0 ? ((runs / balls) * 100).toFixed(2) : '0.00';
  };

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <CardTitle className="text-lg">Batting</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Striker */}
        {striker && (
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-emerald-500">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Striker</p>
                <div className="text-lg font-bold flex items-center gap-2">
                  <span>{striker.name}</span>
                  <Badge variant="outline">#{striker.jerseyNumber}</Badge>
                </div>
              </div>
              <Badge className="bg-emerald-500">Active</Badge>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Runs</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {striker.runs}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Balls</p>
                <p className="text-xl font-bold">{striker.balls}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">4s</p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {striker.fours}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">6s</p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400">
                  {striker.sixes}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
              Strike Rate: {strikeRate(striker.runs, striker.balls)}
            </p>
          </div>
        )}

        {/* Non-Striker */}
        {nonStriker && (
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Non-Striker</p>
                <div className="text-lg font-bold flex items-center gap-2">
                  <span>{nonStriker.name}</span>
                  <Badge variant="outline">#{nonStriker.jerseyNumber}</Badge>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Runs</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {nonStriker.runs}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Balls</p>
                <p className="text-xl font-bold">{nonStriker.balls}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">4s</p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {nonStriker.fours}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">6s</p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400">
                  {nonStriker.sixes}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
              Strike Rate: {strikeRate(nonStriker.runs, nonStriker.balls)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}