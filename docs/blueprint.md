# **App Name**: SMARTDOC-KMRL

## Core Features:

- Multi-Channel Document Ingestion: Ingest documents from email (IMAP), SharePoint, WhatsApp (PDFs), cloud links (Google Drive, Dropbox), scanned hard copies (OCR), and Maximo exports.
- AI-Powered Summarization: Use OpenAI GPT-4 to summarize documents, identify actionable items, categorize content (HR, Legal, Safety, etc.), and generate executive/detailed summaries, with auto-translation.
- Intelligent Classification and Routing: Automatically classify documents by department using AI. Use n8n to route documents and send notifications (WhatsApp, email, dashboard alerts). Maintain traceability of routing logs.
- Role-Based Dashboard: Provide role-based dashboards (React + Supabase) with search, filtering, side-by-side document/summary views, status indicators, quick insights, and a knowledge archive.
- WhatsApp Automation: Deliver document summaries and action reminders to stakeholders via WhatsApp using n8n WhatsApp Tools and dynamic message templates.
- Compliance Tracking with n8n Tool: The system will include a tool to track regulatory deadlines and send reminders.
- User and Role Management: Implement user roles with Supabase Auth and row level security: Admin, Department Head, Employee, Guest. Provide the user the ability to control permissions and access within the app.

## Style Guidelines:

- Primary color: Saturated blue (#4285F4), to convey trust, security, and a professional feel suitable for an enterprise application dealing with sensitive documents.
- Background color: Light gray (#F5F5F5), a desaturated tone of the primary blue that provides a clean, neutral backdrop to ensure legibility and focus on content.
- Accent color: Soft green (#34A853), analogous to the primary and providing visual interest.
- Body and headline font: 'Inter' (sans-serif) provides a clean, modern and highly readable style, for a large enterprise content management system.
- Use consistent, professional icons from a library like Material Design Icons to represent document types, departments, and actions.
- Employ a clean, well-organized layout with clear visual hierarchy, using a grid system to maintain consistency and alignment.
- Subtle animations for transitions and loading states to enhance user experience without being distracting.