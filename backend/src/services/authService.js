import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const BCRYPT_COST = 12;
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists', [
      { field: 'email', message: 'This email is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const user = await User.create({
    name,
    email,
    passwordHash,
  });

  return user;
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  return user;
}
