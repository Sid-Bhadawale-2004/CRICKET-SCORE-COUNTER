# CricketHub Project Documentation

## 1. Introduction
CricketHub is a full-stack application for managing tournaments and scoring live cricket matches. It provides admin tools to create tournaments, teams, players, schedule matches, and an in-match score counter that enforces cricket rules such as striker rotation, extras, wickets, overs-per-innings limits, and innings switching. It includes a viewer page for live match status.

- Technology:
  - Frontend: React + Vite, TypeScript
  - Backend: Node.js (Express), TypeScript
  - Database: MongoDB (Mongoose)
  - Auth: JWT, optional OAuth (configurable)
  - CI/CD: GitLab CI for lint and build; GitLab Pages to publish client build

## 1.1 Project Scope
- Tournament management: create, list, detail view, delete
- Team management: create, list, detail view with players
- Player management: create, list, delete
- Match management: schedule, start, live scoring, complete, delete
- Live Score Counter: runs, wickets, extras (wide, no-ball, bye, leg-bye), striker/non-striker rotation, openers selection, bowler change, undo ball, innings end
- Live Score Viewer: read-only view of live matches
- Authentication: email/password; optional OAuth strategy
- CI/CD: automated lint/build pipeline and static site publishing

## 2. Analysis and Design

### 2.1 Entity Relationship Diagram (ERD)
Entities:
- Tournament (1) — (M) Team
- Tournament (1) — (M) Match
- Team (1) — (M) Player
- Match (1) — (M) Ball
- Match (1) — (M) Innings snapshots (embedded in match)
- Player relations captured in Match snapshots (batsmen, bowlers)

Textual relationships:
- Tournament has many Teams and Matches (`server/models/Tournament.ts:14`).
- Team belongs to one Tournament and has many Players (`server/models/Team.ts:10`).
- Player belongs to one Team (`server/models/Player.ts:13`).
- Match belongs to one Tournament, references Team A and Team B (`server/models/Match.ts:107–114`).
- Ball belongs to one Match (`server/models/Ball.ts:18`).

### 2.2 Use Case Diagrams
Core Actors:
- Admin: manages tournaments, teams, players, matches, performs live scoring.
- Viewer: views match details and live score.

Key use cases:
- Admin: Create Tournament, Create Team, Add Player, Schedule Match, Start Match, Set Openers, Update Ball (runs/extras/wicket), Undo Ball, Change Bowler, End Innings, End Match, Delete Tournament/Match.
- Viewer: Browse Live Matches, View Match Details and Over-by-over Events.

### 2.3 Table Structure / Data Dictionary
Data models and key fields:

1) Tournament (`server/models/Tournament.ts:14–24`)
- `_id`: ObjectId
- `name`: string
- `format`: string
- `oversPerInnings`: number
- `status`: enum `active|completed|inactive`
- `createdAt`: Date
- `teams`: ObjectId[]
- `matches`: ObjectId[]

2) Team (`server/models/Team.ts:10–21`)
- `_id`: ObjectId
- `name`: string
- `code`: string (uppercase, 1–5 chars)
- `tournament`: ObjectId (ref Tournament)
- `players`: ObjectId[] (ref Player)

3) Player (`server/models/Player.ts:11–22`)
- `_id`: ObjectId
- `name`: string
- `jerseyNumber`: number
- `role`: enum `Batsman|Bowler|All-rounder|Wicket-keeper`
- `team`: ObjectId (ref Team)

4) Match (`server/models/Match.ts:107–143`)
- `_id`: ObjectId
- `tournament`: ObjectId (ref Tournament)
- `teamA`: ObjectId (ref Team)
- `teamB`: ObjectId (ref Team)
- `status`: enum `scheduled|live|completed`
- `date`: Date
- `venue`: string
- `oversPerInnings`: number
- `currentInnings`: number
- `innings`: [Innings snapshot] (embedded)
- `events`: [BallEvent] (embedded)
- `winner`: ObjectId? (ref Team)
- `winMargin`: number?
- `winType`: enum `runs|wickets|tie`?

