import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Store } from '../config/store';
import { AppError } from '../app';
import { AuthPayload, User, UserRole } from '../types';

export interface RegisterInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

export interface LoginInput {
  email?: string;
  password?: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'password_hash'>;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_key';
const SALT_ROUNDS = 10;

export class AuthService {
  constructor(private readonly db: Store) {}

  /**
   * Registers a new user, hashes their password, and returns a signed JWT.
   */
  public async register(input: RegisterInput): Promise<AuthResponse> {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password;
    const role: UserRole = !process.env.VERCEL && input.role === 'admin' ? 'admin' : 'user';

    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required', 400);
    }

    if (!email.includes('@')) {
      throw new AppError('Please provide a valid email address', 400);
    }

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400);
    }

    const existing = await this.db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email) as { id: number } | undefined;

    if (existing) {
      throw new AppError('Email is already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const createdAt = new Date().toISOString();

    const result = await this.db
      .prepare(
        'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(name, email, passwordHash, role, createdAt);

    const user: Omit<User, 'password_hash'> = {
      id: Number(result.lastInsertRowid),
      name,
      email,
      role,
      created_at: createdAt,
    };

    return {
      token: this.signToken(user),
      user,
    };
  }

  /**
   * Authenticates an existing user and returns a signed JWT.
   */
  public async login(input: LoginInput): Promise<AuthResponse> {
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const userRecord = await this.db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as User | undefined;

    if (!userRecord) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const { password_hash: _, ...user } = userRecord;
    return {
      token: this.signToken(user),
      user,
    };
  }

  private signToken(user: Omit<User, 'password_hash'>): string {
    const payload: AuthPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
  }
}
