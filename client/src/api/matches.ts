import api from './api';

// Description: Get all matches
// Endpoint: GET /api/matches
// Request: {}
// Response: { matches: Array<{ _id: string, tournament: string, teamA: string, teamB: string, status: string, date: string, venue: string }> }
export async function getMatches(tournamentId?: string, createdBy?: string) {
  try {
    const params = new URLSearchParams();
    if (tournamentId) params.set('tournament', tournamentId);
    if (createdBy) params.set('createdBy', createdBy);
    const qs = params.toString();
    const response = await api.get(`/api/matches${qs ? `?${qs}` : ''}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Create a new match
// Endpoint: POST /api/matches
// Request: { tournament: string, teamA: string, teamB: string, date: string, venue: string, oversPerInnings: number }
// Response: { success: boolean, match: { _id: string, tournament: string, teamA: string, teamB: string, status: string, date: string, venue: string } }
export async function createMatch(data: {
  tournament: string;
  teamA: string;
  teamB: string;
  date: string;
  venue: string;
  oversPerInnings: number;
}) {
  try {
    const response = await api.post('/api/matches', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get match by ID
// Endpoint: GET /api/matches/:id
// Request: {}
// Response: { match: { _id: string, tournament: string, teamA: string, teamB: string, status: string, date: string, venue: string, innings: Array } }
export async function getMatchById(id: string) {
  try {
    const response = await api.get(`/api/matches/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Start a match
// Endpoint: POST /api/matches/:id/start
// Request: {}
// Response: { success: boolean, match: { _id: string, status: string } }
export async function startMatch(id: string) {
  try {
    const response = await api.post(`/api/matches/${id}/start`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Delete a match
// Endpoint: DELETE /api/matches/:id
// Request: {}
// Response: { success: boolean, message: string }
export async function deleteMatch(id: string) {
  try {
    const response = await api.delete(`/api/matches/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}
