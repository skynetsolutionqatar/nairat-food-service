export interface UploadedFile {
  url: string;
  size: number;
}

export interface ProfileDownload {
  url: string;
  label: string;
  /** The short text on the tab before it opens. */
  tabLabel: string;
  fileInfo: string;
}

const FILE_NAME = 'Nairat-Company-Profile.pdf';
const MEGABYTE = 1024 * 1024;

/** The company profile button, or null until Studio has both a PDF and a label for it. */
export function resolveProfileDownload(
  file?: UploadedFile | null,
  label?: string,
  tabLabel?: string,
): ProfileDownload | null {
  if (!file?.url || !label) return null;
  // Sanity's `dl` parameter makes the browser save the file instead of opening it.
  const url = `${file.url}?dl=${FILE_NAME}`;
  return { url, label, tabLabel: tabLabel || 'PDF', fileInfo: `PDF · ${readableSize(file.size)}` };
}

function readableSize(bytes: number): string {
  return bytes < MEGABYTE ? `${Math.round(bytes / 1024)} KB` : `${(bytes / MEGABYTE).toFixed(1)} MB`;
}
