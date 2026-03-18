import { useState } from 'react';
import { FileEntry } from '../types';
import { isAllowedFile, EXCLUDED_DIRS, MAX_FILE_SIZE } from '../utils/fileFilters';

async function collectFiles(
  dir: FileSystemDirectoryHandle,
  basePath: string,
  results: FileEntry[]
): Promise<void> {
  for await (const [name, handle] of dir) {
    if (handle.kind === 'directory') {
      if (!EXCLUDED_DIRS.has(name)) {
        await collectFiles(
          handle as FileSystemDirectoryHandle,
          basePath ? `${basePath}/${name}` : name,
          results
        );
      }
    } else if (handle.kind === 'file' && isAllowedFile(name)) {
      const fileHandle = handle as FileSystemFileHandle;
      const file = await fileHandle.getFile();
      const path = basePath ? `${basePath}/${name}` : name;
      if (file.size > MAX_FILE_SIZE) {
        console.warn(`Skipping ${path}: size ${file.size} exceeds 200KB limit`);
        continue;
      }
      results.push({ name, path, handle: fileHandle, size: file.size, checked: false });
    }
  }
}

export function useFileSystem() {
  const [files, setFiles] = useState<FileEntry[]>([]);

  async function openFolder() {
    try {
      const dir = await window.showDirectoryPicker({ mode: 'read' });
      const results: FileEntry[] = [];
      await collectFiles(dir, '', results);
      results.sort((a, b) => a.path.localeCompare(b.path));
      setFiles(results);
    } catch (err) {
      if ((err as DOMException).name !== 'AbortError') {
        console.error('Failed to open folder:', err);
      }
    }
  }

  function toggleFile(path: string) {
    setFiles((prev) =>
      prev.map((f) => (f.path === path ? { ...f, checked: !f.checked } : f))
    );
  }

  function toggleAll(checked: boolean) {
    setFiles((prev) => prev.map((f) => ({ ...f, checked })));
  }

  async function readCheckedFiles(): Promise<Array<{ path: string; content: string }>> {
    const checked = files.filter((f) => f.checked);
    return Promise.all(
      checked.map(async (f) => {
        const file = await f.handle.getFile();
        const content = await file.text();
        return { path: f.path, content };
      })
    );
  }

  return { files, openFolder, toggleFile, toggleAll, readCheckedFiles };
}
