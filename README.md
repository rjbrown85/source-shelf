# Source Shelf

[Open Source Shelf](https://rjbrown85.github.io/source-shelf/) or use **Help → Download offline app**. Open the saved HTML file directly in a current browser.

Choose a source, check its details against the original, then add it to your shelf. **Works Cited** opens a printable list with Word and copy options. Use the print dialog to save a PDF. Notes have their own export.

## Saving and privacy

Browser storage stays in the current browser profile and can be shared by people who use that profile. Save a .sources file before switching devices, moving the HTML file or clearing storage. Open project restores a copy. A backup includes source details and notes. Keep it private and remove the project on shared devices. Project files are plain JSON.

No account, AI or analytics integration. The hosted page is served by GitHub Pages. Online book search sends queries to [Open Library](https://openlibrary.org/developers/api). Link lookup requests a public page directly or uses YouTube oEmbed for YouTube links. Requests omit cookies and referrers. Use public links only. When a page blocks browser access, check the URL suggestions, paste the heading and byline, import saved HTML or enter the details yourself. Pasted and imported content is processed locally.

## Scope

This is a Grade 5 aid for common MLA 9 entries. Check name order, capitalization, publication dates and book editions. The app does not validate every source type, contributor role or special case. The small offline book collection includes print editions of [Solar Story](https://us.macmillan.com/books/9780374308995/solarstory/) and [Electrical Wizard](https://www.candlewick.com/9780763679798/electrical-wizard/).

## Build

Use Node 22 or later. Run `npm ci`, `npm test` and `npm run build`. Commit the regenerated index.html alongside the source changes. Pages serves the root of main. The same file is the complete offline app. No runtime CDN or service worker is needed.

The standalone file embeds Nunito and Lucide icons. It includes notices for fflate and the CFB library used for Word export. The Word menu supports .docx and native Word 97–2003 .doc. src/format.js contains text-free layout records from a LibreOffice export for the legacy format.

## Language support

English is the default. Use the language menu in the header or source form to switch to 简体中文, 한국어 or Svenska. The setting stays in this browser. The interface uses the local translations in src/languages.js, even offline. Switching languages preserves the draft and its MLA formatting. Source titles, names and students’ own notes stay in the language in which they were entered.
