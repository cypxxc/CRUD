import sqlite3 from 'sqlite3';
import { User } from '../models/User';
import { UserRepository } from '../repositories/UserRepository';

export class SQLiteUserRepository implements UserRepository {
    private db: sqlite3.Database;

    constructor(dbPath: string = './database.sqlite') {
        this.db = new sqlite3.Database(dbPath);
        this.initializeDatabase();
    }

    private initializeDatabase(): void {
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                age INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        this.db.run(createTableQuery, (err) => {
            if (err) {
                console.error('Error creating users table:', err);
            } else {
                console.log('Users table initialized successfully');
            }
        });
    }

    async create(user: User): Promise<User> {
        return new Promise((resolve, reject) => {
            const query = 'INSERT INTO users (name, email, age) VALUES (?, ?, ?)';
            this.db.run(query, [user.getName(), user.getEmail(), user.getAge()], function(err) {
                if (err) {
                    reject(err);
                } else {
                    user.setId(this.lastID);
                    resolve(user);
                }
            });
        });
    }

    async findById(id: number): Promise<User | null> {
        return new Promise((resolve, reject) => {
            const query = 'SELECT * FROM users WHERE id = ?';
            this.db.get(query, [id], (err, row: { id: number; name: string; email: string; age: number; created_at: string; updated_at: string } | undefined) => {
                if (err) {
                    reject(err);
                } else if (row) {
                    const user = User.fromJSON({
                        id: row.id,
                        name: row.name,
                        email: row.email,
                        age: row.age,
                        createdAt: row.created_at,
                        updatedAt: row.updated_at
                    });
                    resolve(user);
                } else {
                    resolve(null);
                }
            });
        });
    }

    async findAll(): Promise<User[]> {
        return new Promise((resolve, reject) => {
            const query = 'SELECT * FROM users ORDER BY created_at DESC';
            this.db.all(query, [], (err, rows: { id: number; name: string; email: string; age: number; created_at: string; updated_at: string }[]) => {
                if (err) {
                    reject(err);
                } else {
                    const users = rows.map(row => User.fromJSON({
                        id: row.id,
                        name: row.name,
                        email: row.email,
                        age: row.age,
                        createdAt: row.created_at,
                        updatedAt: row.updated_at
                    }));
                    resolve(users);
                }
            });
        });
    }

    async update(id: number, user: User): Promise<User | null> {
        return new Promise((resolve, reject) => {
            const query = 'UPDATE users SET name = ?, email = ?, age = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
            this.db.run(query, [user.getName(), user.getEmail(), user.getAge(), id], function(err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    resolve(null);
                } else {
                    user.setId(id);
                    resolve(user);
                }
            });
        });
    }

    async delete(id: number): Promise<boolean> {
        return new Promise((resolve, reject) => {
            const query = 'DELETE FROM users WHERE id = ?';
            this.db.run(query, [id], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes > 0);
                }
            });
        });
    }

    async findByEmail(email: string): Promise<User | null> {
        return new Promise((resolve, reject) => {
            const query = 'SELECT * FROM users WHERE email = ?';
            this.db.get(query, [email], (err, row: { id: number; name: string; email: string; age: number; created_at: string; updated_at: string } | undefined) => {
                if (err) {
                    reject(err);
                } else if (row) {
                    const user = User.fromJSON({
                        id: row.id,
                        name: row.name,
                        email: row.email,
                        age: row.age,
                        createdAt: row.created_at,
                        updatedAt: row.updated_at
                    });
                    resolve(user);
                } else {
                    resolve(null);
                }
            });
        });
    }

    async getTotalUsers(): Promise<number> {
        return new Promise((resolve, reject) => {
            const query = 'SELECT COUNT(*) as total FROM users';
            this.db.get(query, [], (err, row: { total: number } | undefined) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row?.total || 0);
                }
            });
        });
    }

    close(): void {
        this.db.close((err) => {
            if (err) {
                console.error('Error closing database:', err);
            } else {
                console.log('Database connection closed');
            }
        });
    }
}
