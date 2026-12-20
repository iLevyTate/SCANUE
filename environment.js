import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Keep exported credentials first, then local overrides, then project defaults.
dotenv.config({
  path: ['.env.local', '.env'].map(name => fileURLToPath(new URL(name, import.meta.url))),
  override: false,
  quiet: true,
});
