import api from './api';

// Description: Get all players
// Endpoint: GET /api/players
// Request: {}
// Response: { players: Array<{ _id: string, name: string, jerseyNumber: number, role: string, team: string }> }
export async function getPlayers(teamId?: string) {
  try {
    const response = await api.get(`/api/players${teamId ? `?team=${teamId}` : ''}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get player stats
// Endpoint: GET /api/players/:id/stats
// Request: {}
// Response: { player: Player, stats: { ... } }
export async function getPlayerStats(id: string) {
  try {
    const response = await api.get(`/api/players/${id}/stats`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Create a new player
// Endpoint: POST /api/players
// Request: { name: string, jerseyNumber: number, role: string, team: string }
// Response: { success: boolean, player: { _id: string, name: string, jerseyNumber: number, role: string, team: string } }
export async function createPlayer(data: {
  name: string;
  jerseyNumber: number;
  role: string;
  team: string;
}) {
  try {
    const response = await api.post('/api/players', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Delete a player
// Endpoint: DELETE /api/players/:id
// Request: {}
// Response: { success: boolean, message: string }
export async function deletePlayer(id: string) {
  try {
    const response = await api.delete(`/api/players/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}
