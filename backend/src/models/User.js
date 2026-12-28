import mongoose from 'mongoose';
import { LIMITS } from '../constants/index.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [LIMITS.NAME_MIN, `Name must be at least ${LIMITS.NAME_MIN} characters`],
      maxlength: [LIMITS.NAME_MAX, `Name must be at most ${LIMITS.NAME_MAX} characters`],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: [LIMITS.EMAIL_MAX, `Email must be at most ${LIMITS.EMAIL_MAX} characters`],
      unique: true,
      match: [EMAIL_PATTERN, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
