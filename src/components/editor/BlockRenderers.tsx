import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  Copy,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Plus,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { Block, BookmarkMetadata } from '../../types';
import { api } from '../../lib/api';

interface BlockRendererProps {
  block: Block;
  index: number;
  isFocused?: boolean;
  onUpdate: (content: any) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  onTriggerSlash?: (query: string, rect: DOMRect) => void;
}

// 1. Paragraph Block
export const ParagraphRenderer: React.FC<BlockRendererProps> = ({
  block,
  onUpdate,
  onKeyDown,
  onTriggerSlash,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const handleInput = () => {
    if (!contentRef.current) return;
    const text = contentRef.current.innerText;
    onUpdate({ text });

    if (text.startsWith('/')) {
      const rect = contentRef.current.getBoundingClientRect();
      onTriggerSlash?.(text, rect);
    }
  };

  return (
    <div
      ref={contentRef}
      contentEditable
      suppressContentEditableWarning
      data-placeholder="Type '/' for commands..."
      onInput={handleInput}
      onKeyDown={onKeyDown}
      className="w-full min-h-[24px] text-sm leading-relaxed text-[#bfc7d6] focus:text-white transition-colors"
      dangerouslySetInnerHTML={{ __html: block.content?.text || '' }}
    />
  );
};

// 2. Heading Block
export const HeadingRenderer: React.FC<BlockRendererProps> = ({
  block,
  onUpdate,
  onKeyDown,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const headingClasses =
    block.type === 'heading_1'
      ? 'text-2xl font-bold text-white tracking-tight pt-2'
      : block.type === 'heading_2'
      ? 'text-xl font-semibold text-white tracking-tight pt-1.5'
      : 'text-base font-medium text-white tracking-tight pt-1';

  const placeholder =
    block.type === 'heading_1'
      ? 'Heading 1'
      : block.type === 'heading_2'
      ? 'Heading 2'
      : 'Heading 3';

  return (
    <div
      ref={contentRef}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={() => contentRef.current && onUpdate({ text: contentRef.current.innerText })}
      onKeyDown={onKeyDown}
      className={`w-full min-h-[28px] focus:outline-none ${headingClasses}`}
      dangerouslySetInnerHTML={{ __html: block.content?.text || '' }}
    />
  );
};

// 3. To-Do Checkbox Block
export const TodoRenderer: React.FC<BlockRendererProps> = ({
  block,
  onUpdate,
  onKeyDown,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const checked = !!block.content?.checked;

  const toggleCheck = () => {
    onUpdate({ checked: !checked });
  };

  return (
    <div className="flex items-start gap-2.5 w-full">
      <button
        onClick={toggleCheck}
        className={`w-4 h-4 mt-1 rounded flex items-center justify-center transition-all ${
          checked
            ? 'bg-[#a1ced6] text-[#0f141b]'
            : 'border border-[#475569] hover:border-[#a1ced6] bg-[#141b24]'
        }`}
      >
        {checked && <Check className="w-3 h-3 stroke-[3]" />}
      </button>
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="To-do item"
        onInput={() => contentRef.current && onUpdate({ text: contentRef.current.innerText })}
        onKeyDown={onKeyDown}
        className={`w-full min-h-[24px] text-sm leading-relaxed ${
          checked ? 'line-through text-[#5d6778]' : 'text-[#bfc7d6] focus:text-white'
        }`}
        dangerouslySetInnerHTML={{ __html: block.content?.text || '' }}
      />
    </div>
  );
};

// 4. List Items Block (Bulleted & Numbered)
export const ListRenderer: React.FC<BlockRendererProps> = ({
  block,
  index,
  onUpdate,
  onKeyDown,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const isNumbered = block.type === 'numbered_list_item';

  return (
    <div className="flex items-start gap-3 w-full">
      <div className="w-4 text-xs font-mono text-[#8b98a5] mt-1 select-none flex-shrink-0 text-right">
        {isNumbered ? `${index + 1}.` : '•'}
      </div>
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="List item"
        onInput={() => contentRef.current && onUpdate({ text: contentRef.current.innerText })}
        onKeyDown={onKeyDown}
        className="w-full min-h-[24px] text-sm leading-relaxed text-[#bfc7d6] focus:text-white"
        dangerouslySetInnerHTML={{ __html: block.content?.text || '' }}
      />
    </div>
  );
};

// 5. Quote Block
export const QuoteRenderer: React.FC<BlockRendererProps> = ({
  block,
  onUpdate,
  onKeyDown,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="border-l-2 border-[#a1ced6] pl-4 py-1 italic text-sm text-[#e2e8f0]">
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Empty quote"
        onInput={() => contentRef.current && onUpdate({ text: contentRef.current.innerText })}
        onKeyDown={onKeyDown}
        className="w-full min-h-[24px] focus:outline-none"
        dangerouslySetInnerHTML={{ __html: block.content?.text || '' }}
      />
    </div>
  );
};

// 6. Code Block
const CODE_LANGUAGES = ['typescript', 'javascript', 'python', 'sql', 'html', 'css', 'json', 'rust', 'go', 'bash'];

export const CodeRenderer: React.FC<BlockRendererProps> = ({ block, onUpdate }) => {
  const [copied, setCopied] = useState(false);
  const language = block.content?.language || 'typescript';
  const code = block.content?.code || '';

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-[#0a0e14] border border-[#1e2736] rounded-xl overflow-hidden font-mono text-xs my-1 shadow-inner">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0f141b] border-b border-[#1e2736]">
        <select
          value={language}
          onChange={(e) => onUpdate({ language: e.target.value })}
          className="bg-transparent text-[11px] text-[#a1ced6] uppercase tracking-wider font-semibold focus:outline-none cursor-pointer"
        >
          {CODE_LANGUAGES.map((l) => (
            <option key={l} value={l} className="bg-[#141b24] text-white">
              {l}
            </option>
          ))}
        </select>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[11px] text-[#8b98a5] hover:text-white px-2 py-0.5 rounded transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-[#a1ced6]" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Code Text Area */}
      <div className="p-4">
        <textarea
          value={code}
          onChange={(e) => onUpdate({ code: e.target.value })}
          placeholder="// Write code here..."
          rows={Math.max(3, code.split('\n').length)}
          className="w-full bg-transparent text-[#e2e8f0] font-mono text-xs leading-relaxed focus:outline-none resize-none"
          spellCheck={false}
        />
      </div>
    </div>
  );
};

// 7. Divider Block
export const DividerRenderer: React.FC = () => {
  return (
    <div className="py-2.5 w-full flex items-center">
      <div className="w-full h-[1px] bg-[#232e3d]" />
    </div>
  );
};

// 8. Image Block
export const ImageRenderer: React.FC<BlockRendererProps> = ({ block, onUpdate }) => {
  const [isEditingUrl, setIsEditingUrl] = useState(!block.content?.url);
  const [urlInput, setUrlInput] = useState(block.content?.url || '');
  const [captionInput, setCaptionInput] = useState(block.content?.caption || '');

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onUpdate({ url: urlInput.trim(), caption: captionInput });
      setIsEditingUrl(false);
    }
  };

  if (isEditingUrl || !block.content?.url) {
    return (
      <form
        onSubmit={handleSaveUrl}
        className="p-4 bg-[#141b24] border border-[#232e3d] rounded-xl space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#8b98a5] uppercase">
          <ImageIcon className="w-4 h-4 text-[#a1ced6]" />
          <span>Embed Image</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="url"
            placeholder="Paste image link (e.g., Unsplash URL)..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-[#0f141b] border border-[#2d3848] rounded-lg text-xs text-white placeholder-[#5d6778] focus:outline-none focus:border-[#a1ced6]"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-[#a1ced6] text-[#0f141b] text-xs font-semibold rounded-lg hover:bg-[#b8e1e8]"
          >
            Embed
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="w-full space-y-1.5 my-2">
      <div className="group relative rounded-xl overflow-hidden border border-[#232e3d] bg-[#0a0e14]">
        <img
          src={block.content.url}
          alt={block.content.caption || 'Embedded block visual'}
          className="w-full max-h-96 object-cover rounded-xl"
        />
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 bg-black/60 backdrop-blur-sm p-1 rounded-lg">
          <button
            onClick={() => setIsEditingUrl(true)}
            className="px-2 py-0.5 text-[10px] text-white hover:bg-white/20 rounded"
          >
            Change URL
          </button>
        </div>
      </div>
      <input
        type="text"
        placeholder="Add a caption..."
        value={block.content?.caption || ''}
        onChange={(e) => onUpdate({ caption: e.target.value })}
        className="w-full text-center text-xs text-[#5d6778] bg-transparent focus:text-[#bfc7d6] focus:outline-none"
      />
    </div>
  );
};

// 9. Table Block
export const TableRenderer: React.FC<BlockRendererProps> = ({ block, onUpdate }) => {
  const headers = block.content?.headers || ['Column 1', 'Column 2', 'Column 3'];
  const rows = block.content?.rows || [
    ['Data 1A', 'Data 1B', 'Data 1C'],
    ['Data 2A', 'Data 2B', 'Data 2C'],
  ];

  const updateHeader = (colIdx: number, val: string) => {
    const newHeaders = [...headers];
    newHeaders[colIdx] = val;
    onUpdate({ headers: newHeaders });
  };

  const updateCell = (rowIdx: number, colIdx: number, val: string) => {
    const newRows = rows.map((r: string[]) => [...r]);
    newRows[rowIdx][colIdx] = val;
    onUpdate({ rows: newRows });
  };

  const addRow = () => {
    const emptyRow = new Array(headers.length).fill('');
    onUpdate({ rows: [...rows, emptyRow] });
  };

  const addColumn = () => {
    const newHeaders = [...headers, `Column ${headers.length + 1}`];
    const newRows = rows.map((r: string[]) => [...r, '']);
    onUpdate({ headers: newHeaders, rows: newRows });
  };

  return (
    <div className="w-full my-2 overflow-x-auto">
      <table className="w-full border-collapse border border-[#232e3d] text-xs">
        <thead>
          <tr className="bg-[#141b24]">
            {headers.map((h: string, idx: number) => (
              <th key={idx} className="border border-[#232e3d] p-2 text-left font-semibold text-white">
                <input
                  type="text"
                  value={h}
                  onChange={(e) => updateHeader(idx, e.target.value)}
                  className="w-full bg-transparent focus:outline-none"
                />
              </th>
            ))}
            <th className="border border-[#232e3d] p-1 w-8 text-center">
              <button
                onClick={addColumn}
                className="p-1 text-[#8b98a5] hover:text-white hover:bg-[#1e2736] rounded"
                title="Add Column"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row: string[], rowIdx: number) => (
            <tr key={rowIdx} className="hover:bg-[#141b24]/40">
              {row.map((cell: string, colIdx: number) => (
                <td key={colIdx} className="border border-[#232e3d] p-2 text-[#bfc7d6]">
                  <input
                    type="text"
                    value={cell}
                    onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                    className="w-full bg-transparent focus:outline-none focus:text-white"
                  />
                </td>
              ))}
              <td className="border border-[#232e3d]" />
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={addRow}
        className="mt-2 flex items-center gap-1 text-[11px] text-[#8b98a5] hover:text-white px-2 py-1 bg-[#141b24] hover:bg-[#1a2332] rounded-lg border border-[#232e3d] transition-colors"
      >
        <Plus className="w-3 h-3" />
        <span>Add row</span>
      </button>
    </div>
  );
};

// 10. Toggle Block
export const ToggleRenderer: React.FC<BlockRendererProps> = ({ block, onUpdate, onKeyDown }) => {
  const isOpen = !!block.content?.isOpen;
  const title = block.content?.title || 'Toggle heading';
  const childrenText = block.content?.childrenText || '';

  return (
    <div className="w-full my-1 space-y-1">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onUpdate({ isOpen: !isOpen })}
          className="p-0.5 text-[#8b98a5] hover:text-white hover:bg-[#1a2332] rounded transition-transform"
        >
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <input
          type="text"
          value={title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          onKeyDown={onKeyDown}
          placeholder="Toggle item..."
          className="w-full bg-transparent text-sm font-medium text-white focus:outline-none"
        />
      </div>

      {isOpen && (
        <div className="pl-6 border-l border-[#232e3d] ml-2">
          <textarea
            value={childrenText}
            onChange={(e) => onUpdate({ childrenText: e.target.value })}
            placeholder="Hidden text inside toggle..."
            rows={2}
            className="w-full bg-transparent text-xs text-[#bfc7d6] focus:text-white focus:outline-none resize-none leading-relaxed"
          />
        </div>
      )}
    </div>
  );
};

// 11. Bookmark Block
export const BookmarkRenderer: React.FC<BlockRendererProps> = ({ block, onUpdate }) => {
  const [urlInput, setUrlInput] = useState(block.content?.url || '');
  const [isLoading, setIsLoading] = useState(false);

  const fetchMeta = async (urlToFetch: string) => {
    setIsLoading(true);
    try {
      const res = await api.meta.fetchBookmark(urlToFetch);
      if (res.success && res.data) {
        onUpdate({
          url: urlToFetch,
          title: res.data.title,
          description: res.data.description,
          favicon: res.data.favicon,
          previewImage: res.data.image,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!block.content?.url) {
    return (
      <div className="p-4 bg-[#141b24] border border-[#232e3d] rounded-xl space-y-2">
        <div className="text-xs font-semibold text-[#8b98a5] uppercase">Create Web Bookmark</div>
        <div className="flex items-center gap-2">
          <input
            type="url"
            placeholder="Paste URL (e.g., https://github.com)..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-[#0f141b] border border-[#2d3848] rounded-lg text-xs text-white placeholder-[#5d6778] focus:outline-none focus:border-[#a1ced6]"
          />
          <button
            onClick={() => urlInput && fetchMeta(urlInput)}
            disabled={isLoading}
            className="px-3 py-1.5 bg-[#a1ced6] text-[#0f141b] text-xs font-semibold rounded-lg hover:bg-[#b8e1e8] disabled:opacity-50"
          >
            {isLoading ? 'Fetching...' : 'Create Bookmark'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <a
      href={block.content.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col sm:flex-row items-stretch justify-between w-full border border-[#232e3d] hover:border-[#a1ced6]/40 bg-[#141b24]/80 hover:bg-[#141b24] rounded-xl overflow-hidden transition-all my-2 text-left"
    >
      <div className="p-4 flex flex-col justify-between flex-1 min-w-0 space-y-2">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-white group-hover:text-[#a1ced6] truncate transition-colors">
            {block.content.title || block.content.url}
          </div>
          <div className="text-xs text-[#8b98a5] line-clamp-2 leading-relaxed">
            {block.content.description || 'Web resource preview and reference'}
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#5d6778]">
          {block.content.favicon && (
            <img src={block.content.favicon} alt="" className="w-3.5 h-3.5 rounded-sm" />
          )}
          <span className="truncate">{block.content.url}</span>
          <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      {block.content.previewImage && (
        <div className="w-full sm:w-48 h-28 bg-[#0f141b] overflow-hidden flex-shrink-0">
          <img
            src={block.content.previewImage}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
    </a>
  );
};

// 12. Callout Block
export const CalloutRenderer: React.FC<BlockRendererProps> = ({ block, onUpdate, onKeyDown }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const icon = block.content?.icon || '💡';

  return (
    <div className="flex items-start gap-3 p-3.5 bg-[#141b24] border border-[#232e3d] rounded-xl my-2">
      <span className="text-lg select-none">{icon}</span>
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Callout text..."
        onInput={() => contentRef.current && onUpdate({ text: contentRef.current.innerText })}
        onKeyDown={onKeyDown}
        className="w-full min-h-[24px] text-sm text-[#bfc7d6] focus:text-white focus:outline-none leading-relaxed"
        dangerouslySetInnerHTML={{ __html: block.content?.text || '' }}
      />
    </div>
  );
};
