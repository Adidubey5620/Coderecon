# Postman Clone

A high-performance, web-based API development and testing platform built with Next.js 15. This project serves as a comprehensive "Postman-Clone," featuring an intuitive interface for building, sending, and managing HTTP requests, integrated with AI-powered assistance and robust authentication.

## Features

- **Full HTTP Client**: Support for GET, POST, PUT, DELETE, and more with a custom request builder.
- **AI-Powered Assistance**: Integrated with Google Generative AI and OpenAI to help generate requests, explain responses, and debug API issues.
- **Code Editor**: High-quality request/response body editing using the Monaco Editor (the engine behind VS Code).
- **Authentication**: Secure user accounts and social login (Google & GitHub) via Better Auth.
- **Dynamic UI**: Responsive design using Shadcn UI and Tailwind CSS, featuring resizable panels and dark mode support.
- **Data Visualization**: Integrated Recharts for monitoring API performance and metrics.
- **Workspace Management**: Persistent storage for collections and requests using Prisma and PostgreSQL.

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: [Better Auth](https://www.better-auth.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/), [TanStack React Query](https://tanstack.com/query/latest)
- **AI Integration**: [Vercel AI SDK](https://sdk.vercel.ai/) (OpenAI & Google Providers)
- **UI Components**: Radix UI, Lucide Icons, Recharts, Embla Carousel

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v20 or higher)
- [Docker](https://www.docker.com/) (for running the database)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

## Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/postman-clone.git
    cd postman-clone
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up the environment variables**:
    Copy the sample environment file and fill in your credentials.
    ```bash
    cp env-sample.txt .env
    ```

4.  **Spin up the Database**:
    Use Docker Compose to start the PostgreSQL instance.
    ```bash
    docker-compose up -d
    ```

5.  **Initialize the Database**:
    Run Prisma migrations to set up your schema.
    ```bash
    npx prisma generate
    npx prisma db push
    ```

## Usage

### Development Mode
To start the application with hot-reloading:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Production Build
To build the application for production:
```bash
npm run build
npm run start
```

## Project Structure

```text
├── src/
│   ├── app/            # Next.js App Router (pages and API routes)
│   ├── components/     # UI components (Shadcn UI + Custom)
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility functions and shared configurations
│   ├── generated/      # Prisma generated client
│   └── globals.css     # Global styles and Tailwind directives
├── public/             # Static assets
├── prisma/             # Database schema and migrations
├── docker-compose.yml  # Database container configuration
├── components.json     # Shadcn UI configuration
└── next.config.ts      # Next.js configuration
```

## API Endpoints

While primarily a client, the application includes internal API routes for management:

- `POST /api/auth/*`: Better Auth endpoints for authentication.
- `GET/POST /api/ai`: Proxy routes for communicating with Google Generative AI / OpenAI.
- `GET/POST /api/requests`: Internal endpoints for saving and retrieving user collections.

## Configuration

The application requires the following environment variables (defined in `.env`):

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Secret key for authentication encryption |
| `BETTER_AUTH_URL` | Base URL for auth callbacks (e.g., http://localhost:3000) |
| `GITHUB_CLIENT_ID` | OAuth Client ID from GitHub Developer settings |
| `GITHUB_CLIENT_SECRET` | OAuth Client Secret from GitHub |
| `GOOGLE_CLIENT_ID` | OAuth Client ID from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | OAuth Client Secret from Google |
| `GOOGLE_GENERATIVE_AI_API_KEY` | API key for Gemini/AI features |

## Contributing

Contributions are welcome! Please follow these steps:

1.  Fork the Project.
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the Branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.