import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { AuthProvider } from "./contexts/AuthContext"
import { Login } from "./pages/Login"
import { Register } from "./pages/Register"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { Layout } from "./components/Layout"
import { BlankPage } from "./pages/BlankPage"
import { AdminDashboard } from "./pages/AdminDashboard"
import { CreateTournament } from "./pages/CreateTournament"
import { TournamentsList } from "./pages/TournamentsList"
import { TournamentDetail } from "./pages/TournamentDetail"
import { CreateTeamWithPlayers } from "./pages/CreateTeamWithPlayers"
import { TeamsList } from "./pages/TeamsList"
import { TeamDetail } from "./pages/TeamDetail"
import { PlayersList } from "./pages/PlayersList"
import { PlayerDetail } from "./pages/PlayerDetail"
import { CreateMatch } from "./pages/CreateMatch"
import { MatchesList } from "./pages/MatchesList"
import { ScoreCounter } from "./pages/ScoreCounter"
import { LiveScoreViewer } from "./pages/LiveScoreViewer"
import { ViewerMatch } from "./pages/ViewerMatch"
import { ViewerLayout } from "./components/ViewerLayout"
import { ViewerTeams } from "./pages/ViewerTeams"
import { ViewerPlayers } from "./pages/ViewerPlayers"
import { ViewerPlayerDetail } from "./pages/ViewerPlayerDetail"
import { ViewerMatchSummary } from "./pages/ViewerMatchSummary"

function App() {
  return (
  <AuthProvider>
    <ThemeProvider defaultTheme="light" storageKey="ui-theme">
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute> <AdminDashboard /> </ProtectedRoute>} />
          
          {/* Tournament Routes */}
          <Route path="/admin/tournaments" element={<ProtectedRoute> <TournamentsList /> </ProtectedRoute>} />
          <Route path="/admin/tournaments/create" element={<ProtectedRoute> <CreateTournament /> </ProtectedRoute>} />
          <Route path="/admin/tournaments/:id" element={<ProtectedRoute> <TournamentDetail /> </ProtectedRoute>} />
          
          {/* Team Routes */}
          <Route path="/admin/teams" element={<ProtectedRoute> <TeamsList /> </ProtectedRoute>} />
          <Route path="/admin/teams/create-with-players" element={<ProtectedRoute> <CreateTeamWithPlayers /> </ProtectedRoute>} />
          <Route path="/admin/teams/:id" element={<ProtectedRoute> <TeamDetail /> </ProtectedRoute>} />
          
          {/* Player Routes */}
          <Route path="/admin/players" element={<ProtectedRoute> <PlayersList /> </ProtectedRoute>} />
          <Route path="/admin/players/:id" element={<ProtectedRoute> <PlayerDetail /> </ProtectedRoute>} />
          
          {/* Match Routes */}
          <Route path="/admin/matches" element={<ProtectedRoute> <MatchesList /> </ProtectedRoute>} />
          <Route path="/admin/matches/create" element={<ProtectedRoute> <CreateMatch /> </ProtectedRoute>} />
          
          {/* Score Counter */}
          <Route path="/admin/score-counter/:id" element={<ProtectedRoute> <ScoreCounter /> </ProtectedRoute>} />
          
          {/* Public Viewer Routes */}
          <Route path="/viewer" element={<ViewerLayout />}>
            <Route index element={<LiveScoreViewer />} />
            <Route path="teams" element={<ViewerTeams />} />
            <Route path="players" element={<ViewerPlayers />} />
            <Route path="players/:id" element={<ViewerPlayerDetail />} />
            <Route path="match/:id" element={<ViewerMatch />} />
            <Route path="match/:id/summary" element={<ViewerMatchSummary />} />
          </Route>
          
          <Route path="*" element={<BlankPage />} />
        </Routes>
      </Router>
      <Toaster />
    </ThemeProvider>
  </AuthProvider>
  )
}

export default App
