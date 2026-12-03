'use client';

import { useId, useState, type ReactNode } from 'react';
import { Highlight } from 'prism-react-renderer';
import { Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
      setNotice('Sample copied.');
    } catch {
      setNotice(
        'Could not copy. Expand the sample, then select and copy it manually.',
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
        <Button type="button" variant="ghost" size="icon" onClick={copy}
          aria-label="Copy sample" title="Copy sample">
          <Copy size={16} aria-hidden="true" />
        </Button>
      </div>
      <div
        id={sourceId}
        role="region"
        aria-label="React sample"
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
      {lines > excerptLines && (
        <div className={styles.expand}>
          <Button type="button" variant="ghost" size="icon"
            aria-label={expanded ? 'Collapse sample' : 'Expand sample'}
            title={expanded ? 'Collapse sample' : 'Expand sample'}
            aria-expanded={expanded} aria-controls={sourceId}
            onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </Button>
        </div>
      )}
      <p role="status" className={styles.feedback}>
        {notice}
      </p>
    </div>
  );
}
