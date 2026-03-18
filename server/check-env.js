// Plain CJS script — runs before the dev servers start to validate required config.
require('dotenv').config();
const fs = require('fs');

const creds = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!creds) {
  console.error(
    '\nError: GOOGLE_APPLICATION_CREDENTIALS is not set.\n' +
    'This app requires a GCP service account key file for Vertex AI access.\n' +
    'Set GOOGLE_APPLICATION_CREDENTIALS in your .env file to the path of a valid JSON key file.\n'
  );
  process.exit(1);
}
if (!fs.existsSync(creds)) {
  console.error(
    `\nError: GOOGLE_APPLICATION_CREDENTIALS points to a file that does not exist:\n  ${creds}\n` +
    'Ensure the path is correct and the JSON key file is present before starting the server.\n'
  );
  process.exit(1);
}
if (!process.env.VERTEX_AI_PROJECT_ID) {
  console.error('\nError: VERTEX_AI_PROJECT_ID is not set in .env\n');
  process.exit(1);
}
