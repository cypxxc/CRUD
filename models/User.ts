export class User {
    private id?: number;
    private name: string;
    private email: string;
    private age: number;
    private createdAt?: Date;
    private updatedAt?: Date;

    constructor(name: string, email: string, age: number, id?: number) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.age = age;
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }

    getId(): number | undefined {
        return this.id;
    }

    setId(id: number): void {
        this.id = id;
    }

    getName(): string {
        return this.name;
    }

    setName(name: string): void {
        this.name = name;
        this.updatedAt = new Date();
    }

    getEmail(): string {
        return this.email;
    }

    setEmail(email: string): void {
        this.email = email;
        this.updatedAt = new Date();
    }

    getAge(): number {
        return this.age;
    }

    setAge(age: number): void {
        this.age = age;
        this.updatedAt = new Date();
    }

    getCreatedAt(): Date | undefined {
        return this.createdAt;
    }

    getUpdatedAt(): Date | undefined {
        return this.updatedAt;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            age: this.age,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    static fromJSON(data: { id?: number; name: string; email: string; age: number; createdAt?: string; updatedAt?: string }): User {
        const user = new User(data.name, data.email, data.age, data.id);
        if (data.createdAt) user.createdAt = new Date(data.createdAt);
        if (data.updatedAt) user.updatedAt = new Date(data.updatedAt);
        return user;
    }

    validate(): string[] {
        const errors: string[] = [];
        
        if (!this.name || this.name.trim().length < 2) {
            errors.push('Name must be at least 2 characters long');
        }
        
        if (!this.email || !this.isValidEmail(this.email)) {
            errors.push('Valid email is required');
        }
        
        if (!this.age || this.age < 0 || this.age > 150) {
            errors.push('Age must be between 0 and 150');
        }
        
        return errors;
    }

    private isValidEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}
