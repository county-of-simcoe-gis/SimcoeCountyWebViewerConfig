import React, { useState, useRef, useEffect, useMemo } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { TbLink, TbUnlink } from "react-icons/tb";

const DebugView: React.FC = () => {
  const { selectedVersion, settings, unalteredVersion } = useSettingsStore();
  const [showDebug, setShowDebug] = useState(false);
  const [textareaHeight, setTextareaHeight] = useState("12rem");
  const [scrollLocks, setScrollLocks] = useState([false, false, false]);
  const [currentSelection, setCurrentSelection] = useState("");
  const [selectedLines, setSelectedLines] = useState<number[][]>([[], [], []]);

  const ref1 = useRef<HTMLTextAreaElement>(null);
  const ref2 = useRef<HTMLTextAreaElement>(null);
  const ref3 = useRef<HTMLTextAreaElement>(null);
  const textareaRefs = useMemo(() => [ref1, ref2, ref3], []);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    if (showDebug) {
      resizeObserverRef.current = new ResizeObserver((entries) => {
        const height = (entries[0].target as HTMLElement).offsetHeight;
        setTextareaHeight(`${height}px`);
      });

      textareaRefs.forEach((ref) => {
        if (ref.current) {
          resizeObserverRef.current?.observe(ref.current);
        }
      });

      return () => {
        resizeObserverRef.current?.disconnect();
      };
    }
  }, [showDebug, textareaRefs]);

  const findLineNumbers = (content: string, searchText: string): number[] => {
    if (!searchText) return [];
    const lines = content.split("\n");
    const matches: number[] = [];

    lines.forEach((line, index) => {
      if (line.includes(searchText)) {
        matches.push(index + 1);
      }
    });

    return matches;
  };

  useEffect(() => {
    if (!currentSelection) {
      setSelectedLines([[], [], []]);
      return;
    }

    const contents = [JSON.stringify(unalteredVersion, null, 2), JSON.stringify(selectedVersion, null, 2), JSON.stringify(settings, null, 2)];

    const newLineNumbers = contents.map((content) => findLineNumbers(content, currentSelection));

    setSelectedLines(newLineNumbers);
  }, [currentSelection, unalteredVersion, selectedVersion, settings]);

  const handleScroll = (scrollingIndex: number) => (e: React.UIEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;

    const lineNumbersTextarea = textarea.previousSibling as HTMLTextAreaElement;
    if (lineNumbersTextarea) {
      lineNumbersTextarea.scrollTop = textarea.scrollTop;
    }

    if (scrollLocks[scrollingIndex]) return;

    textareaRefs.forEach((ref, index) => {
      if (index !== scrollingIndex && ref.current && !scrollLocks[index]) {
        ref.current.scrollTop = textarea.scrollTop;
        const otherLineNumbersTextarea = ref.current.previousSibling as HTMLTextAreaElement;
        if (otherLineNumbersTextarea) {
          otherLineNumbersTextarea.scrollTop = textarea.scrollTop;
        }
      }
    });
  };

  const handleSelect = (selectingIndex: number) => () => {
    const textarea = textareaRefs[selectingIndex].current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (start === end) {
      setCurrentSelection("");
      return;
    }

    setCurrentSelection(textarea.value.substring(start, end).trim());
  };

  const toggleLock = (index: number) => {
    setScrollLocks((prev) => {
      const newLocks = [...prev];
      newLocks[index] = !newLocks[index];
      return newLocks;
    });
  };

  const renderLineNumbers = (text: string) => {
    const lines = text.split("\n");
    return lines.map((_, i) => String(i + 1)).join("\n");
  };

  const formatLineNumbers = (lines: number[]): string => {
    if (lines.length <= 10) {
      return lines.join(", ");
    }
    return `${lines.slice(0, 10).join(", ")}...`;
  };

  return (
    <div>
      <button className="btn btn-xs btn-ghost mb-2" onClick={() => setShowDebug(!showDebug)}>
        {showDebug ? "Hide Debug" : "Show Debug"}
      </button>

      {showDebug && (
        <>
          <div className="mb-2">
            <input
              type="text"
              value={currentSelection}
              onChange={(e) => setCurrentSelection(e.target.value)}
              placeholder="Search text..."
              className="input input-bordered input-sm w-full"
              aria-label="Search text"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 mb-4 min-h-32">
            {/* Original Record */}
            <div className="p-2 bg-base-300 rounded">
              <div className="font-bold mb-1 flex justify-between items-center">
                <span>Original Record:</span>
                <button className="btn btn-xs btn-ghost" onClick={() => toggleLock(0)}>
                  {scrollLocks[0] ? <TbUnlink size={16} /> : <TbLink size={16} />}
                </button>
              </div>
              {selectedLines[0].length > 0 && <div className="text-xs mb-1 opacity-50">Lines: {formatLineNumbers(selectedLines[0])}</div>}
              <div className="flex">
                <textarea
                  className="w-[3rem] text-xs font-mono resize-y bg-base-200 text-right pr-2 select-none"
                  style={{ height: textareaHeight }}
                  value={renderLineNumbers(JSON.stringify(unalteredVersion, null, 2))}
                  readOnly
                  aria-label="Line numbers"
                  onScroll={(e) => {
                    if (textareaRefs[0].current) {
                      textareaRefs[0].current.scrollTop = e.currentTarget.scrollTop;
                    }
                  }}
                />
                <textarea
                  ref={textareaRefs[0]}
                  className="w-full text-xs font-mono whitespace-pre"
                  style={{ height: textareaHeight }}
                  value={JSON.stringify(unalteredVersion, null, 2)}
                  readOnly
                  aria-label="Original Record"
                  onScroll={handleScroll(0)}
                  onSelect={handleSelect(0)}
                />
              </div>
            </div>

            {/* Current Record */}
            <div className="p-2 bg-base-300 rounded">
              <div className="font-bold mb-1 flex justify-between items-center">
                <span>Current Record:</span>
                <button className="btn btn-xs btn-ghost" onClick={() => toggleLock(1)}>
                  {scrollLocks[1] ? <TbUnlink size={16} /> : <TbLink size={16} />}
                </button>
              </div>
              {selectedLines[1].length > 0 && <div className="text-xs mb-1 opacity-50">Lines: {formatLineNumbers(selectedLines[1])}</div>}
              <div className="flex">
                <textarea
                  className="w-[3rem] text-xs font-mono resize-y bg-base-200 text-right pr-2 select-none"
                  style={{ height: textareaHeight }}
                  value={renderLineNumbers(JSON.stringify(selectedVersion, null, 2))}
                  readOnly
                  aria-label="Line numbers"
                  onScroll={(e) => {
                    if (textareaRefs[1].current) {
                      textareaRefs[1].current.scrollTop = e.currentTarget.scrollTop;
                    }
                  }}
                />
                <textarea
                  ref={textareaRefs[1]}
                  className="w-full text-xs font-mono whitespace-pre"
                  style={{ height: textareaHeight }}
                  value={JSON.stringify(selectedVersion, null, 2)}
                  readOnly
                  aria-label="Current Record"
                  onScroll={handleScroll(1)}
                  onSelect={handleSelect(1)}
                />
              </div>
            </div>

            {/* Settings Object */}
            <div className="p-2 bg-base-300 rounded">
              <div className="font-bold mb-1 flex justify-between items-center">
                <span>Settings Object:</span>
                <button className="btn btn-xs btn-ghost" onClick={() => toggleLock(2)}>
                  {scrollLocks[2] ? <TbUnlink size={16} /> : <TbLink size={16} />}
                </button>
              </div>
              {selectedLines[2].length > 0 && <div className="text-xs mb-1 opacity-50">Lines: {formatLineNumbers(selectedLines[2])}</div>}
              <div className="flex">
                <textarea
                  className="w-[3rem] text-xs font-mono resize-y bg-base-200 text-right pr-2 select-none"
                  style={{ height: textareaHeight }}
                  value={renderLineNumbers(JSON.stringify(settings, null, 2))}
                  readOnly
                  aria-label="Line numbers"
                  onScroll={(e) => {
                    if (textareaRefs[2].current) {
                      textareaRefs[2].current.scrollTop = e.currentTarget.scrollTop;
                    }
                  }}
                />
                <textarea
                  ref={textareaRefs[2]}
                  className="w-full text-xs font-mono whitespace-pre"
                  style={{ height: textareaHeight }}
                  value={JSON.stringify(settings, null, 2)}
                  readOnly
                  aria-label="Settings Object"
                  onScroll={handleScroll(2)}
                  onSelect={handleSelect(2)}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DebugView;
