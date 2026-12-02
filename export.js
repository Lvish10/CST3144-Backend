// ============================================================
// DATABASE EXPORT
// This script makes JSON copies of my Atlas collections for the final coursework submission.
// ============================================================
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const {
  MongoClient,
  BSON
} = require('mongodb');

const client = new MongoClient(
  process.env.MONGODB_URI
);

async function exportCollections() {
  await client.connect();

  const db = client.db(
    process.env.DB_NAME || 'after_school'
  );

  const outputDir = path.join(
    __dirname,
    'database-exports'
  );

  fs.mkdirSync(outputDir, {
    recursive: true
  });

  // Export each collection separately so the submission contains the actual database data.
  for (const collectionName of [
    'lesson',
    'order',
    'teacher'
  ]) {
    const documents = await db
      .collection(collectionName)
      .find({})
      .toArray();

    const filename = path.join(
      outputDir,
      `${collectionName}.json`
    );

    fs.writeFileSync(
      filename,
      BSON.EJSON.stringify(
        documents,
        null,
        2,
        { relaxed: false }
      )
    );

    console.log(
      `Exported ${collectionName} -> ${filename}`
    );
  }

  await client.close();
}

exportCollections().catch(error => {
  console.error(error);
  process.exit(1);
});
