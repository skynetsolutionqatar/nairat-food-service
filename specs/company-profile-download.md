# Company profile download

**Goal:** the client uploads a PDF in Studio and visitors download it from the English Company page.

- Fields on the Company Page document: `profilePdf` (file), `profileTabLabel` (resting tab) and
  `profileDownloadLabel` (shown on hover).
- A tab fixed to the right edge of the page; hover or focus slides out the label. A tap downloads on touch screens.
- It shows only when both fields are filled.
- Replacing the file in Studio and publishing replaces the download.
- English only; the Arabic page has no button.

**Test:** `lib/profileDownload.test.ts`.
