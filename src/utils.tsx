import React from 'react';

export interface ParsedTable {
  headers: string[];
  rows: string[][];
}

export interface ParsedBlock {
  type: 'h3' | 'h4' | 'h5' | 'list' | 'table' | 'p' | 'spacer';
  text?: string;
  items?: string[];
  table?: ParsedTable;
}

// 1. Core state-based markdown parser
export function parseMarkdownToBlocks(text: string): ParsedBlock[] {
  if (!text) return [];
  const lines = text.split('\n');
  const blocks: ParsedBlock[] = [];
  let currentTable: ParsedTable | null = null;
  let currentList: string[] = [];

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ type: 'list', items: currentList });
      currentList = [];
    }
  };

  const flushTable = () => {
    if (currentTable) {
      blocks.push({ type: 'table', table: currentTable });
      currentTable = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check for table pipe line
    if (line.includes('|')) {
      flushList();
      const rawCells = line.split('|').map(c => c.trim());
      
      // Calculate clean cells ignoring start/end pipes
      let cells = rawCells;
      if (line.startsWith('|')) cells = cells.slice(1);
      if (line.endsWith('|') && cells.length > 0) cells = cells.slice(0, cells.length - 1);
      
      // Check if it is a separator line like |---|---|
      const isSeparator = cells.length > 0 && cells.every(c => c === '' || /^:?-+:?$/.test(c));
      
      if (isSeparator) {
        continue; // skip the syntax marker
      }

      if (cells.length > 0) {
        if (!currentTable) {
          currentTable = { headers: cells, rows: [] };
        } else {
          currentTable.rows.push(cells);
        }
      }
      continue;
    }

    // Not in table line, flush active table
    flushTable();

    // Check for list item symbols
    if (line.startsWith('* ') || line.startsWith('- ')) {
      const itemText = line.substring(2).trim();
      currentList.push(itemText);
      continue;
    }

    // Not in list line, flush active list
    flushList();

    if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.replace('###', '').trim() });
    } else if (line.startsWith('#### ')) {
      blocks.push({ type: 'h4', text: line.replace('####', '').trim() });
    } else if (line.startsWith('##### ')) {
      blocks.push({ type: 'h5', text: line.replace('#####', '').trim() });
    } else if (line === '') {
      blocks.push({ type: 'spacer' });
    } else {
      blocks.push({ type: 'p', text: line });
    }
  }

  // Flush remaining blocks
  flushList();
  flushTable();

  return blocks;
}

// 2. Format inline bolding and wrap in react elements
export function renderFormattedText(text: string): React.ReactNode {
  if (!text) return '';
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return (
        <strong key={i} className="font-extrabold text-[#111827]">
          {part}
        </strong>
      );
    }
    return part;
  });
}

// 3. Convert markdown to highly styled, beautiful XHTML elements for PDF and Word printing match
export function convertMarkdownToHtml(text: string): string {
  const blocks = parseMarkdownToBlocks(text);
  let html = '';

  for (const block of blocks) {
    if (block.type === 'h3') {
      html += `<h2 style="color: #ab7310; border-right: 4px solid #c99318; padding-right: 12px; margin-top: 30px; margin-bottom: 12px; font-size: 19px; font-weight: 700; direction: rtl; text-align: right; font-family: 'Cairo', Arial, sans-serif;">${block.text}</h2>`;
    } else if (block.type === 'h4') {
      html += `<h3 style="color: #88530e; margin-top: 24px; margin-bottom: 10px; font-size: 16px; font-weight: 600; direction: rtl; text-align: right; font-family: 'Cairo', Arial, sans-serif;">${block.text}</h3>`;
    } else if (block.type === 'h5') {
      html += `<h4 style="color: #334155; margin-top: 18px; margin-bottom: 8px; font-size: 14px; font-weight: bold; direction: rtl; text-align: right; font-family: 'Cairo', Arial, sans-serif;">${block.text}</h4>`;
    } else if (block.type === 'list') {
      html += `<ul style="padding-right: 25px; margin-bottom: 16px; list-style-type: square; direction: rtl; text-align: right;">`;
      if (block.items) {
        for (const item of block.items) {
          const formatted = item.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
          html += `<li style="font-size: 13px; margin-bottom: 6px; color: #334155; line-height: 1.8; font-family: 'Cairo', Arial, sans-serif;">${formatted}</li>`;
        }
      }
      html += `</ul>`;
    } else if (block.type === 'table' && block.table) {
      const { headers, rows } = block.table;
      
      html += `<div style="overflow-x: auto; margin-top: 18px; margin-bottom: 24px; border: 1px solid #cbd5e2; border-radius: 12px; background-color: #ffffff; direction: rtl;">`;
      html += `<table style="width: 100%; border-collapse: collapse; min-width: 650px; text-align: right; font-family: 'Cairo', Arial, sans-serif; direction: rtl;">`;
      
      // Header rows style
      html += `<thead style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;"><tr>`;
      for (const h of headers) {
        const formatted = h.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html += `<th style="padding: 12px 14px; font-size: 12.5px; color: #ab7310; font-weight: 700; text-align: right; white-space: nowrap; border-left: 1px solid #e2e8f0;">${formatted}</th>`;
      }
      html += `</tr></thead>`;
      
      // Body rows style with clear alternating vertical colors
      html += `<tbody>`;
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx];
        const rowBg = rIdx % 2 === 1 ? '#fdfbfc' : '#ffffff';
        html += `<tr style="background-color: ${rowBg}; border-bottom: 1px solid #f1f5f9;">`;
        for (const cell of row) {
          const formatted = cell.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
          html += `<td style="padding: 12px 14px; font-size: 12px; color: #334155; line-height: 1.8; vertical-align: top; text-align: right; border-left: 1px solid #e2e8f0; font-family: 'Cairo', Arial, sans-serif; word-wrap: break-word; overflow-wrap: break-word;">${formatted}</td>`;
        }
        html += `</tr>`;
      }
      html += `</tbody></table></div>`;
    } else if (block.type === 'spacer') {
      html += `<div style="height: 12px;"></div>`;
    } else if (block.type === 'p' && block.text) {
      const trimmed = block.text.trim();
      if (trimmed !== '') {
        const formatted = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html += `<p style="font-size: 13.5px; margin-bottom: 12px; color: #334155; line-height: 1.9; direction: rtl; text-align: right; font-family: 'Cairo', Arial, sans-serif;">${formatted}</p>`;
      }
    }
  }

  return html;
}

