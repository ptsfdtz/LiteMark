// Paths come from the document itself, including extended Windows paths from
// Tauri. Lowercasing POSIX names can merge two different tabs or edit targets.
function isWindowsPath(path: string): boolean {
  return /^(?:[a-z]:[\\/]|[\\/]{2})/i.test(path);
}

export function normalizeWorkspacePath(path: string): string {
  if (!isWindowsPath(path)) return path.replace(/\/+$/, '') || (path ? '/' : '');

  let normalized = path.replace(/\\/g, '/').toLowerCase();
  if (normalized.startsWith('//?/unc/')) {
    normalized = '//' + normalized.slice(8);
  } else if (normalized.startsWith('//?/')) {
    normalized = normalized.slice(4);
  }
  return normalized.replace(/\/+$/, '').replace(/^([a-z]:)$/, '$1/');
}

export function pathBelongsToDirectory(path: string | null, directory: string): boolean {
  if (!path || !directory) return false;
  const normalizedPath = normalizeWorkspacePath(path);
  const normalizedDirectory = normalizeWorkspacePath(directory);
  if (normalizedDirectory === '/')
    return normalizedPath.startsWith('/') && !normalizedPath.startsWith('//');
  const prefix = normalizedDirectory.endsWith('/')
    ? normalizedDirectory
    : normalizedDirectory + '/';
  return normalizedPath === normalizedDirectory || normalizedPath.startsWith(prefix);
}

export function workspacePathsEqual(
  left: string | null | undefined,
  right: string | null | undefined,
): boolean {
  if (left == null || right == null) return left == null && right == null;
  return normalizeWorkspacePath(left) === normalizeWorkspacePath(right);
}

export function parentDirectory(path: string): string {
  const windows = isWindowsPath(path);
  const slashed = windows ? path.replace(/\\/g, '/') : path;
  // Slice the original path so native calls keep its casing, separators and prefix.
  const root = windows
    ? (slashed.match(/^(?:\/\/\?\/)?[a-z]:\//i)?.[0] ??
      slashed.match(/^\/\/(?:\?\/UNC\/)?[^/]+\/[^/]+/i)?.[0] ??
      '')
    : slashed.startsWith('/')
      ? '/'
      : '';
  const trimmed = slashed.replace(/\/+$/, '');
  if (trimmed.length <= root.length) return path.slice(0, root.length);
  const separator = trimmed.lastIndexOf('/');
  if (separator < 0) return path;
  return path.slice(0, Math.max(root.length, separator));
}
