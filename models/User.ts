/**
 * User entity representing a user in the system
 * Follows domain-driven design principles with clear business logic
 */
export class User {
    // Primary identifier
    private id?: number;
    
    // Core user attributes
    private name: string;
    private email: string;
    private age: number;
    
    // Audit timestamps
    private createdAt?: Date;
    private updatedAt?: Date;

    constructor(name: string, email: string, age: number, id?: number) {
        this.id = id;
        this.name = this.validateAndNormalizeName(name);
        this.email = this.validateAndNormalizeEmail(email);
        this.age = this.validateAndNormalizeAge(age);
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }

    // ID getters and setters
    getId(): number | undefined {
        return this.id;
    }

    setId(id: number): void {
        this.id = id;
        this.updateTimestamp();
    }

    // Name getters and setters
    getName(): string {
        return this.name;
    }

    setName(name: string): void {
        this.name = this.validateAndNormalizeName(name);
        this.updateTimestamp();
    }

    // Email getters and setters
    getEmail(): string {
        return this.email;
    }

    setEmail(email: string): void {
        this.email = this.validateAndNormalizeEmail(email);
        this.updateTimestamp();
    }

    // Age getters and setters
    getAge(): number {
        return this.age;
    }

    setAge(age: number): void {
        this.age = this.validateAndNormalizeAge(age);
        this.updateTimestamp();
    }

    // Timestamp getters
    getCreatedAt(): Date | undefined {
        return this.createdAt;
    }

    getUpdatedAt(): Date | undefined {
        return this.updatedAt;
    }

    /**
     * Converts User entity to JSON representation
     * @returns User data as plain object
     */
    toJSON(): UserJSON {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            age: this.age,
            createdAt: this.createdAt?.toISOString(),
            updatedAt: this.updatedAt?.toISOString()
        };
    }

    /**
     * Creates User instance from JSON data
     * @param data - User data from database or API
     * @returns User entity instance
     */
    static fromJSON(data: UserJSONInput): User {
        const user = new User(data.name, data.email, data.age, data.id);
        if (data.createdAt) user.createdAt = new Date(data.createdAt);
        if (data.updatedAt) user.updatedAt = new Date(data.updatedAt);
        return user;
    }

    /**
     * Validates user data against business rules
     * @returns Array of validation error messages
     */
    validate(): ValidationError[] {
        const errors: ValidationError[] = [];
        
        // Name validation
        if (!this.name || this.name.trim().length < UserValidationRules.MIN_NAME_LENGTH) {
            errors.push({
                field: 'name',
                message: `Name must be at least ${UserValidationRules.MIN_NAME_LENGTH} characters long`
            });
        }
        
        if (this.name.length > UserValidationRules.MAX_NAME_LENGTH) {
            errors.push({
                field: 'name',
                message: `Name must not exceed ${UserValidationRules.MAX_NAME_LENGTH} characters`
            });
        }
        
        // Email validation
        if (!this.email || !this.isValidEmail(this.email)) {
            errors.push({
                field: 'email',
                message: 'Valid email address is required'
            });
        }
        
        // Age validation
        if (this.age < UserValidationRules.MIN_AGE || this.age > UserValidationRules.MAX_AGE) {
            errors.push({
                field: 'age',
                message: `Age must be between ${UserValidationRules.MIN_AGE} and ${UserValidationRules.MAX_AGE}`
            });
        }
        
        return errors;
    }

    /**
     * Checks if user data is valid
     * @returns true if no validation errors
     */
    isValid(): boolean {
        return this.validate().length === 0;
    }

    // Private helper methods
    private updateTimestamp(): void {
        this.updatedAt = new Date();
    }

    private validateAndNormalizeName(name: string): string {
        return name.trim();
    }

    private validateAndNormalizeEmail(email: string): string {
        return email.toLowerCase().trim();
    }

    private validateAndNormalizeAge(age: number): number {
        return Math.round(age);
    }

    private isValidEmail(email: string): boolean {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    }
}

// Type definitions for better clarity
export interface UserJSON {
    id?: number;
    name: string;
    email: string;
    age: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface UserJSONInput {
    id?: number;
    name: string;
    email: string;
    age: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface ValidationError {
    field: string;
    message: string;
}

// Business validation rules
const UserValidationRules = {
    MIN_NAME_LENGTH: 2,
    MAX_NAME_LENGTH: 100,
    MIN_AGE: 0,
    MAX_AGE: 150
} as const;
