import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, User } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getPlayers } from '@/api/players';
import { Skeleton } from '@/components/ui/skeleton';

interface Player {
  _id: string;
  name: string;
  role: string;
  team: string;
  jerseyNumber: number;
}

export function ViewerPlayers() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const teamId = searchParams.get('team') || undefined;
        const data = await getPlayers(teamId);
        setPlayers(data.players || []);
      } catch (error) {
        console.error('Error fetching players:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlayers();
  }, [searchParams]);

  const filteredPlayers = players.filter(player =>
    player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.team.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Players</h2>
          <p className="text-slate-300">Search and view player statistics</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            placeholder="Search players or teams..."
            className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:bg-white/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <Skeleton key={n} className="h-32 w-full bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPlayers.map((player) => (
            <Card 
              key={player._id}
              className="group bg-white/10 border-white/10 text-white hover:bg-white/20 transition-all cursor-pointer backdrop-blur-md"
              onClick={() => navigate(`/viewer/players/${player._id}`)}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-lg font-bold shadow-lg">
                  {player.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg group-hover:text-blue-300 transition-colors">{player.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="bg-white/10 px-2 py-0.5 rounded text-xs">{player.role}</span>
                    <span>•</span>
                    <span className="text-xs">Jersey: {player.jerseyNumber}</span>
                  </div>
                 
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
