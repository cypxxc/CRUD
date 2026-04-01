import express, { type Request, type Response } from 'express';
import next from 'next';
import { SQLiteUserRepository } from './database/SQLiteUserRepository';
import { UserService } from './services/UserService';

const port = Number.parseInt(process.env.PORT ?? '3000', 10);
const dev = process.env.NODE_ENV !== 'production';

const nextApp = next({ dev, dir: process.cwd() });
const nextHandler = nextApp.getRequestHandler();

const userRepository = new SQLiteUserRepository();
const userService = new UserService(userRepository);

function parseUserId(idParam: string | string[] | undefined): number | null {
  if (typeof idParam !== 'string') {
    return null;
  }

  const id = Number.parseInt(idParam, 10);
  return Number.isNaN(id) ? null : id;
}

async function startServer() {
  await nextApp.prepare();

  const app = express();

  app.use(express.json());

  app.get('/api/users', async (req: Request, res: Response) => {
    try {
      if (req.query.total === 'true') {
        const result = await userService.getTotalUsers();
        if (!result.success) {
          return res.status(500).json({ error: result.error });
        }

        return res.json({ total: result.total });
      }

      if (typeof req.query.search === 'string' && req.query.search.trim() !== '') {
        const result = await userService.searchUsers(req.query.search);
        if (!result.success) {
          return res.status(500).json({ error: result.error });
        }

        return res.json({ users: result.users?.map((user) => user.toJSON()) ?? [] });
      }

      const result = await userService.getAllUsers();
      if (!result.success) {
        return res.status(500).json({ error: result.error });
      }

      return res.json({ users: result.users?.map((user) => user.toJSON()) ?? [] });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/users', async (req: Request, res: Response) => {
    try {
      const result = await userService.createUser(req.body);

      if (!result.success) {
        return res.status(400).json({ errors: result.errors });
      }

      return res.status(201).json({ user: result.user?.toJSON() });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/users/:id', async (req: Request, res: Response) => {
    try {
      const id = parseUserId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const result = await userService.getUserById(id);
      if (!result.success) {
        return res.status(404).json({ error: result.error });
      }

      return res.json({ user: result.user?.toJSON() });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.put('/api/users/:id', async (req: Request, res: Response) => {
    try {
      const id = parseUserId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const result = await userService.updateUser(id, req.body);
      if (!result.success) {
        const isMissingUser = result.errors?.some((error) => error.field === 'id');
        return res.status(isMissingUser ? 404 : 400).json({ errors: result.errors });
      }

      return res.json({ user: result.user?.toJSON() });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.delete('/api/users/:id', async (req: Request, res: Response) => {
    try {
      const id = parseUserId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const result = await userService.deleteUser(id);
      if (!result.success) {
        return res.status(404).json({ error: result.error });
      }

      return res.json({ message: 'User deleted successfully' });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.all('/api/{*any}', (_req: Request, res: Response) => {
    return res.status(404).json({ error: 'Not found' });
  });

  app.all('/{*any}', (req: Request, res: Response) => nextHandler(req, res));

  app.listen(port, () => {
    console.log(`> Server listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
