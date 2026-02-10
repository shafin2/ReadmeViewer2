# Markdown Live Preview

A simple web application for creating, previewing, and sharing markdown documents in real-time.

## Features

- **Live Preview**: See your markdown formatted in real-time as you type
- **Split Screen**: Edit markdown on the left, view formatted result on the right
- **Share Functionality**: Generate shareable links for your markdown documents
- **Auto-Expiry**: Shared documents automatically expire after 30 days
- **Dark Mode Support**: Fully supports light and dark themes
- **Responsive Design**: Works on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB database (local or MongoDB Atlas)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd markdown-preview
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your MongoDB connection string:
```
MONGODB_URI=your_mongodb_connection_string_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Create Markdown**: Type or paste your markdown in the left panel
2. **Preview**: See the formatted result in real-time on the right panel
3. **Share**: Click the "Share" button to generate a shareable link
4. **Copy Link**: Use the copy button to copy the share link to clipboard
5. **View Shared**: Anyone with the link can view the shared markdown

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with Typography plugin
- **Markdown Parser**: Marked
- **Database**: MongoDB with Mongoose
- **ID Generation**: nanoid

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main editor page
│   ├── api/share/            # API route for creating shares
│   └── shared/[shareId]/     # Shared markdown view page
├── components/
│   └── MarkdownEditor.tsx    # Main editor component
└── lib/
    ├── mongodb.ts            # MongoDB connection
    └── models/
        └── Share.ts          # Share document model
```

## Build for Production

```bash
npm run build
npm start
```

## Environment Variables

- `MONGODB_URI`: MongoDB connection string (required)

## License

This project is open source and available under the MIT License.
