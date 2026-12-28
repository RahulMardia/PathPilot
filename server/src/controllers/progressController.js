import { upsertProgress, getProgressSummary } from '../services/progressService.js';

export async function updateProgress(req, res) {
  const progress = await upsertProgress({
    userId: req.userId,
    resourceId: req.validated.params.id,
    status: req.validated.body.status,
  });

  res.status(200).json({ data: progress });
}

export async function summary(req, res) {
  const data = await getProgressSummary(req.userId);

  res.status(200).json({ data });
}
