export const DOMAINS = ['DSA', 'Web Development', 'AI/ML'];

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const RESOURCE_TYPES = [
  'Article',
  'Video',
  'Course',
  'Documentation',
  'Practice',
];

export const PROGRESS_STATUSES = ['pending', 'completed'];

export const LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 60,
  EMAIL_MAX: 254,
  PASSWORD_MIN: 8,
  PASSWORD_MAX_BYTES: 72, // bcrypt silently truncates passwords longer than 72 bytes
  TITLE_MIN: 3,
  TITLE_MAX: 120,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 1000,
  URL_MAX: 2048,
  SEARCH_MAX: 100,
  PAGE_DEFAULT: 1,
  LIMIT_DEFAULT: 12,
  LIMIT_MAX: 50,
  RECENT_COMPLETIONS_LIMIT: 5,
};

export const AUTH_COOKIE_NAME = 'token';
