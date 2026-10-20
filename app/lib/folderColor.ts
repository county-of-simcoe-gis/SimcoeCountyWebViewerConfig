export const LEGACY_RED_FOLDER_COLOR = "#cc0000";
export const DEFAULT_FOLDER_COLOR = "#e3b778";
export const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

interface FolderColorSource {
  folderColor?: string;
  useRedFolder?: boolean;
}

export function resolveFolderColor(source: FolderColorSource): string {
  if (source.folderColor !== undefined) {
    if (HEX_COLOR_PATTERN.test(source.folderColor)) return source.folderColor;
    console.warn(`[TOC] Invalid folderColor "${source.folderColor}", falling back`);
  }
  return source.useRedFolder ? LEGACY_RED_FOLDER_COLOR : DEFAULT_FOLDER_COLOR;
}

// Native color inputs only accept 6-digit lowercase hex.
export function toPickerColor(color: string | undefined): string {
  if (color === undefined || !HEX_COLOR_PATTERN.test(color)) return DEFAULT_FOLDER_COLOR;
  const hex = color.slice(1).toLowerCase();
  return hex.length === 3 ? `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}` : `#${hex}`;
}

export function migrateLegacyFolderSources<T extends FolderColorSource>(sources: T[] | undefined): T[] | undefined {
  if (!Array.isArray(sources)) return sources;
  return sources.map((source) => (source.useRedFolder === true && source.folderColor === undefined ? { ...source, folderColor: LEGACY_RED_FOLDER_COLOR } : source));
}
