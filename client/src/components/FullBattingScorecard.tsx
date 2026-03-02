import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface Batsman {
  player: string;
  name: string;
  jerseyNumber: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isStriker?: boolean;
  dismissal?: string | null;
}

interface Player {
  _id: string;
  name: string;
  jerseyNumber: number;
  role: string;
}

interface FullBattingScorecardProps {
  batsmen: Batsman[];
  title?: string;
  teamName?: string;
  totalRuns?: number;
  totalWickets?: number;
  fullTeamPlayers?: Player[];
}

export function FullBattingScorecard({
  batsmen,
  title = 'Batting Scorecard',
  teamName,
  totalRuns,
  totalWickets,
  fullTeamPlayers,
}: FullBattingScorecardProps) {
  const calculateStrikeRate = (runs: number, balls: number) => {
    return balls > 0 ? ((runs / balls) * 100).toFixed(2) : '0.00';
  };

  // Separate batsmen into dismissed and not out
  const dismissedBatsmen = batsmen.filter((b) => b.dismissal);
  const notOutBatsmen = batsmen.filter((b) => !b.dismissal);

  // Identify players who did not bat
  const didNotBatPlayers = fullTeamPlayers
    ? fullTeamPlayers.filter((p) => !batsmen.find((b) => b.player === p._id))
    : [];

  // Calculate totals
  const inningsTotalRuns = totalRuns || batsmen.reduce((sum, b) => sum + b.runs, 0);
  const inningsWickets = totalWickets || dismissedBatsmen.length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            {teamName && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{teamName}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {inningsTotalRuns}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              for {inningsWickets} wickets
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batsman</TableHead>
                <TableHead className="text-right">Runs</TableHead>
                <TableHead className="text-right">Balls</TableHead>
                <TableHead className="text-right">4s</TableHead>
                <TableHead className="text-right">6s</TableHead>
                <TableHead className="text-right">SR</TableHead>
                <TableHead>Dismissal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Batsmen in batting order (not out first, then dismissed) */}
              {[...notOutBatsmen, ...dismissedBatsmen].map((batsman) => {
                const strikeRate = calculateStrikeRate(batsman.runs, batsman.balls);
                const isCurrentBatsman = batsman.isStriker;

                return (
                  <TableRow
                    key={batsman.player}
                    className={isCurrentBatsman ? 'bg-emerald-50 dark:bg-emerald-950' : ''}
                  >
                    <TableCell className="font-semibold">
                      <div className="flex items-center gap-2">
                        <span>{batsman.name}</span>
                        <Badge variant="outline">#{batsman.jerseyNumber}</Badge>
                        {isCurrentBatsman && (
                          <Badge className="bg-emerald-500 text-white">*</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {batsman.runs}
                    </TableCell>
                    <TableCell className="text-right">{batsman.balls}</TableCell>
                    <TableCell className="text-right text-blue-600 dark:text-blue-400 font-semibold">
                      {batsman.fours}
                    </TableCell>
                    <TableCell className="text-right text-red-600 dark:text-red-400 font-semibold">
                      {batsman.sixes}
                    </TableCell>
                    <TableCell className="text-right font-semibold">{strikeRate}</TableCell>
                    <TableCell>
                      {batsman.dismissal ? (
                        <Badge variant="destructive" className="text-xs">
                          {batsman.dismissal}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900">
                          Not Out
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}

              {/* Did Not Bat Players */}
              {didNotBatPlayers.length > 0 && (
                <>
                  <TableRow className="bg-slate-50 dark:bg-slate-900">
                    <TableCell colSpan={7} className="text-center font-medium text-slate-500 py-2">
                      Did Not Bat
                    </TableCell>
                  </TableRow>
                  {didNotBatPlayers.map((player) => (
                    <TableRow key={player._id}>
                      <TableCell className="font-semibold text-slate-500">
                        <div className="flex items-center gap-2">
                          <span>{player.name}</span>
                          <Badge variant="outline" className="text-slate-400 border-slate-300">#{player.jerseyNumber}</Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-slate-400">-</TableCell>
                      <TableCell className="text-right text-slate-400">-</TableCell>
                      <TableCell className="text-right text-slate-400">-</TableCell>
                      <TableCell className="text-right text-slate-400">-</TableCell>
                      <TableCell className="text-right text-slate-400">-</TableCell>
                      <TableCell>
                         <Badge variant="outline" className="text-slate-400 border-slate-300">Did not bat</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary statistics */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">Total Runs</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {inningsTotalRuns}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">Total Wickets</p>
              <p className="text-xl font-bold text-red-600 dark:text-red-400">
                {inningsWickets}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">Batsmen</p>
              <p className="text-xl font-bold">{batsmen.length + didNotBatPlayers.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">Avg Per Batsman</p>
              <p className="text-xl font-bold">
                {batsmen.length > 0
                  ? (inningsTotalRuns / batsmen.length).toFixed(2)
                  : '0.00'}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
