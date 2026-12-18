import { useEffect, useRef } from "react";
import { hasContent, sanitizeHtml } from "../utils/richText";
import {
  AlignCenterIcon, AlignJustifyIcon, AlignLeftIcon, AlignRightIcon, BulletsIcon, CodeIcon,
  ImageIcon, IndentIcon, LinkIcon, NumbersIcon, OutdentIcon, QuoteIcon, RedoIcon, UndoIcon,
} from "./announcementIcons";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const GROUPS = [
  [
    { key: "bold", title: "Bold", command: "bold", label: <b>B</b> },
    { key: "italic", title: "Italic", command: "italic", label: <i>I</i> },
    { key: "underline", title: "Underline", command: "underline", label: <u>U</u> },
  ],
  [
    { key: "link", title: "Insert link", command: "createLink", icon: LinkIcon },
    { key: "quote", title: "Quote", command: "formatBlock", value: "blockquote", icon: QuoteIcon },
    { key: "code", title: "Code block", command: "formatBlock", value: "pre", icon: CodeIcon },
    { key: "image", title: "Insert image", command: "insertImage", icon: ImageIcon },
  ],
  [
    { key: "outdent", title: "Decrease indent", command: "outdent", icon: OutdentIcon },
    { key: "indent", title: "Increase indent", command: "indent", icon: IndentIcon },
    { key: "bullets", title: "Bulleted list", command: "insertUnorderedList", icon: BulletsIcon },
    { key: "numbers", title: "Numbered list", command: "insertOrderedList", icon: NumbersIcon },
  ],
  [
    { key: "left", title: "Align left", command: "justifyLeft", icon: AlignLeftIcon },
    { key: "center", title: "Align center", command: "justifyCenter", icon: AlignCenterIcon },
    { key: "right", title: "Align right", command: "justifyRight", icon: AlignRightIcon },
    { key: "justify", title: "Justify", command: "justifyFull", icon: AlignJustifyIcon },
  ],
  [
    { key: "undo", title: "Undo", command: "undo", icon: UndoIcon },
    { key: "redo", title: "Redo", command: "redo", icon: RedoIcon },
  ],
];

/**
 * Rich-text editor for the announcement body (toolbar from the Create Announcement design).
 * Uncontrolled after mount: `initialHtml` is read once. Emits sanitised html on every change.
 */
export default function AnnouncementRichTextEditor({ id, initialHtml = "", placeholder, invalid, describedBy, onChange }) {
  const areaRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    if (areaRef.current) areaRef.current.innerHTML = sanitizeHtml(initialHtml);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function emit() {
    const html = sanitizeHtml(areaRef.current?.innerHTML || "");
    onChange(hasContent(html) ? html : "");
  }

  function run(tool) {
    areaRef.current?.focus();
    if (tool.command === "insertImage") {
      fileRef.current?.click();
      return;
    }
    let value = tool.value;
    if (tool.command === "createLink") {
      const url = window.prompt("Link address (https://…)");
      if (!url) return;
      value = url.trim();
    }
    document.execCommand(tool.command, false, value);
    emit();
  }

  function onImagePicked(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !/^image\/(png|jpe?g|gif|webp)$/.test(file.type) || file.size > MAX_IMAGE_BYTES) return;
    const reader = new FileReader();
    reader.onload = () => {
      areaRef.current?.focus();
      document.execCommand("insertImage", false, reader.result);
      emit();
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className={`ann-editor${invalid ? " has-error" : ""}`}>
      <div className="ann-editor__toolbar" role="toolbar" aria-label="Text formatting">
        {GROUPS.map((group, index) => (
          <div className="ann-editor__group" key={index}>
            {group.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.key}
                  type="button"
                  className="ann-editor__tool"
                  title={tool.title}
                  aria-label={tool.title}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => run(tool)}
                >
                  {Icon ? <Icon width={16} height={16} /> : tool.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div
        id={id}
        ref={areaRef}
        className="ann-editor__area ann-richtext"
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
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
      />
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={onImagePicked} />
    </div>
  );
}
