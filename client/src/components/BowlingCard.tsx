import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface Bowler {
  _id: string;
  name: string;
  jerseyNumber: number;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  isCurrent: boolean;
}

interface BowlingCardProps {
  bowlers: Bowler[];
}

export function BowlingCard({ bowlers }: BowlingCardProps) {
  const currentBowler = bowlers.find((b) => b.isCurrent);

  const economy = (runs: number, overs: number) => {
    return overs > 0 ? (runs / overs).toFixed(2) : '0.00';
  };

  return (
    <Card className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 border-red-200 dark:border-red-800">
      <CardHeader>
        <CardTitle className="text-lg">Bowling</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Bowler */}
        {currentBowler && (
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-red-500">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Current Bowler</p>
                <div className="text-lg font-bold flex items-center gap-2">
                  <span>{currentBowler.name}</span>
                  <Badge variant="outline">#{currentBowler.jerseyNumber}</Badge>
                </div>
              </div>
              <Badge className="bg-red-500">Active</Badge>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Overs</p>
                <p className="text-xl font-bold">{currentBowler.overs}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Runs</p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400">
                  {currentBowler.runs}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Wickets</p>
                <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                  {currentBowler.wickets}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Economy</p>
                <p className="text-xl font-bold">{economy(currentBowler.runs, currentBowler.overs)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Other Bowlers */}
        {bowlers.filter((b) => !b.isCurrent).length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Other Bowlers</p>
            {bowlers
              .filter((b) => !b.isCurrent)
              .map((bowler) => (
                <div key={bowler._id} className="bg-white dark:bg-slate-800 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold flex items-center gap-2">
                      <span>{bowler.name}</span>
                      <Badge variant="outline">#{bowler.jerseyNumber}</Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-sm">
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">Overs</p>
                      <p className="font-bold">{bowler.overs}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">Runs</p>
                      <p className="font-bold text-red-600 dark:text-red-400">{bowler.runs}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">Wickets</p>
                      <p className="font-bold text-purple-600 dark:text-purple-400">
                        {bowler.wickets}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">Economy</p>
                      <p className="font-bold">{economy(bowler.runs, bowler.overs)}</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}