// 4. Shared High-Fidelity Responsive preview renderer for React layout
export function ResponsiveMarkdownRenderer({ content, borderClass = "border-2 border-gold-100 bg-gold-50/10" }: { content: string; borderClass?: string }) {
  const blocks = parseMarkdownToBlocks(content);

  return (
    <div 
      className={`text-right rounded-2xl p-4 sm:p-6 overflow-y-auto max-h-[640px] text-xs sm:text-sm font-sans text-[#1f2937] leading-relaxed space-y-4 shadow-inner ${borderClass}`} 
      dir="rtl"
    >
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'h3':
            return (
              <h3 
                key={idx} 
                className="text-base sm:text-lg font-extrabold text-[#111827] border-r-4 border-gold-400 pr-3 mt-5 mb-2.5 leading-snug break-normal"
              >
                {renderFormattedText(block.text || '')}
              </h3>
            );
          case 'h4':
            return (
              <h4 
                key={idx} 
                className="text-sm sm:text-base font-bold text-gold-700 pr-2.5 mt-4 mb-2 leading-snug break-normal"
              >
                {renderFormattedText(block.text || '')}
              </h4>
            );
          case 'h5':
            return (
              <h5 
                key={idx} 
                className="text-xs sm:text-sm font-bold text-slate-805 pr-2 mt-3 mb-1.5 leading-snug break-normal"
              >
                {renderFormattedText(block.text || '')}
              </h5>
            );
          case 'list':
            return (
              <ul key={idx} className="list-disc list-inside mr-2 sm:mr-4 mb-3 space-y-1.5 text-right">
                {block.items?.map((item, itemIdx) => (
                  <li 
                    key={itemIdx} 
                    className="text-xs sm:text-sm text-[#374151] leading-relaxed list-item break-normal"
                  >
                    {renderFormattedText(item)}
                  </li>
                ))}
              </ul>
            );
          case 'table':
            if (!block.table) return null;
            const { headers, rows } = block.table;
            return (
              <div 
                key={idx} 
                className="w-full overflow-x-auto border border-slate-200/90 rounded-2xl shadow-sm my-4 bg-white/95"
              >
                <div className="min-w-[650px] sm:min-w-0">
                  <table className="w-full text-right border-collapse table-auto">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-150">
                        {headers.map((h, hIdx) => (
                          <th 
                            key={hIdx} 
                            className="p-3 sm:p-4 text-[11px] sm:text-xs font-black text-gold-700 whitespace-nowrap border-l border-slate-100 last:border-l-0 text-right leading-none"
                          >
                            {renderFormattedText(h)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row, rIdx) => (
                        <tr 
                          key={rIdx} 
                          className="hover:bg-slate-50/30 transition-colors duration-150 even:bg-slate-50/15"
                        >
                          {row.map((cell, cIdx) => (
                            <td 
                              key={cIdx} 
                              className="p-3 sm:p-4 text-[11px] sm:text-xs text-gray-700 leading-relaxed align-top border-l border-slate-100 last:border-l-0 break-normal whitespace-normal font-medium"
                            >
                              {renderFormattedText(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          case 'spacer':
            return <div key={idx} className="h-2" />;
          case 'p':
          default:
            const trimmed = block.text?.trim() || '';
            if (trimmed === '') return null;
            return (
              <p 
                key={idx} 
                className="my-1.5 text-xs sm:text-sm text-[#374151] leading-relaxed break-normal font-normal"
              >
                {renderFormattedText(trimmed)}
              </p>
            );
        }
      })}
    </div>
  );
}
