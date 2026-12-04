---
slug: jarviz
name: Jarviz
org: Genzen Pharmaceutical Trading
status: internal
kind: AI automation
category: AI assistant agent
role: Full-stack developer
summary: >-
  AI assistant agent inside Genzen Pharmaceutical Trading's ERP. Staff ask
  about live sales, inventory, finance and HR data by text or voice, get
  reports on request, and have routine actions drafted for their approval.
context: >-
  Genzen's ERP covers sales, purchasing, inventory, accounting, logistics and
  HR. Getting an answer meant knowing which module and report to open; Jarviz
  lets staff ask in plain language and still see only what their role allows.
approach: >-
  A React assistant panel talks to a Firebase Cloud Function that calls a
  Google Gemini model. The server filters every record by the user's role
  before the model sees it, and a generated index of the ERP's modules, data
  collections and business formulas lets it explain how a figure is
  calculated. Actions go through a confirmation modal and are written to the
  audit log.
result: >-
  In use inside the Genzen ERP, covered by more than 400 automated tests. Internal
  screens and company data are not shown here.
stack:
  - React
  - TypeScript
  - Firebase
  - Cloud Functions
  - Gemini API
  - Web Speech API
facts:
  - Live voice conversation that can be interrupted, plus hold-to-talk
  - Answers from live ERP records, limited to each user's role
  - 20 executive and custom reports with print, PDF, Excel and CSV export
  - Drafts sales orders, purchase orders, expenses and approvals behind a confirmation step, with an audit trail
  - Screen-aware help that explains a highlighted part of a page or points to where to click
  - Remembers each user's preferences when asked to
---

