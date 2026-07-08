import { useState, useRef } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import type { AppData } from './types';
import { parseDataFile } from './parseDataFile';
import { PackList } from './components/PackList';
import { PackDetail } from './components/PackDetail';

type LoadingState = 'idle' | 'loading' | 'done' | 'error';

function DataViewer() {
  const [appData, setAppData] = useState<AppData | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [selectedPackId, setSelectedPackId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoadingState('loading');
    setErrorMessage('');

    try {
      const data = await parseDataFile(file);
      setAppData(data);
      setSelectedPackId(data.Packs[0]?.Id ?? null);
      setLoadingState('done');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : String(err));
      setLoadingState('error');
    }
  }

  function handleReset() {
    setAppData(null);
    setLoadingState('idle');
    setErrorMessage('');
    setSelectedPackId(null);
    // Clear the file input so the same file can be re-uploaded
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  const selectedPack = appData?.Packs.find((p) => p.Id === selectedPackId) ?? null;

  // ── Upload screen ────────────────────────────────────────────────────────────
  if (loadingState === 'idle' || loadingState === 'loading' || loadingState === 'error') {
    return (
      <div className="upload-screen">
        <h1 className="upload-screen__title">Data File Viewer</h1>
        <label className="upload-screen__dropzone" htmlFor="dat-file-input">
          <svg
            className="upload-screen__icon"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
          <span className="upload-screen__cta">
            {loadingState === 'loading' ? 'Parsing file…' : 'Click to select a .dat file'}
          </span>
          <span className="upload-screen__hint">Gzipped JSON export (.dat)</span>
          <input
            id="dat-file-input"
            ref={fileInputRef}
            type="file"
            accept=".dat"
            className="upload-screen__input"
            onChange={handleFileChange}
            disabled={loadingState === 'loading'}
            aria-label="Select a .dat data file"
          />
        </label>

        {loadingState === 'error' && (
          <p className="upload-screen__error" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    );
  }

  // ── Main viewer ──────────────────────────────────────────────────────────────
  return (
    <div className="viewer">
      <header className="viewer__header">
        <span className="viewer__summary">
          {appData!.Packs.length} pack{appData!.Packs.length !== 1 ? 's' : ''},{' '}
          {appData!.Rules.length} rule{appData!.Rules.length !== 1 ? 's' : ''} loaded
        </span>
        <button className="viewer__reset-btn" onClick={handleReset}>
          Load another file
        </button>
      </header>

      <div className="viewer__body">
        <PackList
          packs={appData!.Packs}
          selectedId={selectedPackId}
          onSelect={setSelectedPackId}
        />

        <main className="viewer__detail">
          {selectedPack ? (
            <PackDetail pack={selectedPack} rules={appData!.Rules} />
          ) : (
            <p className="viewer__empty">Select a pack from the list to see its details.</p>
          )}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        <div className="app-shell">
          <nav className="app-nav">
            <span className="app-nav__user">{user?.signInDetails?.loginId}</span>
            <button className="app-nav__signout" onClick={signOut}>
              Sign out
            </button>
          </nav>
          <DataViewer />
        </div>
      )}
    </Authenticator>
  );
}

export default App;
