# NextFlow Tech website

Static site (HTML, CSS, JS). No build step, so Vercel deploys it as-is.

- Set your WhatsApp number and email at the top of `script.js` (`CONFIG`).
- If the domain is not `nextflowtech.com`, replace it in `index.html`, `robots.txt` and `sitemap.xml`.
- Set `formKey` (Web3Forms) and `ga4` (Google Analytics) in the same `CONFIG`.
- After changing `styles.css` or `script.js`, raise the `?v=` number in every HTML file so visitors get the new version.
- New pages go in `sitemap.xml` too.
