import { User } from '../models/User';

export interface UserRepository {
    create(user: User): Promise<User>;
    findById(id: number): Promise<User | null>;
    findAll(): Promise<User[]>;
    update(id: number, user: User): Promise<User | null>;
    delete(id: number): Promise<boolean>;
    findByEmail(email: string): Promise<User | null>;
    getTotalUsers(): Promise<number>;
}
