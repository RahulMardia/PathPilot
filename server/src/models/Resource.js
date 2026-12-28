import mongoose from 'mongoose';
import {
  DOMAINS,
  DIFFICULTIES,
  RESOURCE_TYPES,
  LIMITS,
} from '../constants/index.js';

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [LIMITS.TITLE_MIN, `Title must be at least ${LIMITS.TITLE_MIN} characters`],
      maxlength: [LIMITS.TITLE_MAX, `Title must be at most ${LIMITS.TITLE_MAX} characters`],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [
        LIMITS.DESCRIPTION_MIN,
        `Description must be at least ${LIMITS.DESCRIPTION_MIN} characters`,
      ],
      maxlength: [
        LIMITS.DESCRIPTION_MAX,
        `Description must be at most ${LIMITS.DESCRIPTION_MAX} characters`,
      ],
    },
    domain: {
      type: String,
      required: [true, 'Domain is required'],
      enum: {
        values: DOMAINS,
        message: `Domain must be one of: ${DOMAINS.join(', ')}`,
      },
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty is required'],
      enum: {
        values: DIFFICULTIES,
        message: `Difficulty must be one of: ${DIFFICULTIES.join(', ')}`,
      },
    },
    resourceType: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: {
        values: RESOURCE_TYPES,
        message: `Resource type must be one of: ${RESOURCE_TYPES.join(', ')}`,
      },
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      maxlength: [LIMITS.URL_MAX, `URL must be at most ${LIMITS.URL_MAX} characters`],
      unique: true,
      validate: {
        validator: isHttpUrl,
        message: 'URL must start with http:// or https://',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

resourceSchema.index({ domain: 1, difficulty: 1 });
resourceSchema.index({ createdAt: -1 });

export const Resource = mongoose.model('Resource', resourceSchema);
