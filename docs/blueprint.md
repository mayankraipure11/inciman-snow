# **App Name**: GeminiFlow

## Core Features:

- User Authentication: Secure user authentication with role-based access control (admin, agent, reporter) using Firebase Authentication.
- Issue Management: CRUD operations for issues with status tracking (new, in progress, resolved, closed) stored in Firestore.
- Comment System: Allow users to add comments to issues; comments are stored in Firestore.
- AI-Powered Issue Classification: Automatically classify issues based on title and description using Vertex AI Gemini. The tool suggests issue type and severity.
- AI-Powered Routing: Suggest team assignments using Vertex AI Gemini to route issues to the appropriate team or agent.
- AI-Powered Summarization: Summarize issue discussions using Vertex AI Gemini to provide concise updates.
- Real-time Notifications: Real-time updates and notifications for issue status changes via Firebase Cloud Messaging.

## Style Guidelines:

- Primary color: Deep purple (#6750A4) to convey trust, knowledge, and reliability.
- Background color: Light lavender (#E6E0EB), a very light tint of the primary to give a clean backdrop.
- Accent color: Soft blue (#97CEF4), an analogous color, to provide a gentle highlight without distracting from key content.
- Headline font: 'Space Grotesk', sans-serif. Body font: 'Inter', sans-serif
- Code font: 'Source Code Pro' for displaying code snippets.
- Use clear and concise icons to represent issue status and categories.
- Subtle transitions and animations for issue status changes and real-time updates.