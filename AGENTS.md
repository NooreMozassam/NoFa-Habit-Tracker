# Architecture

- Trader strategy attachments store object paths in trader_notes and use a dedicated private, user-folder storage bucket with signed image URLs; this isolates Trader content and avoids public photo access.