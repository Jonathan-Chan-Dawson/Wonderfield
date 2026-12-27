// Run from Node 24 with a repository .venv, even when uvicorn's optional dotenv extra is absent.
import { parseEnv } from 'node:util';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const root = fileURLToPath(new URL('../',import.meta.url));
// In a second checkout, explicitly point to an existing local venv and settings.
// Only the interpreter and allowlisted settings come from there. Serve the current source.
const localRoot = process.argv[2] || root;
const python = join(localRoot,'.venv',process.platform==='win32'?'Scripts/python.exe':'bin/python');
const envFile = join(localRoot,'backend','.env');
const settings = existsSync(envFile) ? parseEnv(readFileSync(envFile,'utf8')) : {};
const env = {...process.env};
// Load only Wonderfield settings. The file cannot change the Python executable or search path.
for (const key of ['WONDERFIELD_PROVIDER','XKIRO_MODEL','XKIRO_API_KEY','KIRO_API_KEY','KIRO_CLI_PATH','OPENAI_MODEL','OPENAI_API_KEY','WEB_ORIGIN']) {
  if (settings[key] !== undefined && env[key] === undefined) env[key]=settings[key];
}
const server = spawn(python,['-m','uvicorn','backend.main:app','--host','127.0.0.1','--port','8000','--no-proxy-headers'],{cwd:root,env,stdio:'inherit'});
server.on('error',()=>{console.error('Create the repository .venv and install backend/requirements.txt first.');process.exitCode=1;});
server.on('exit',code=>{process.exitCode=code ?? 1;});
