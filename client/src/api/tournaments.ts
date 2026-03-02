import api from './api';

// Description: Get all tournaments
// Endpoint: GET /api/tournaments
// Request: {}
// Response: { tournaments: Array<{ _id: string, name: string, format: string, oversPerInnings: number, status: string, createdAt: string }> }
export async function getTournaments() {
  try {
    const response = await api.get('/api/tournaments');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Create a new tournament
// Endpoint: POST /api/tournaments
// Request: { name: string, format: string, oversPerInnings: number }
// Response: { success: boolean, tournament: { _id: string, name: string, format: string, oversPerInnings: number } }
export async function createTournament(data: {
  name: string;
  format: string;
  oversPerInnings: number;
}) {
  try {
    const response = await api.post('/api/tournaments', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get tournament by ID
// Endpoint: GET /api/tournaments/:id
// Request: {}
// Response: { tournament: { _id: string, name: string, format: string, oversPerInnings: number, teams: Array, matches: Array } }
export async function getTournamentById(id: string) {
  try {
    const response = await api.get(`/api/tournaments/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Delete a tournament
// Endpoint: DELETE /api/tournaments/:id
// Request: {}
// Response: { success: boolean, message: string }
export async function deleteTournament(id: string) {
  try {
    const response = await api.delete(`/api/tournaments/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}
