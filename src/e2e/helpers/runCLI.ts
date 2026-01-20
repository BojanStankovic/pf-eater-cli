import { spawn } from 'child_process';
import path from 'path';

export interface CLIResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

/**
 * Executes the CLI with the given arguments and returns the result.
 * Uses tsx to run the TypeScript source directly.
 */
export function runCLI(args: string[]): Promise<CLIResult> {
  return new Promise((resolve) => {
    const projectRoot = path.resolve(import.meta.dirname, '../../..');
    const entryPoint = path.join(projectRoot, 'src/index.ts');

    const child = spawn('npx', ['tsx', entryPoint, ...args], {
      cwd: projectRoot,
      shell: true,
      env: { ...process.env },
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', (code) => {
      resolve({
        exitCode: code ?? 1,
        stdout,
        stderr,
      });
    });

    child.on('error', (err) => {
      resolve({
        exitCode: 1,
        stdout,
        stderr: stderr + err.message,
      });
    });
  });
}
