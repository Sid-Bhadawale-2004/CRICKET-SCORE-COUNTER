import api from './api';

// Description: Get all teams
// Endpoint: GET /api/teams
// Request: {}
// Response: { teams: Array<{ _id: string, name: string, code: string, tournament: string, players: Array }> }
export async function getTeams(tournamentId?: string) {
  try {
    const response = await api.get(`/api/teams${tournamentId ? `?tournament=${tournamentId}` : ''}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Create a new team
// Endpoint: POST /api/teams
// Request: { name: string, code: string, tournament: string, players: Array<string> }
// Response: { success: boolean, team: { _id: string, name: string, code: string, tournament: string, players: Array } }
export async function createTeam(data: {
  name: string;
  code: string;
  tournament: string;
  players: string[];
}) {
  try {
    const response = await api.post('/api/teams', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get team by ID
// Endpoint: GET /api/teams/:id
// Request: {}
// Response: { team: { _id: string, name: string, code: string, tournament: string, players: Array } }
export async function getTeamById(id: string) {
  try {
    const response = await api.get(`/api/teams/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Delete a team
// Endpoint: DELETE /api/teams/:id
// Request: {}
// Response: { success: boolean, message: string }
export async function deleteTeam(id: string) {
  try {
    const response = await api.delete(`/api/teams/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Add player to team
// Endpoint: POST /api/teams/:id/players
// Request: { name: string, jerseyNumber: number, role: string }
// Response: { success: boolean, player: Player }
export async function addPlayerToTeam(teamId: string, data: {
  name: string;
  jerseyNumber: number;
  role: string;
}) {
  try {
    const response = await api.post(`/api/teams/${teamId}/players`, data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Delete player from team
// Endpoint: DELETE /api/teams/:id/players/:playerId
// Request: {}
// Response: { success: boolean, message: string }
export async function deletePlayerFromTeam(teamId: string, playerId: string) {
  try {
    const response = await api.delete(`/api/teams/${teamId}/players/${playerId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}
