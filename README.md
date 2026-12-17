# Source Shelf

[Open Source Shelf Auto](https://rjbrown85.github.io/source-shelf/) or use **Help → Download offline app**. Open the saved HTML file directly in a current browser.

In Auto, choose MLA 9 or APA 7 above the source tools. Add a source and check its details. Switch styles at any time to reformat the same shelf. **Works Cited** (MLA) or **References** (APA) opens a printable list with Word and copy options. Projects remember their style. Older projects open in MLA. Use the print dialog to save a PDF. Notes have their own export.

## Source Shelf Guided

[Open the guided edition](https://rjbrown85.github.io/source-shelf/guided/) and choose MLA 9 or APA 7. Students identify a source, record the details, then write the entry themselves. The numbered tips highlight parts of a separate practice example. Select words and press Italics to surround them with asterisks. Review up to three suggestions at a time. The checker uses simple rules and cannot verify authorship, accuracy or every punctuation choice. Students decide what to revise.

The guided edition keeps separate drafts and lists for each style. It makes no metadata requests. Opening a source link visits the site in a new tab. Use Help to download the offline app. Guided project backups open in the guided edition only.

Examples focus on ordinary webpages, print books and reports, channel videos, titled photographs and private interviews. Ask a teacher about multiple authors, editions or unusual sources. APA personal interviews stay on the shelf for in-text use and are excluded from the reference list.

See the [MLA book examples](https://style.mla.org/works-cited/citations-by-format/books/), [Purdue OWL on MLA electronic sources](https://owl.purdue.edu/owl/research_and_citation/mla_style/mla_formatting_and_style_guide/mla_works_cited_electronic_sources.html) and APA guidance on [webpages](https://apastyle.apa.org/style-grammar-guidelines/references/examples/webpage-website-references), [books](https://apastyle.apa.org/style-grammar-guidelines/references/examples/book-references), [YouTube](https://apastyle.apa.org/style-grammar-guidelines/references/examples/youtube-references) and [personal communications](https://apastyle.apa.org/style-grammar-guidelines/citations/personal-communications).

Run `node build.js --guided` to generate `guided/index.html`. This one file is also the standalone guided app.

## Source Shelf Auto

### Saving and privacy

Browser storage stays in the current browser profile and can be shared by people who use that profile. Save a .sources file before switching devices, moving the HTML file or clearing storage. Open project restores a copy. A backup includes source details and notes. Keep it private and remove the project on shared devices. Project files are plain JSON.

No account, AI or analytics integration. The hosted page is served by GitHub Pages. Online book search sends queries to [Open Library](https://openlibrary.org/developers/api). Link lookup requests a public page directly or uses YouTube oEmbed for YouTube links. Requests omit cookies and referrers. Use public links only. When a page blocks browser access, check the URL suggestions, paste the heading and byline, import saved HTML or enter the details yourself. Pasted and imported content is processed locally.

### Scope

This is a Grade 5 aid for common MLA 9 and APA 7 entries. Auto treats online articles as webpages and interviews as private conversations. Private interviews stay in APA notes and are left out of References. For APA, check names and places under **Fix capital letters in the APA title**. Corrections there leave the original title intact. Check name order, capitalization, publication dates and book editions. The app does not validate every source type, contributor role or special case. The small offline book collection includes print editions of [Solar Story](https://us.macmillan.com/books/9780374308995/solarstory/) and [Electrical Wizard](https://www.candlewick.com/9780763679798/electrical-wizard/).

## Build

Use Node 22 or later. Run `npm ci`, `npm test` and `npm run build`. Commit the regenerated index.html alongside the source changes. Pages serves the root of main. The same file is the complete offline app. No runtime CDN or service worker is needed.

The standalone file embeds Nunito and Lucide icons. It includes notices for fflate and the CFB library used for Word export. The Word menu supports .docx and native Word 97–2003 .doc. src/format.js contains text-free layout records from a LibreOffice export for the legacy format.

## Language support

English is the default. Use the language menu in the header or source form to switch to 简体中文, 한국어 or Svenska. The setting stays in this browser. The interface uses the local translations in src/languages.js, even offline. Switching languages preserves the draft and the current style. Source titles, names and students’ own notes stay in the language in which they were entered.
