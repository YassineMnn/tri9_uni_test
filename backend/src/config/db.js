const { Pool } = require('pg');
const mongoose = require('mongoose');
const neo4j = require('neo4j-driver');

const pg = new Pool({ connectionString: process.env.DATABASE_URL });
const connectMongo = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
};
const graph = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD)
);
const connectNeo4j = async () => {
  await graph.verifyConnectivity();
  console.log('Neo4j connected');
};
module.exports = { pg, connectMongo, graph, connectNeo4j };
