import { createApp } from './app.js';
import { createAssistants } from './pfc.js';

const port = process.env.PORT || 3000;
createApp(createAssistants).listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
