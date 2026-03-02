"use strict";
// import dotenv from 'dotenv';
// import mongoose from 'mongoose';
// import { generatePasswordHash } from '../utils/password';
// import User from '../models/User';
// import Tournament from '../models/Tournament';
// import Team from '../models/Team';
// import Player from '../models/Player';
// import Match from '../models/Match';
// import { ROLES } from 'shared';
// dotenv.config();
// async function run() {
//   const db = process.env.DATABASE_URL;
//   if (!db) {
//     console.error('DATABASE_URL not set');
//     process.exit(1);
//   }
//   await mongoose.connect(db);
//   const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
//   const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
//   let admin = await User.findOne({ email: adminEmail });
//   if (!admin) {
//     const hash = await generatePasswordHash(adminPassword);
//     admin = await User.create({
//       email: adminEmail,
//       password: hash,
//       role: ROLES.ADMIN,
//     });
//     console.log('Admin user created:', adminEmail);
//   } else {
//     console.log('Admin user exists:', adminEmail);
//   }
//   const tournament = await Tournament.create({
//     name: 'IPL 2024',
//     format: 'Group Stage',
//     oversPerInnings: 20,
//     status: 'active',
//   });
//   const teamA = await Team.create({
//     name: 'Mumbai Indians',
//     code: 'MI',
//     tournament: tournament._id,
//   });
//   const teamB = await Team.create({
//     name: 'Chennai Super Kings',
//     code: 'CSK',
//     tournament: tournament._id,
//   });
//   const teamC = await Team.create({
//     name: 'Royal Challengers',
//     code: 'RCB',
//     tournament: tournament._id,
//   });
//   const playersA = await Player.insertMany([
//     { name: 'Rohit Sharma', jerseyNumber: 45, role: 'Batsman', team: teamA._id },
//     { name: 'Jasprit Bumrah', jerseyNumber: 93, role: 'Bowler', team: teamA._id },
//     { name: 'Suryakumar Yadav', jerseyNumber: 63, role: 'Batsman', team: teamA._id },
//   ]);
//   const playersB = await Player.insertMany([
//     { name: 'MS Dhoni', jerseyNumber: 7, role: 'Wicket-keeper', team: teamB._id },
//     { name: 'Ravindra Jadeja', jerseyNumber: 8, role: 'All-rounder', team: teamB._id },
//     { name: 'Ruturaj Gaikwad', jerseyNumber: 31, role: 'Batsman', team: teamB._id },
//   ]);
//   const playersC = await Player.insertMany([
//     { name: 'Virat Kohli', jerseyNumber: 18, role: 'Batsman', team: teamC._id },
//     { name: 'Mohammed Siraj', jerseyNumber: 13, role: 'Bowler', team: teamC._id },
//     { name: 'Glenn Maxwell', jerseyNumber: 32, role: 'All-rounder', team: teamC._id },
//   ]);
//   teamA.players = playersA.map(p => p._id);
//   teamB.players = playersB.map(p => p._id);
//   teamC.players = playersC.map(p => p._id);
//   await teamA.save();
//   await teamB.save();
//   await teamC.save();
//   const match1 = await Match.create({
//     tournament: tournament._id,
//     teamA: teamA._id,
//     teamB: teamB._id,
//     status: 'scheduled',
//     date: new Date(),
//     venue: 'Wankhede Stadium',
//     oversPerInnings: 20,
//     currentInnings: 1,
//     innings: [],
//     events: [],
//   });
//   const match2 = await Match.create({
//     tournament: tournament._id,
//     teamA: teamC._id,
//     teamB: teamA._id,
//     status: 'scheduled',
//     date: new Date(),
//     venue: 'M. Chinnaswamy Stadium',
//     oversPerInnings: 20,
//     currentInnings: 1,
//     innings: [],
//     events: [],
//   });
//   tournament.teams = [teamA._id, teamB._id, teamC._id];
//   tournament.matches = [match1._id, match2._id];
//   await tournament.save();
//   console.log('Seed completed');
//   await mongoose.disconnect();
//   process.exit(0);
// }
// run().catch(async (err) => {
//   console.error(err);
//   await mongoose.disconnect();
//   process.exit(1);
// });
//# sourceMappingURL=seed.js.map