# Markdown Live Preview

A powerful web application for creating, previewing, and sharing markdown documents in real-time with advanced features like Mermaid diagrams and syntax highlighting.

## ✨ Features

- **Live Preview**: See your markdown formatted in real-time as you type
- **Split Screen**: Edit markdown on the left, view formatted result on the right
- **🎨 Mermaid Diagrams**: Create flowcharts, sequence diagrams, gantt charts, and more
- **💻 Syntax Highlighting**: Beautiful code blocks with line numbers for 100+ languages
- **📋 GitHub Flavored Markdown**: Tables, task lists, strikethrough, and more
- **🔗 Share Functionality**: Generate shareable links for your markdown documents
- **⏰ Auto-Expiry**: Shared documents automatically expire after 30 days
- **🌙 Dark Mode Support**: Fully supports light and dark themes
- **📱 Responsive Design**: Works seamlessly on desktop and mobile devices

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB database (local or MongoDB Atlas) - **Optional** for sharing feature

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

3. Set up environment variables (for sharing feature):
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your MongoDB connection string:
```
MONGODB_URI=your_mongodb_connection_string_here
```

> **Note**: The app will work for local preview without MongoDB. You only need it for the sharing feature.

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📖 Usage

### Basic Markdown Editing
1. Type or paste your markdown in the left panel
2. See the formatted result in real-time on the right panel

### Mermaid Diagrams
Create diagrams using mermaid syntax:

\`\`\`markdown
\`\`\`mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do Something]
    B -->|No| D[Do Something Else]
\`\`\`
\`\`\`

### Code Syntax Highlighting
Code blocks are automatically highlighted with line numbers:

\`\`\`markdown
\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`
\`\`\`

### Sharing
1. Click the "Share" button to generate a shareable link
2. Use the copy button to copy the link to clipboard
3. Anyone with the link can view the shared markdown (read-only)

## 🛠 Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with Typography plugin
- **Markdown Parser**: Marked
- **Diagrams**: Mermaid
- **Syntax Highlighting**: react-syntax-highlighter with Prism
- **Database**: MongoDB with Mongoose
- **ID Generation**: nanoid

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main editor page
│   ├── api/share/            # API route for creating shares
│   ├── shared/[shareId]/     # Shared markdown view page
│   └── globals.css           # Global styles
├── components/
│   ├── MarkdownEditor.tsx    # Main editor component
│   └── MarkdownRenderer.tsx  # Enhanced renderer with Mermaid support
└── lib/
    ├── mongodb.ts            # MongoDB connection
    └── models/
        └── Share.ts          # Share document model
```

## 🏗 Build for Production

```bash
npm run build
npm start
```

## 🔧 Environment Variables

- `MONGODB_URI`: MongoDB connection string (optional, only required for sharing feature)

## 🎯 Supported Markdown Features

- Headers (H1-H6)
- Bold, Italic, Strikethrough
- Lists (ordered & unordered)
- Task lists
- Tables
- Blockquotes
- Code blocks with syntax highlighting
- Inline code
- Links & Images
- Horizontal rules
- Mermaid diagrams (flowcharts, sequence, gantt, etc.)

## 📝 License

This project is open source and available under the MIT License.


---

## Author

Built by **[Shafin Zaman](https://www.shafinzaman.dev)** (Shafin Uz Zaman), Senior AI Engineer. More of my work: [shafinzaman.dev/work](https://www.shafinzaman.dev/work).
