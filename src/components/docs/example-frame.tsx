'use client';

import { useId, useState, type ReactNode } from 'react';
import { Highlight } from 'prism-react-renderer';
import styles from './example-frame.module.css';

/** Source is complete consumer code; truncation affects display only, never copy. */
export function ExampleFrame({
  preview,
  source,
  controls,
}: {
  preview: ReactNode;
  source: string;
  controls?: ReactNode;
}) {
  const sourceId = useId();
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState('');
  const lines = source.trimEnd().split('\n').length;
  const excerptLines = 6;
  async function copy() {
    setNotice('');
    try {
      await navigator.clipboard.writeText(source);
      setNotice('Source copied.');
    } catch {
      setNotice(
        'Could not copy. Expand the source, then select and copy it manually.',
      );
    }
  }
  return (
    <div className={styles.frame}>
      <div className={styles.preview} role="region" aria-label="Live preview">
        {preview}
      </div>
      {controls && <div className={styles.controls}>{controls}</div>}
      <div className={styles.toolbar}>
        <span className="text-sm">React / TSX</span>
        <div className="flex flex-wrap items-center gap-4">
          {lines > excerptLines && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={sourceId}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Collapse source' : 'Expand source'}
            </button>
          )}
          <button type="button" onClick={copy}>
            Copy source
          </button>
        </div>
      </div>
      <div
        id={sourceId}
        role="region"
        aria-label="React source"
        tabIndex={0}
        className={styles.source}
      >
        <Highlight
          code={source.trimEnd()}
          language="tsx"
          theme={{ plain: {}, styles: [] }}
        >
          {({ tokens, getLineProps, getTokenProps }) => (
            <pre>
              <code>
                {(expanded ? tokens : tokens.slice(0, excerptLines)).map(
                  (line, i) => (
                    <span {...getLineProps({ line })} key={i}>
                      {line.map((token, key) =>
                        token.empty ? null : (
                          <span {...getTokenProps({ token })} key={key} />
                        ),
                      )}
                      {'\n'}
                    </span>
                  ),
                )}
              </code>
            </pre>
          )}
        </Highlight>
      </div>
      {!expanded && lines > excerptLines && (
        <p className={styles.excerpt}>
          Showing {excerptLines} of {lines} lines. Copy includes the full
          source.
        </p>
      )}
      <p role="status" className={styles.feedback}>
        {notice}
      </p>
    </div>
  );
}
