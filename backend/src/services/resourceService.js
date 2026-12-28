import { Resource } from '../models/Resource.js';
import { Progress } from '../models/Progress.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/regex.js';

function attachProgress(resource, progress) {
  const { __v, ...rest } = resource;
  return {
    ...rest,
    status: progress?.status || 'pending',
    completedAt: progress?.status === 'completed' ? progress.completedAt : null,
  };
}

export async function listResources({ userId, search, domain, difficulty, page, limit }) {
  const filter = {};

  if (search) {
    filter.title = { $regex: escapeRegex(search), $options: 'i' };
  }
  if (domain) {
    filter.domain = domain;
  }
  if (difficulty) {
    filter.difficulty = difficulty;
  }

  const skip = (page - 1) * limit;

  const [total, resources] = await Promise.all([
    Resource.countDocuments(filter),
    Resource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
  ]);

  const resourceIds = resources.map((item) => item._id);
  const progressDocs =
    resourceIds.length > 0
      ? await Progress.find({
          userId,
          resourceId: { $in: resourceIds },
        }).lean()
      : [];

  const progressMap = new Map(
    progressDocs.map((doc) => [String(doc.resourceId), doc])
  );

  const data = resources.map((resource) =>
    attachProgress(resource, progressMap.get(String(resource._id)))
  );

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getResourceById({ userId, resourceId }) {
  const resource = await Resource.findById(resourceId).lean();
  if (!resource) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Resource not found');
  }

  const progress = await Progress.findOne({ userId, resourceId }).lean();
  return attachProgress(resource, progress);
}

export async function createResource({ userId, payload }) {
  const existing = await Resource.findOne({ url: payload.url });
  if (existing) {
    throw new AppError(409, 'DUPLICATE_URL', 'A resource with this URL already exists', [
      { field: 'url', message: 'A resource with this URL already exists' },
    ]);
  }

  const resource = await Resource.create({
    title: payload.title,
    description: payload.description,
    domain: payload.domain,
    difficulty: payload.difficulty,
    resourceType: payload.resourceType,
    url: payload.url,
    createdBy: userId,
  });

  return attachProgress(resource.toJSON(), null);
}
