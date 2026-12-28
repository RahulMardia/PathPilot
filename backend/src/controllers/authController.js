import { registerUser, loginUser } from '../services/authService.js';
import { signAuthToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

export async function register(req, res) {
  const user = await registerUser(req.validated.body);
  const token = signAuthToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({ data: user });
}

export async function login(req, res) {
  const user = await loginUser(req.validated.body);
  const token = signAuthToken(user._id);
  setAuthCookie(res, token);

  res.status(200).json({ data: user });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(204).send();
}

export function me(req, res) {
  res.status(200).json({ data: req.user });
}
