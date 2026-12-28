import { Resource } from '../models/Resource.js';
import { Progress } from '../models/Progress.js';
import { DOMAINS, DIFFICULTIES, LIMITS } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

export async function upsertProgress({ userId, resourceId, status }) {
  const resourceExists = await Resource.exists({ _id: resourceId });
  if (!resourceExists) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Resource not found');
  }

  if (status === 'pending') {
    return Progress.findOneAndUpdate(
      { userId, resourceId },
      { $set: { status: 'pending', completedAt: null } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }

  // Keep the original completedAt when marking an already-completed resource completed again.
  const existing = await Progress.findOne({ userId, resourceId });
  if (existing && existing.status === 'completed' && existing.completedAt) {
    return existing;
  }

  try {
    return await Progress.findOneAndUpdate(
      { userId, resourceId },
      { $set: { status: 'completed', completedAt: new Date() } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  } catch (err) {
    // Handle concurrent first-time insert hitting the unique { userId, resourceId } index.
    if (err.code === 11000) {
      return Progress.findOne({ userId, resourceId });
    }
    throw err;
  }
}

export async function getProgressSummary(userId) {
  const [resources, completedDocs] = await Promise.all([
    Resource.find({}, 'title domain difficulty resourceType url').lean(),
    Progress.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .lean(),
  ]);

  const resourceById = new Map(
    resources.map((resource) => [String(resource._id), resource])
  );

  const completedIds = new Set(
    completedDocs
      .map((doc) => String(doc.resourceId))
      .filter((id) => resourceById.has(id))
  );

  const byDomain = Object.fromEntries(
    DOMAINS.map((domain) => [domain, { completed: 0, total: 0 }])
  );
  const byDifficulty = Object.fromEntries(
    DIFFICULTIES.map((difficulty) => [difficulty, { completed: 0, total: 0 }])
  );

  for (const resource of resources) {
    const isCompleted = completedIds.has(String(resource._id));

    if (byDomain[resource.domain]) {
      byDomain[resource.domain].total += 1;
      if (isCompleted) byDomain[resource.domain].completed += 1;
    }

    if (byDifficulty[resource.difficulty]) {
      byDifficulty[resource.difficulty].total += 1;
      if (isCompleted) byDifficulty[resource.difficulty].completed += 1;
    }
  }

  const recentlyCompleted = [];
  for (const doc of completedDocs) {
    if (recentlyCompleted.length >= LIMITS.RECENT_COMPLETIONS_LIMIT) break;
    const resource = resourceById.get(String(doc.resourceId));
    if (!resource) continue;

    recentlyCompleted.push({
      _id: resource._id,
      title: resource.title,
      domain: resource.domain,
      difficulty: resource.difficulty,
      resourceType: resource.resourceType,
      url: resource.url,
      completedAt: doc.completedAt,
    });
  }

  const total = resources.length;
  const completed = completedIds.size;

  return {
    total,
    completed,
    pending: total - completed,
    byDomain,
    byDifficulty,
    recentlyCompleted,
  };
}
