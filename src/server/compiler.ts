import { Worker } from 'worker_threads';
export async function executeCode(language: string, code: string, input?: string): Promise<{ output: string; error?: string; executionTime: number }> {
  const start = performance.now();
  try {
    if (language === 'javascript') { const result = await runJavaScript(code, input); return { ...result, executionTime: performance.now() - start }; }
    throw new Error(Language  not supported);
  } catch (err: any) { return { output: '', error: err.message, executionTime: performance.now() - start }; }
}
async function runJavaScript(code: string, input?: string): Promise<{ output: string; error?: string }> {
  return new Promise((resolve) => { const chunks: string[] = []; const worker = new Worker(${__dirname}/sandbox-worker.js, { workerData: { code, input } }); worker.on('message', resolve); worker.on('error', (err) => resolve({ output: '', error: err.message })); setTimeout(() => { worker.terminate(); resolve({ output: chunks.join(''), error: 'Execution timed out' }); }, 10000); });
}
