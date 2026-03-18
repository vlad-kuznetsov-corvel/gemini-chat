export const ALLOWED_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.cs', '.json', '.md',
  '.txt', '.css', '.html', '.yaml', '.yml', '.sh',
]);

export const EXCLUDED_DIRS = new Set([
  'node_modules', '.git', 'bin', 'obj', 'dist', 'out',
  '.vscode', '__pycache__',
]);

export const MAX_FILE_SIZE = 200 * 1024; // 200KB
export const MAX_CONTEXT_SIZE = 500 * 1024; // 500KB

export function isAllowedFile(name: string): boolean {
  // Allow .env.example explicitly
  if (name === '.env.example') return true;
  const dot = name.lastIndexOf('.');
  if (dot === -1) return false;
  return ALLOWED_EXTENSIONS.has(name.slice(dot));
}
