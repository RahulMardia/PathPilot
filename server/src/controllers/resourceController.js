import {
  listResources,
  getResourceById,
  createResource,
} from '../services/resourceService.js';

export async function list(req, res) {
  const result = await listResources({
    userId: req.userId,
    ...req.validated.query,
  });

  res.status(200).json(result);
}

export async function getById(req, res) {
  const resource = await getResourceById({
    userId: req.userId,
    resourceId: req.validated.params.id,
  });

  res.status(200).json({ data: resource });
}

export async function create(req, res) {
  const resource = await createResource({
    userId: req.userId,
    payload: req.validated.body,
  });

  res.status(201).json({ data: resource });
}
