import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';

const candidates = [
  process.env.CHROME_BIN,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);

const browserPath = candidates.find(path => existsSync(path));
const env = { ...process.env };

if (browserPath) {
  env.CHROME_BIN = browserPath;
  console.log(`Using browser binary: ${browserPath}`);
}

const ngBin = process.platform === 'win32'
  ? '.\\node_modules\\.bin\\ng.cmd'
  : './node_modules/.bin/ng';

const command = process.platform === 'win32' ? 'cmd.exe' : ngBin;
const args = process.platform === 'win32'
  ? ['/d', '/s', '/c', ngBin, 'test', '--watch=false', '--browsers=ChromeHeadless']
  : ['test', '--watch=false', '--browsers=ChromeHeadless'];

const child = spawn(
  command,
  args,
  {
    env,
    stdio: 'inherit'
  }
);

child.on('error', error => {
  console.error(error.message);
  process.exit(1);
});

child.on('exit', code => {
  process.exit(code ?? 1);
});
