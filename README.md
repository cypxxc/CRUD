This project uses Next.js for the UI and an Express custom server for the API.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

`npm run dev` starts `server.ts`, which prepares Next.js and mounts the Express API at `/api/users`.

Useful scripts:

- `npm run dev`: start the custom server in watch mode
- `npm run build`: build the Next.js frontend
- `npm run start`: run the custom server in production mode

## API

The Express API serves:

- `GET /api/users`
- `GET /api/users?search=query`
- `GET /api/users?total=true`
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`
