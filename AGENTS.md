# Architecture

- Trader strategy attachments store object paths in trader_notes and use a dedicated private, user-folder storage bucket with signed image URLs; this isolates Trader content and avoids public photo access.
- Shared dialog and field primitives own editor presentation, with semantic CSS tokens and explicit profile surfaces; centralized styling keeps General and Trader editors consistent without altering their state or save logic.
- Netlify deploys use Vite's `dist` output and rewrite client-side routes to `index.html`, so BrowserRouter pages load on static hosting.
