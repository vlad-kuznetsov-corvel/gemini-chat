import { FileEntry } from '../types';
import { MAX_CONTEXT_SIZE } from '../utils/fileFilters';

interface Props {
  files: FileEntry[];
  onOpenFolder: () => void;
  onToggleFile: (path: string) => void;
  onToggleAll: (checked: boolean) => void;
}

export function FilePanel({ files, onOpenFolder, onToggleFile, onToggleAll }: Props) {
  const checkedSize = files.filter((f) => f.checked).reduce((sum, f) => sum + f.size, 0);
  const overLimit = checkedSize > MAX_CONTEXT_SIZE;
  const checkedCount = files.filter((f) => f.checked).length;
  const allChecked = files.length > 0 && checkedCount === files.length;

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className="file-panel">
      <div className="file-panel__header">
        <span className="file-panel__title">File Context</span>
        <button className="file-panel__open-btn" onClick={onOpenFolder}>
          Open Folder
        </button>
      </div>

      {files.length === 0 ? (
        <div className="file-panel__empty">No folder open. Click "Open Folder" to browse files.</div>
      ) : (
        <>
          <div className="file-panel__toolbar">
            <label className="file-panel__check-all">
              <input
                type="checkbox"
                checked={allChecked}
                onChange={(e) => onToggleAll(e.target.checked)}
              />
              {checkedCount}/{files.length} selected
            </label>
            {checkedSize > 0 && (
              <span className={`file-panel__size ${overLimit ? 'file-panel__size--warn' : ''}`}>
                {overLimit ? '⚠ ' : ''}{formatSize(checkedSize)}
                {overLimit && ' (exceeds 500KB limit)'}
              </span>
            )}
          </div>

          <ul className="file-panel__list">
            {files.map((f) => (
              <li key={f.path} className="file-panel__item">
                <label className="file-panel__label">
                  <input
                    type="checkbox"
                    checked={f.checked}
                    onChange={() => onToggleFile(f.path)}
                  />
                  <span className="file-panel__path" title={f.path}>
                    {f.path}
                  </span>
                  <span className="file-panel__filesize">{formatSize(f.size)}</span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