5) Innings (embedded) (`server/models/Match.ts:85–106`)
- `inningsNumber`: number
- `battingTeam`: ObjectId (ref Team)
- `bowlingTeam`: ObjectId (ref Team)
- `totalRuns`: number
- `wickets`: number
- `overs`: number
- `balls`: number
- `batsmen`: [BatsmanSnapshot]
- `bowlers`: [BowlerSnapshot]
- `extras`: { `wides`, `noBalls`, `byes`, `legByes` }

6) BatsmanSnapshot (embedded) (`server/models/Match.ts:58–73`)
- `player`: ObjectId (ref Player)
- `name`, `jerseyNumber`
- `runs`, `balls`, `fours`, `sixes`
- `isStriker`: boolean
- `dismissal`: string|null

7) BowlerSnapshot (embedded) (`server/models/Match.ts:75–88`)
- `player`: ObjectId (ref Player)
- `name`, `jerseyNumber`
- `overs`, `maidens`, `runs`, `wickets`
- `balls`: number (internal tracking for current over)
- `isCurrent`: boolean

8) Ball (`server/models/Ball.ts:18–37`)
- `_id`: ObjectId
- `match`: ObjectId (ref Match)
- `inningsNumber`: number
- `over`: number
- `ball`: number
- `runs`: number
- `isWicket`: boolean
- `extrasType`: `wide|noBall|bye|legBye`?
- `extrasRuns`: number?
- `striker`, `nonStriker`, `bowler`: ObjectId?
- `dismissal`: string|null
- `createdAt`: Date

9) User (`server/models/User.ts:24–76`)
- `_id`: ObjectId
- `email`: string
- `password`: string|null
- `createdAt`: Date
- `lastLoginAt`: Date
- `isActive`: boolean
- `role`: enum (from `shared`)
- `refreshToken`: string
- `oauthProvider`: string?
- `oauthId`: string?

### 2.4 Sample Input and Output Screens
Screens in the app:
- Admin Dashboard (`client/src/pages/AdminDashboard.tsx:1`)
- Tournaments List (`client/src/pages/TournamentsList.tsx:1`)
- Tournament Detail (`client/src/pages/TournamentDetail.tsx:1`)
- Matches List (`client/src/pages/MatchesList.tsx:1`)
- Live Score Counter (`client/src/pages/ScoreCounter.tsx:1`)
- Live Score Viewer (`client/src/pages/LiveScoreViewer.tsx:1`)

Sample valid records (5 per entity example):
- Tournament creation payload (POST `/api/tournaments`):
```json
{ "name": "Summer Cup", "format": "League", "oversPerInnings": 20 }
```
Repeat with: "Monsoon Cup", "Autumn Cup", "Winter Cup", "Spring Cup".

- Team creation (POST `/api/teams`):
```json
{ "name": "Warriors", "code": "WAR", "tournament": "<TournamentId>" }
```
Repeat: "Titans" "TIT", "Knights" "KNI", "Rangers" "RAN", "Spartans" "SPA".

- Player creation (POST `/api/players`):
```json
{ "name": "Alice", "jerseyNumber": 7, "role": "Batsman", "team": "<TeamId>" }
```
Repeat with "Bob" 18 Bowler, "Charlie" 23 All-rounder, "Diana" 45 Wicket-keeper, "Evan" 10 Batsman.

- Match creation (POST `/api/matches`):
```json
{ "tournament": "<TournamentId>", "teamA": "<TeamIdA>", "teamB": "<TeamIdB>", "date": "2025-01-02", "venue": "Main Ground", "oversPerInnings": 20 }
```
Repeat 5 matches with distinct teams/dates.

Live scoring samples:
- Update ball runs (POST `/api/scores/update-ball`):
```json
{ "matchId": "<MatchId>", "runs": 4, "strikerId": "<PlayerIdA>", "bowlerId": "<PlayerIdB>" }
```
- Extras with modal: wide+2
```json
{ "matchId": "<MatchId>", "runs": 2, "extras": "wide", "strikerId": "<PlayerIdA>", "bowlerId": "<PlayerIdB>" }
```
- Wicket:
```json
{ "matchId": "<MatchId>", "wicket": true, "dismissalMode": "Bowled", "strikerId": "<PlayerIdA>", "bowlerId": "<PlayerIdB>" }
```
- Undo ball (POST `/api/scores/undo-ball`):
```json
{ "matchId": "<MatchId>" }
```

