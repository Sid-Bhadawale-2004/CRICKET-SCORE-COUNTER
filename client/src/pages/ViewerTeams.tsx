import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { getTeams } from '@/api/teams';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Trophy } from 'lucide-react';

interface Team {
  _id: string;
  name: string;
  code: string;
  players: any[];
}

export function ViewerTeams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const data = await getTeams();
        setTeams(data.teams || []);
      } catch (error) {
        console.error('Error fetching teams:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Teams</h2>
        <p className="text-slate-300">Participating teams and squads</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-48 w-full bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <Card 
              key={team._id} 
              className="bg-white/10 border-white/10 text-white backdrop-blur-md overflow-hidden hover:bg-white/15 transition-all cursor-pointer"
              onClick={() => navigate(`/viewer/players?team=${team._id}`)}
            >
              <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-600" />
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border-2 border-white/20 shadow-xl">
                    <span className="text-2xl font-bold text-white">{team.code}</span>
                  </div>
                  <div className="text-right">
                    <h3 className="text-2xl font-bold">{team.name}</h3>
                    <p className="text-slate-400 text-sm">{team.players.length} Players</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-1 bg-black/20 rounded-lg p-3 text-center">
                    <Users className="w-5 h-5 mx-auto mb-1 text-blue-400" />
                    <span className="text-xs text-slate-400 block">Squad Size</span>
                    <span className="font-bold text-lg">{team.players.length}</span>
                  </div>
                  {/* Placeholder for future stats 
                  <div className="flex-1 bg-black/20 rounded-lg p-3 text-center">
                    <Trophy className="w-5 h-5 mx-auto mb-1 text-yellow-400" />
                    <span className="text-xs text-slate-400 block">Matches</span>
                    <span className="font-bold text-lg">-</span>
                  </div>*/}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
