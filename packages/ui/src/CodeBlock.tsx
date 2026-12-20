import { copyBrandText } from '@codepawlhq/theme/brand.js';
import { Icon } from './Icon.js';

export interface CodeLineState {
  line: number;
  kind: 'active' | 'warn' | 'bad';
}

export interface CodeBlockProps {
  code: string;
  language?: string;
  lineStates?: CodeLineState[];
  showCopy?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language,
  lineStates = [],
  showCopy = true,
  className,
}: CodeBlockProps) {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const stateMap = new Map(lineStates.map((entry) => [entry.line, entry.kind]));

  return (
    <div className={['brand-editor', className].filter(Boolean).join(' ')} data-language={language}>
      {showCopy ? (
        <button
          type="button"
          className="brand-button secondary icon-only sm"
          aria-label="Copy code"
          onClick={() => copyBrandText(code)}
        >
          <Icon name="i-copy" size={16} />
        </button>
      ) : null}
      <pre className="brand-code">
        <code>
          {lines.map((lineText, index) => {
            const lineNumber = index + 1;
            const kind = stateMap.get(lineNumber);
            const lineClass = kind ? `is-${kind}` : undefined;
            return (
              <span key={lineNumber} className={lineClass}>
                {lineText}
                {index < lines.length - 1 ? '\n' : ''}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
