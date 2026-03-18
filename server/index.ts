import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import { VertexAI, Content } from '@google-cloud/vertexai';

dotenv.config();

// Validate all required config before starting anything
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!credentialsPath) {
  console.error(
    '\nError: GOOGLE_APPLICATION_CREDENTIALS is not set.\n' +
    'This app requires a GCP service account key file for Vertex AI access.\n' +
    'Set GOOGLE_APPLICATION_CREDENTIALS in your .env file to the path of a valid JSON key file.\n'
  );
  process.exit(1);
}
if (!fs.existsSync(credentialsPath)) {
  console.error(
    `\nError: GOOGLE_APPLICATION_CREDENTIALS points to a file that does not exist:\n  ${credentialsPath}\n` +
    'Ensure the path is correct and the JSON key file is present before starting the server.\n'
  );
  process.exit(1);
}

const project = process.env.VERTEX_AI_PROJECT_ID;
if (!project) {
  console.error('\nError: VERTEX_AI_PROJECT_ID is not set in .env\n');
  process.exit(1);
}

const location = process.env.VERTEX_AI_LOCATION || 'us-central1';
const modelId = process.env.VERTEX_AI_MODEL_ID || 'gemini-2.5-pro';
const port = parseInt(process.env.PORT || '3001', 10);

const vertexAI = new VertexAI({ project, location });

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

interface ChatMessage {
  role: string;
  content: string;
}

app.post('/api/chat', async (req, res) => {
  const { messages }: { messages: ChatMessage[] } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'messages array is required' });
    return;
  }

  try {
    const model = vertexAI.getGenerativeModel({ model: modelId });

    const contents: Content[] = messages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const result = await model.generateContent({ contents });
    const candidate = result.response.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text ?? '';

    res.json({ response: text });
  } catch (err) {
    console.error('Vertex AI error:', err);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log(`Project: ${project} | Location: ${location} | Model: ${modelId}`);
});
