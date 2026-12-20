import express from 'express';
import { fileURLToPath } from 'node:url';

export function createApp(createAssistants) {
  const app = express();
  app.use(express.static(fileURLToPath(new URL('./public/', import.meta.url))));
  app.use(express.json());

  // A JSON parser error can contain the original request. Keep it out of logs and responses.
  app.use((error, req, res, next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).json({ error: 'Invalid request.' });
  });

  let assistants;
  (async () => {
    try {
      assistants = await createAssistants();
      console.log('Assistants initialized successfully.');
    } catch {
      console.error('Assistant initialization failed. Check the server configuration.');
    }
  })();

  app.post('/api/analyze', async (req, res) => {
    const { inputText, context } = req.body ?? {};
    if (typeof inputText !== 'string' || !inputText.trim()) {
      return res.status(400).json({ error: 'Input text is required.' });
    }
    if (!assistants) {
      return res.status(503).json({ error: 'Assistants are unavailable. Try again later.' });
    }

    try {
      const output = await assistants.QLearning(inputText, context);
      res.json({ response: output });
    } catch {
      console.error('Analysis failed.');
      res.status(500).json({ error: 'An error occurred during analysis.' });
    }
  });

  return app;
}
