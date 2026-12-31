// The Vercel project is rooted at web-frontend. Package only reviewed runtime
// sources, never a developer's backend directory, environment, or test data.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const files = [
  'main', 'generation', 'contracts', 'beacon_suggestions', 'xkiro_provider', 'kiro_provider',
  'openai_provider', 'wonderverse/base', 'wonderverse/plan', 'wonderverse/prompts',
].map(name => 'backend/' + name + '.py');
for (const name of [...files, 'expo/shared/topics.json']) {
  const target = fileURLToPath(new URL('../_wf/' + name, import.meta.url));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(new URL('../../' + name, import.meta.url), target);
}