Screens present valid displays with lists ≥ 5 items once seeded or through admin usage. The “Current Over” chip labels show extras as `Wd+2`, `Nb+1` (`client/src/pages/ScoreCounter.tsx:575–585`).

## 3. User Manual

### 3.1 Authentication
- Login page (`client/src/pages/Login.tsx:87–110`): enter email/password. On success, stored tokens enable API access.
- Token refresh handled automatically (`client/src/api/api.ts:38–93`).

### 3.2 Admin Dashboard
- Overview of active tournaments and live matches (`client/src/pages/AdminDashboard.tsx:1–72`).

### 3.3 Tournaments
- List: create, view, delete (`client/src/pages/TournamentsList.tsx:65–159`).
- Delete prompts confirmation and updates list.

### 3.4 Teams
- Manage teams for a tournament (`server/routes/teamRoutes.ts:25–54` provides backend endpoints).
- Team detail shows players.

### 3.5 Players
- Create players with a role and jersey; list/delete (`client/src/pages/PlayersList.tsx:1–18` for UI; `client/src/api/players.ts:1–45` for API).
- Validation: jersey numbers unique per team (`server/models/Player.ts:21`).

### 3.6 Matches
- Schedule matches from tournament teams (`server/routes/matchRoutes.ts:21–47`).
- Start match transitions status to live and initializes innings (`server/routes/matchRoutes.ts:61–96`).
- Delete match with confirmation (`server/routes/matchRoutes.ts:98–105`).

### 3.7 Live Score Counter
- Access via Matches list; shows current innings header, batting and bowling cards.
- Actions:
  - Runs buttons (0–6) update striker and bowler stats (`server/routes/scoreRoutes.ts:62–85`).
  - Extras open modal; confirm to add extras; extras don’t consume a ball (per project rule) (`server/routes/scoreRoutes.ts:40–52`).
  - Wicket opens a modal; select batsman and dismissal mode (`client/src/components/WicketModal.tsx:20–42`).
  - Undo reverts last fair delivery or extras state appropriately (`server/routes/scoreRoutes.ts:186–221`).
  - End innings and end match actions available.
  - Change bowler after over completion prompt (`client/src/pages/ScoreCounter.tsx:214–230`).
  - Openers, incoming batsman selection modals included (`client/src/pages/ScoreCounter.tsx:693–756, 758–800`).
- Validations:
  - Striker rotates on odd bat runs only (`server/routes/scoreRoutes.ts:80–85`).
  - Overs-per-innings respected; innings auto-switch at limit (`server/routes/scoreRoutes.ts:88–109`).

### 3.8 Live Score Viewer
- Read-only display of match status and events (`client/src/pages/LiveScoreViewer.tsx:1`).

### 3.9 Deletes
- Tournaments: delete cascades teams and matches (`server/routes/tournamentRoutes.ts:66–75`).
- Matches: delete removes one match (`server/routes/matchRoutes.ts:98–105`).

### 3.10 Data Entry Validations
- Player jersey uniqueness per team (`server/models/Player.ts:21`).
- Team code uppercase and 1–5 chars (`server/models/Team.ts:12`).
- Overs per innings >= 1 (`server/models/Tournament.ts:16`, `server/models/Match.ts:113`).
- Auth tokens required for protected routes (`server/routes/middlewares/auth` used in routes).

## 4. Publication / Competition Certificates
If applicable, attach scanned certificates and references here. This section is optional and depends on institute requirements.

## Appendix: CI/CD
- `.gitlab-ci.yml` provides stages to install, lint, build, and publish client via GitLab Pages.
- Environment variables to set in CI:
  - `DATABASE_URL`, `JWT_SECRET`, `REFRESH_TOKEN_SECRET`
  - Optional: `AUTH_STRATEGY`, `PYTHAGORA_IDP_URL`, `OAUTH_CLIENT_ID`, `OAUTH_CLIENT_SECRET`

