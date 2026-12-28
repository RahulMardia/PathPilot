import mongoose from 'mongoose';
import { PROGRESS_STATUSES } from '../constants/index.js';

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: [true, 'Resource ID is required'],
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: PROGRESS_STATUSES,
        message: `Status must be one of: ${PROGRESS_STATUSES.join(', ')}`,
      },
      default: 'pending',
    },
    completedAt: {
      type: Date,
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

// Prevent duplicate progress records for the same student and resource.
progressSchema.index({ userId: 1, resourceId: 1 }, { unique: true });
// Speed up recent completions and per-user summary lookups.
progressSchema.index({ userId: 1, status: 1, completedAt: -1 });

export const Progress = mongoose.model('Progress', progressSchema);
