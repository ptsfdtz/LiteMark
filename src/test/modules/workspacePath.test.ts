import { describe, expect, it } from 'vitest';
import {
  normalizeWorkspacePath,
  parentDirectory,
  pathBelongsToDirectory,
  workspacePathsEqual,
} from '@/modules/workspacePath';

describe('workspace paths', () => {
  it('treats Windows extended-length paths as their normal drive paths', () => {
    expect(normalizeWorkspacePath('\\\\?\\C:\\Users\\user\\Documents\\notes\\matlab')).toBe(
      'c:/users/user/documents/notes/matlab',
    );
    expect(
      pathBelongsToDirectory(
        '\\\\?\\C:\\Users\\user\\Documents\\notes\\matlab\\01_基础语法.md',
        'C:\\Users\\user\\Documents\\notes',
      ),
    ).toBe(true);
    expect(
      workspacePathsEqual(
        '\\\\?\\C:\\Users\\user\\Documents\\notes\\matlab\\01_基础语法.md',
        'C:\\Users\\user\\Documents\\notes\\matlab\\01_基础语法.md',
      ),
    ).toBe(true);
  });

  it('normalizes extended UNC paths without changing their share boundary', () => {
    expect(normalizeWorkspacePath('\\\\?\\UNC\\server\\share\\notes\\file.md')).toBe(
      '//server/share/notes/file.md',
    );
    expect(
      pathBelongsToDirectory(
        '\\\\?\\UNC\\server\\share\\notes\\file.md',
        '\\\\server\\share\\notes',
      ),
    ).toBe(true);
  });

  it('keeps distinct Unix file names and directories separate', () => {
    expect(workspacePathsEqual('/work/Plan.md', '/work/plan.md')).toBe(false);
    expect(workspacePathsEqual('/work/a\\b.md', '/work/a/b.md')).toBe(false);
    expect(pathBelongsToDirectory('/work/file.md', '/Work')).toBe(false);
    expect(pathBelongsToDirectory('/work/file.md', '/work/')).toBe(true);
  });

  it('matches drive and network paths regardless of case and separator', () => {
    expect(workspacePathsEqual('D:\\Docs\\NOTE.md', 'd:/docs/note.md')).toBe(true);
    expect(workspacePathsEqual('\\\\?\\UNC\\NAS\\Doc\\a.md', '//nas/doc/A.md')).toBe(true);
    expect(pathBelongsToDirectory('D:\\note.md', 'd:/')).toBe(true);
    expect(pathBelongsToDirectory('//nas/doc2/a.md', '//nas/doc')).toBe(false);
  });

  it('keeps filesystem roots intact when navigating to a parent', () => {
    expect(parentDirectory('/note.md')).toBe('/');
    expect(parentDirectory('/')).toBe('/');
    expect(parentDirectory('C:\\note.md')).toBe('C:\\');
    expect(parentDirectory('C:\\')).toBe('C:\\');
    expect(parentDirectory('\\\\?\\D:\\docs')).toBe('\\\\?\\D:\\');
    expect(parentDirectory('\\\\nas\\docs')).toBe('\\\\nas\\docs');
    expect(parentDirectory('\\\\?\\UNC\\nas\\docs')).toBe('\\\\?\\UNC\\nas\\docs');
    expect(parentDirectory('/docs/notes/')).toBe('/docs');
    expect(parentDirectory('/docs/with\\slash.md')).toBe('/docs');
    expect(pathBelongsToDirectory('/note.md', '/')).toBe(true);
    expect(pathBelongsToDirectory('/note.md', '')).toBe(false);
    expect(pathBelongsToDirectory('//nas/share/a.md', '/')).toBe(false);
  });

  it('does not confuse sibling directories with descendants', () => {
    expect(
      pathBelongsToDirectory(
        'C:\\Users\\user\\Documents\\notes-old\\file.md',
        'C:\\Users\\user\\Documents\\notes',
      ),
    ).toBe(false);
  });
});
