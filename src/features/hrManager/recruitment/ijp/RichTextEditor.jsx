import { useEffect, useRef } from 'react';
import { sanitizeHtml, htmlToText } from '@/features/hrManager/recruitment/ijp/richText';

const TOOLS = [
  { key: 'bold', label: 'B', title: 'Bold', command: 'bold' },
  { key: 'italic', label: 'I', title: 'Italic', command: 'italic' },
  { key: 'underline', label: 'U', title: 'Underline', command: 'underline' },
  { key: 'heading', label: 'H', title: 'Heading', command: 'formatBlock', value: 'h3' },
  { key: 'bullets', label: '•', title: 'Bulleted list', command: 'insertUnorderedList' },
  { key: 'numbers', label: '1.', title: 'Numbered list', command: 'insertOrderedList' },
  { key: 'link', label: '↗', title: 'Insert link', command: 'createLink' },
  { key: 'align', label: '≡', title: 'Align', command: 'justifyCenter' },
];

/**
 * Small rich-text editor (bold / italic / underline / heading / lists / link / alignment).
 * Emits { html, text } on every change; html is sanitised to an allow-list of tags.
 * Uncontrolled after mount: `initialHtml` is only read once.
 */
export default function RichTextEditor({ id, initialHtml = '', placeholder, invalid, describedBy, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = sanitizeHtml(initialHtml);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = () => {
    const html = sanitizeHtml(ref.current?.innerHTML || '');
    onChange({ html, text: htmlToText(html) });
  };

  const run = (tool) => {
    ref.current?.focus();
    let value = tool.value;
    if (tool.command === 'createLink') {
      const url = window.prompt('Link address (https://…)');
      if (!url) return;
      value = url.trim();
    }
    document.execCommand(tool.command, false, value);
    emit();
  };

  return (
    <div className={`ijpm-editor${invalid ? ' has-error' : ''}`}>
      <div className="ijpm-editor__toolbar" role="toolbar" aria-label="Text formatting">
        {TOOLS.map((tool) => (
          <button
            key={tool.key}
            type="button"
            className={`ijpm-editor__tool ijpm-editor__tool--${tool.key}`}
            title={tool.title}
            aria-label={tool.title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(tool)}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        className="ijpm-editor__area"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        onPaste={(e) => {
          // paste as plain text so foreign styling never lands in the posting
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
      />
    </div>
  );
}
