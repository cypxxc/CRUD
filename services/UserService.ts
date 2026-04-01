import { User } from '../models/User';
import { UserRepository } from '../repositories/UserRepository';

export class UserService {
    private userRepository: UserRepository;

    constructor(userRepository: UserRepository) {
        this.userRepository = userRepository;
    }

    async createUser(userData: { name: string; email: string; age: number }): Promise<{ success: boolean; user?: User; errors?: string[] }> {
        const user = new User(userData.name, userData.email, userData.age);
        const errors = user.validate();

        if (errors.length > 0) {
            return { success: false, errors };
        }

        try {
            const existingUser = await this.userRepository.findByEmail(userData.email);
            if (existingUser) {
                return { success: false, errors: ['Email already exists'] };
            }

            const createdUser = await this.userRepository.create(user);
            return { success: true, user: createdUser };
        } catch {
            return { success: false, errors: ['Failed to create user'] };
        }
    }

    async getUserById(id: number): Promise<{ success: boolean; user?: User; error?: string }> {
        try {
            const user = await this.userRepository.findById(id);
            if (!user) {
                return { success: false, error: 'User not found' };
            }
            return { success: true, user };
        } catch {
            return { success: false, error: 'Failed to fetch user' };
        }
    }

    async getAllUsers(): Promise<{ success: boolean; users?: User[]; error?: string }> {
        try {
            const users = await this.userRepository.findAll();
            return { success: true, users };
        } catch {
            return { success: false, error: 'Failed to fetch users' };
        }
    }

    async updateUser(id: number, userData: { name?: string; email?: string; age?: number }): Promise<{ success: boolean; user?: User; errors?: string[] }> {
        try {
            const existingUser = await this.userRepository.findById(id);
            if (!existingUser) {
                return { success: false, errors: ['User not found'] };
            }

            if (userData.name) existingUser.setName(userData.name);
            if (userData.email) existingUser.setEmail(userData.email);
            if (userData.age !== undefined) existingUser.setAge(userData.age);

            const errors = existingUser.validate();
            if (errors.length > 0) {
                return { success: false, errors };
            }

            if (userData.email && userData.email !== existingUser.getEmail()) {
                const emailExists = await this.userRepository.findByEmail(userData.email);
                if (emailExists && emailExists.getId() !== id) {
                    return { success: false, errors: ['Email already exists'] };
                }
            }

            const updatedUser = await this.userRepository.update(id, existingUser);
            if (!updatedUser) {
                return { success: false, errors: ['Failed to update user'] };
            }

            return { success: true, user: updatedUser };
        } catch {
            return { success: false, errors: ['Failed to update user'] };
        }
    }

    async deleteUser(id: number): Promise<{ success: boolean; error?: string }> {
        try {
            const deleted = await this.userRepository.delete(id);
            if (!deleted) {
                return { success: false, error: 'User not found' };
            }
            return { success: true };
        } catch {
            return { success: false, error: 'Failed to delete user' };
        }
    }

    async searchUsers(query: string): Promise<{ success: boolean; users?: User[]; error?: string }> {
        try {
            const allUsers = await this.userRepository.findAll();
            const filteredUsers = allUsers.filter(user => 
                user.getName().toLowerCase().includes(query.toLowerCase()) ||
                user.getEmail().toLowerCase().includes(query.toLowerCase())
            );
            return { success: true, users: filteredUsers };
        } catch {
            return { success: false, error: 'Failed to search users' };
        }
    }

    }
