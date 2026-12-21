// Waits until MongoDB answers a ping (CI: the mongo service may need a few seconds to start).
// Usage: node scripts/wait-for-mongo.mjs [uri] [attempts]
import { MongoClient } from 'mongodb';

const uri = process.argv[2] || 'mongodb://mongo:27017';
const attempts = Number(process.argv[3] || 30);

for (let i = 1; i <= attempts; i++) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
  try {
    await client.connect();
    await client.db('admin').command({ ping: 1 });
    console.log(`MongoDB at ${uri} is ready`);
    await client.close();
    process.exit(0);
  } catch (err) {
    console.log(`Waiting for MongoDB at ${uri} (${i}/${attempts}): ${err.message}`);
    await client.close().catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}
console.error(`MongoDB at ${uri} did not become ready`);
process.exit(1);
