import React, { useState, useRef, useEffect } from "react"; // eslint-disable-line @typescript-eslint/no-unused-vars
// import { useSettingsStore } from "@/stores/settingsStore";
// import { TbLink, TbUnlink } from "react-icons/tb";

const DebugView: React.FC = () => {
  // const { selectedVersion, settings, unalteredVersion } = useSettingsStore();
  const [showDebug, setShowDebug] = useState(false);
  // const [textareaHeight, setTextareaHeight] = useState("12rem");
  // const [scrollLocks, setScrollLocks] = useState([false, false, false]);
  // const [selections, setSelections] = useState([
  //   { text: "", start: 0, end: 0 },
  //   { text: "", start: 0, end: 0 },
  //   { text: "", start: 0, end: 0 },
  // ]);
  // const [visibleLines, setVisibleLines] = useState([
  //   { start: 1, end: 20 },
  //   { start: 1, end: 20 },
  //   { start: 1, end: 20 },
  // ]);
  // const [highlights, setHighlights] = useState([
  //   { start: -1, end: -1 },
  //   { start: -1, end: -1 },
  //   { start: -1, end: -1 },
  // ]);
  // const [currentSelection, setCurrentSelection] = useState("");
  // const [selectedLines, setSelectedLines] = useState<number[]>([0, 0, 0]);

  // const textareaRefs = [useRef<HTMLTextAreaElement>(null), useRef<HTMLTextAreaElement>(null), useRef<HTMLTextAreaElement>(null)];
  // const resizeObserverRef = useRef<ResizeObserver | null>(null);
  // const selectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // useEffect(() => {
  //   if (showDebug) {
  //     resizeObserverRef.current = new ResizeObserver((entries) => {
  //       // const height = entries[0].target.offsetHeight;
  //       const height = entries[0].target.clientHeight;
  //       setTextareaHeight(`${height}px`);
  //     });

  //     // Observe all textareas
  //     textareaRefs.forEach((ref) => {
  //       if (ref.current) {
  //         resizeObserverRef.current?.observe(ref.current);
  //       }
  //     });

  //     return () => {
  //       resizeObserverRef.current?.disconnect();
  //       if (selectionTimeoutRef.current) {
  //         clearTimeout(selectionTimeoutRef.current);
  //       }
  //     };
  //   }
  // }, [showDebug]);

  // useEffect(() => {
  //   if (!currentSelection) {
  //     setSelectedLines([0, 0, 0]);
  //     return;
  //   }

  //   const contents = [JSON.stringify(unalteredVersion, null, 2), JSON.stringify(selectedVersion, null, 2), JSON.stringify(settings, null, 2)];

  //   // Update line numbers
  //   const newLineNumbers = contents.map((content) => findLineNumber(content, currentSelection));
  //   setSelectedLines(newLineNumbers);

  //   textareaRefs.forEach((ref, index) => {
  //     if (ref.current) {
  //       const textarea = ref.current;
  //       const text = contents[index];
  //       const lines = text.split("\n");
  //       const maxLineWidth = String(lines.length).length;
  //       const prefixLength = maxLineWidth + 3;

  //       let currentPos = 0;
  //       let selectionStart = -1;
  //       let selectionEnd = -1;

  //       lines.forEach((line) => {
  //         const adjustedLine = line.substring(prefixLength);
  //         if (adjustedLine.includes(currentSelection)) {
  //           const matchIndex = line.indexOf(currentSelection);
  //           if (matchIndex !== -1 && selectionStart === -1) {
  //             selectionStart = currentPos + matchIndex;
  //             selectionEnd = selectionStart + currentSelection.length;
  //           }
  //         }
  //         currentPos += line.length + 1; // +1 for newline
  //       });

  //       if (selectionStart !== -1 && selectionEnd !== -1) {
  //         textarea.setSelectionRange(selectionStart, selectionEnd);
  //       }
  //     }
  //   });
  // }, [currentSelection, unalteredVersion, selectedVersion, settings]);

  // const handleScroll = (scrollingIndex: number) => (e: React.UIEvent<HTMLTextAreaElement>) => {
  //   const textarea = e.currentTarget;
  //   const lineHeight = 12; // Approximate line height in pixels
  //   const visibleStart = Math.floor(textarea.scrollTop / lineHeight) + 1;
  //   const visibleEnd = Math.ceil((textarea.scrollTop + textarea.clientHeight) / lineHeight);

  //   setVisibleLines((prev) => {
  //     const newLines = [...prev];
  //     newLines[scrollingIndex] = { start: visibleStart, end: visibleEnd };
  //     return newLines;
  //   });

  //   // Sync scroll with line numbers textarea
  //   const lineNumbersTextarea = textarea.previousSibling as HTMLTextAreaElement;
  //   if (lineNumbersTextarea) {
  //     lineNumbersTextarea.scrollTop = textarea.scrollTop;
  //   }

  //   if (scrollLocks[scrollingIndex]) return;

  //   textareaRefs.forEach((ref, index) => {
  //     if (index !== scrollingIndex && ref.current && !scrollLocks[index]) {
  //       ref.current.scrollTop = textarea.scrollTop;
  //       // Also sync the line numbers textarea
  //       const otherLineNumbersTextarea = ref.current.previousSibling as HTMLTextAreaElement;
  //       if (otherLineNumbersTextarea) {
  //         otherLineNumbersTextarea.scrollTop = textarea.scrollTop;
  //       }
  //     }
  //   });
  // };

  // const findAndSelectWord = (text: string, word: string, textarea: HTMLTextAreaElement) => {
  //   const lines = text.split("\n");
  //   const maxLineWidth = String(lines.length).length;
  //   const prefixLength = maxLineWidth + 3; // account for padding and " | "

  //   const index = textarea.value.indexOf(word);
  //   if (index !== -1) {
  //     // Adjust selection range to account for line number prefixes
  //     const beforeSelection = textarea.value.substring(0, index);
  //     const lineBreaks = beforeSelection.split("\n").length - 1;
  //     const adjustedStart = index + lineBreaks * prefixLength;
  //     const adjustedEnd = adjustedStart + word.length;
  //     textarea.setSelectionRange(adjustedStart, adjustedEnd);
  //     return true;
  //   }
  //   return false;
  // };

  // const handleDoubleClick = (selectingIndex: number) => () => {
  //   const textarea = textareaRefs[selectingIndex].current;
  //   if (!textarea) return;

  //   const start = textarea.selectionStart;
  //   const end = textarea.selectionEnd;
  //   const selectedText = textarea.value.substring(start, end);

  //   if (selectedText) {
  //     const contents = [JSON.stringify(unalteredVersion, null, 2), JSON.stringify(selectedVersion, null, 2), JSON.stringify(settings, null, 2)];

  //     textareaRefs.forEach((ref, index) => {
  //       if (index !== selectingIndex && ref.current) {
  //         findAndSelectWord(contents[index], selectedText, ref.current);
  //       }
  //     });
  //   }
  // };

  // const findLineNumber = (content: string, searchText: string): number[] => {
  //   if (!searchText) return [];

  //   const lines = content.split("\n");
  //   const maxLineWidth = String(lines.length).length;
  //   const prefixLength = maxLineWidth + 3;
  //   const matches: number[] = [];

  //   for (let i = 0; i < lines.length; i++) {
  //     // Remove line number prefix if it exists
  //     const line = lines[i].startsWith(" ".repeat(prefixLength - 2)) ? lines[i].substring(prefixLength) : lines[i];

  //     if (line.includes(searchText)) {
  //       matches.push(i + 1); // Add 1-based line number
  //     }
  //   }
  //   return matches;
  // };

  // const formatLineNumbers = (lines: number[]): string => {
  //   if (lines.length === 0) return "";
  //   if (lines.length > 10) {
  //     return `Lines ${lines.slice(0, 10).join(", ")}...`;
  //   }
  //   return `Lines ${lines.join(", ")}`;
  // };

  // const handleSelect = (selectingIndex: number) => () => {
  //   const textarea = textareaRefs[selectingIndex].current;
  //   if (!textarea) return;

  //   const start = textarea.selectionStart;
  //   const end = textarea.selectionEnd;

  //   // Clear everything if no selection
  //   if (start === end) {
  //     setCurrentSelection("");
  //     setSelectedLines([0, 0, 0]);
  //     return;
  //   }

  //   const value = textarea.value;
  //   const lines = value.split("\n");
  //   const maxLineWidth = String(lines.length).length;
  //   const prefixLength = maxLineWidth + 3;

  //   // Get selected text without line numbers
  //   const selectedLines = value.substring(start, end).split("\n");
  //   const selectedText = selectedLines
  //     .map((line) => (line.startsWith(" ".repeat(prefixLength - 2)) ? line.substring(prefixLength) : line))
  //     .join("\n")
  //     .trim();

  //   if (!selectedText) {
  //     setCurrentSelection("");
  //     setSelectedLines([0, 0, 0]);
  //     return;
  //   }

  //   setCurrentSelection(selectedText);

  //   // Search in all textareas
  //   const contents = [JSON.stringify(unalteredVersion, null, 2), JSON.stringify(selectedVersion, null, 2), JSON.stringify(settings, null, 2)];

  //   const newLineNumbers = contents.map((content) => findLineNumber(content, selectedText));
  //   setSelectedLines(newLineNumbers);

  //   setSelections((prev) => {
  //     const newSelections = [...prev];
  //     newSelections[selectingIndex] = { text: selectedText, start, end };
  //     return newSelections;
  //   });

  //   // Update highlights
  //   if (selectedText) {
  //     const newHighlights = contents.map((content) => {
  //       const lines = content.split("\n");
  //       const maxLineWidth = String(lines.length).length;
  //       const prefixLength = maxLineWidth + 3;

  //       let currentPos = 0;
  //       let highlightStart = -1;
  //       let highlightEnd = -1;

  //       lines.forEach((line, i) => {
  //         const lineStart = currentPos;
  //         const adjustedLine = line.substring(prefixLength);

  //         if (adjustedLine.includes(selectedText)) {
  //           const matchIndex = line.indexOf(selectedText);
  //           if (matchIndex !== -1) {
  //             highlightStart = lineStart + matchIndex;
  //             highlightEnd = highlightStart + selectedText.length;
  //           }
  //         }
  //         currentPos += line.length + 1; // +1 for newline
  //       });

  //       return { start: highlightStart, end: highlightEnd };
  //     });

  //     setHighlights(newHighlights);
  //   } else {
  //     // Clear highlights when no text is selected
  //     setHighlights([
  //       { start: -1, end: -1 },
  //       { start: -1, end: -1 },
  //       { start: -1, end: -1 },
  //     ]);
  //   }
  // };

  // const toggleLock = (index: number) => {
  //   setScrollLocks((prev) => {
  //     const newLocks = [...prev];
  //     newLocks[index] = !newLocks[index];
  //     return newLocks;
  //   });
  // };

  // const renderLineNumbers = (text: string) => {
  //   const lines = text.split("\n");
  //   return lines.map((_, i) => String(i + 1)).join("\n");
  // };

  // // Add CSS class for highlighted text
  // const getTextareaClassName = (index: number) => {
  //   const baseClasses = "w-full text-xs font-mono whitespace-pre";
  //   if (highlights[index].start !== -1) {
  //     return `${baseClasses} highlight-text`;
  //   }
  //   return baseClasses;
  // };

  return (
    <div>
      <button className="btn btn-xs btn-ghost mb-2" onClick={() => setShowDebug(!showDebug)}>
        {showDebug ? "Hide Debug" : "Show Debug"}
      </button>

      {showDebug && (
        <>
          Code Cleanup required
          {/* <div className="mb-2">
            <input type="text" value={currentSelection} onChange={(e) => setCurrentSelection(e.target.value)} placeholder="Search text..." className="input input-bordered input-sm w-full" />
          </div>
          <div className="grid grid-cols-3 gap-2 mb-4" style={{ minHeight: "8rem" }}>
            <div className="p-2 bg-base-300 rounded">
              <div className="font-bold mb-1 flex justify-between items-center">
                <span>Original Record:</span>
                <button className="btn btn-xs btn-ghost" onClick={() => toggleLock(0)}>
                  {scrollLocks[0] ? <TbUnlink size={16} /> : <TbLink size={16} />}
                </button>
              </div>
              {selectedLines[0].length > 0 && <div className="text-xs mb-1 opacity-50">{formatLineNumbers(selectedLines[0])}</div>}
              <div className="flex">
                <textarea
                  className="w-[3rem] text-xs font-mono resize-y bg-base-200 text-right pr-2 select-none"
                  style={{ height: textareaHeight }}
                  readOnly
                  value={renderLineNumbers(JSON.stringify(unalteredVersion, null, 2))}
                  onScroll={(e) => {
                    if (textareaRefs[0].current) {
                      textareaRefs[0].current.scrollTop = e.currentTarget.scrollTop;
                    }
                  }}
                />
                <textarea
                  ref={textareaRefs[0]}
                  aria-label="Original Record"
                  className={getTextareaClassName(0)}
                  style={{ height: textareaHeight }}
                  readOnly
                  value={JSON.stringify(unalteredVersion, null, 2)}
                  onScroll={handleScroll(0)}
                  onSelect={handleSelect(0)}
                  onMouseUp={handleSelect(0)}
                  onDoubleClick={handleDoubleClick(0)}
                />
              </div>
            </div>
            <div className="p-2 bg-base-300 rounded">
              <div className="font-bold mb-1 flex justify-between items-center">
                <span>Current Record:</span>
                <button className="btn btn-xs btn-ghost" onClick={() => toggleLock(1)}>
                  {scrollLocks[1] ? <TbUnlink size={16} /> : <TbLink size={16} />}
                </button>
              </div>
              {selectedLines[1].length > 0 && <div className="text-xs mb-1 opacity-50">{formatLineNumbers(selectedLines[1])}</div>}
              <div className="flex">
                <textarea
                  className="w-[3rem] text-xs font-mono resize-y bg-base-200 text-right pr-2 select-none"
                  style={{ height: textareaHeight }}
                  readOnly
                  value={renderLineNumbers(JSON.stringify(selectedVersion, null, 2))}
                  onScroll={(e) => {
                    if (textareaRefs[1].current) {
                      textareaRefs[1].current.scrollTop = e.currentTarget.scrollTop;
                    }
                  }}
                />
                <textarea
                  ref={textareaRefs[1]}
                  aria-label="Current Record"
                  className={getTextareaClassName(1)}
                  style={{ height: textareaHeight }}
                  readOnly
                  value={JSON.stringify(selectedVersion, null, 2)}
                  onScroll={handleScroll(1)}
                  onSelect={handleSelect(1)}
                  onMouseUp={handleSelect(1)}
                  onDoubleClick={handleDoubleClick(1)}
                />
              </div>
            </div>
            <div className="p-2 bg-base-300 rounded">
              <div className="font-bold mb-1 flex justify-between items-center">
                <span>Settings Object:</span>
                <button className="btn btn-xs btn-ghost" onClick={() => toggleLock(2)}>
                  {scrollLocks[2] ? <TbUnlink size={16} /> : <TbLink size={16} />}
                </button>
              </div>
              {selectedLines[2].length > 0 && <div className="text-xs mb-1 opacity-50">{formatLineNumbers(selectedLines[2])}</div>}
              <div className="flex">
                <textarea
                  className="w-[3rem] text-xs font-mono resize-y bg-base-200 text-right pr-2 select-none"
                  style={{ height: textareaHeight }}
                  readOnly
                  value={renderLineNumbers(JSON.stringify(settings, null, 2))}
                  onScroll={(e) => {
                    if (textareaRefs[2].current) {
                      textareaRefs[2].current.scrollTop = e.currentTarget.scrollTop;
                    }
                  }}
                />
                <textarea
                  ref={textareaRefs[2]}
                  aria-label="Settings Object"
                  className={getTextareaClassName(2)}
                  style={{ height: textareaHeight }}
                  readOnly
                  value={JSON.stringify(settings, null, 2)}
                  onScroll={handleScroll(2)}
                  onSelect={handleSelect(2)}
                  onMouseUp={handleSelect(2)}
                  onDoubleClick={handleDoubleClick(2)}
                />
              </div>
            </div>
          </div> */}
        </>
      )}
    </div>
  );
};

export default DebugView;
