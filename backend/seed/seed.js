import bcrypt from 'bcrypt';
import { env } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Resource } from '../src/models/Resource.js';
import { LIMITS } from '../src/constants/index.js';

const BCRYPT_COST = 12;
const DEMO_USER = {
  name: 'Demo Student',
  email: 'demo@pathpilot.dev',
};

const SEED_RESOURCES = [
  // DSA (5)
  {
    title: 'NeetCode Roadmap for DSA',
    description:
      'Structured visual roadmap organizing core data structures and algorithm patterns from arrays to dynamic programming.',
    domain: 'DSA',
    difficulty: 'Beginner',
    resourceType: 'Practice',
    url: 'https://neetcode.io/roadmap',
  },
  {
    title: 'VisuAlgo Algorithm Visualizations',
    description:
      'Interactive step-by-step animations for sorting, trees, heaps, graphs, and shortest path algorithms.',
    domain: 'DSA',
    difficulty: 'Beginner',
    resourceType: 'Practice',
    url: 'https://visualgo.net/en',
  },
  {
    title: 'MIT 6.006 Introduction to Algorithms',
    description:
      'Lecture videos and notes covering asymptotic complexity, trees, hashing, graphs, and dynamic programming.',
    domain: 'DSA',
    difficulty: 'Intermediate',
    resourceType: 'Course',
    url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
  },
  {
    title: 'CP-Algorithms Reference Guide',
    description:
      'In-depth articles explaining advanced graph algorithms, segment trees, string matching, and number theory.',
    domain: 'DSA',
    difficulty: 'Advanced',
    resourceType: 'Article',
    url: 'https://cp-algorithms.com/',
  },
  {
    title: 'LeetCode Top Interview 150',
    description:
      'Curated set of interview problems spanning sliding window, backtracking, graphs, and dynamic programming.',
    domain: 'DSA',
    difficulty: 'Intermediate',
    resourceType: 'Practice',
    url: 'https://leetcode.com/studyplan/top-interview-150/',
  },

  // Web Development (5)
  {
    title: 'MDN JavaScript Guide',
    description:
      'Official Mozilla guide covering JavaScript fundamentals, closures, promises, async/await, and modules.',
    domain: 'Web Development',
    difficulty: 'Beginner',
    resourceType: 'Documentation',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
  },
  {
    title: 'React Official Quick Start',
    description:
      'Hands-on official documentation teaching components, props, state, hooks, and thinking in React.',
    domain: 'Web Development',
    difficulty: 'Beginner',
    resourceType: 'Documentation',
    url: 'https://react.dev/learn',
  },
  {
    title: 'Full Stack Open',
    description:
      'Free university course covering modern React, Node.js, Express, REST APIs, MongoDB, testing, and deployment.',
    domain: 'Web Development',
    difficulty: 'Intermediate',
    resourceType: 'Course',
    url: 'https://fullstackopen.com/en/',
  },
  {
    title: 'Express.js Routing Documentation',
    description:
      'Official reference for Express middleware, modular routers, route handlers, and error handling.',
    domain: 'Web Development',
    difficulty: 'Intermediate',
    resourceType: 'Documentation',
    url: 'https://expressjs.com/en/guide/routing.html',
  },
  {
    title: 'web.dev Performance Patterns',
    description:
      'Practical engineering guides on Core Web Vitals, code splitting, caching, and browser rendering performance.',
    domain: 'Web Development',
    difficulty: 'Advanced',
    resourceType: 'Article',
    url: 'https://web.dev/learn/performance',
  },

  // AI/ML (5)
  {
    title: '3Blue1Brown Neural Networks Series',
    description:
      'Clear visual video explanations building intuition for perceptrons, gradient descent, and backpropagation.',
    domain: 'AI/ML',
    difficulty: 'Beginner',
    resourceType: 'Video',
    url: 'https://www.3blue1brown.com/topics/neural-networks',
  },
  {
    title: 'Google Machine Learning Crash Course',
    description:
      'Interactive introduction to regression, classification, loss functions, regularization, and generalization.',
    domain: 'AI/ML',
    difficulty: 'Beginner',
    resourceType: 'Course',
    url: 'https://developers.google.com/machine-learning/crash-course',
  },
  {
    title: 'scikit-learn User Guide',
    description:
      'Comprehensive documentation with examples for preprocessing, pipelines, cross-validation, and classical ML models.',
    domain: 'AI/ML',
    difficulty: 'Intermediate',
    resourceType: 'Documentation',
    url: 'https://scikit-learn.org/stable/user_guide.html',
  },
  {
    title: 'fast.ai Practical Deep Learning',
    description:
      'Top-down course focused on training image, text, and tabular deep learning models with PyTorch.',
    domain: 'AI/ML',
    difficulty: 'Intermediate',
    resourceType: 'Course',
    url: 'https://course.fast.ai/',
  },
  {
    title: 'PyTorch Official Tutorials',
    description:
      'Official guides covering tensors, autograd, custom neural network modules, distributed training, and transformers.',
    domain: 'AI/ML',
    difficulty: 'Advanced',
    resourceType: 'Documentation',
    url: 'https://pytorch.org/tutorials/',
  },
];

function getDemoPassword() {
  const password = process.env.SEED_DEMO_PASSWORD;

  if (!password) {
    throw new Error('Missing SEED_DEMO_PASSWORD environment variable in backend/.env');
  }
  if (password.length < LIMITS.PASSWORD_MIN) {
    throw new Error(
      `SEED_DEMO_PASSWORD must be at least ${LIMITS.PASSWORD_MIN} characters`
    );
  }
  if (Buffer.byteLength(password, 'utf8') > LIMITS.PASSWORD_MAX_BYTES) {
    throw new Error(
      `SEED_DEMO_PASSWORD must be at most ${LIMITS.PASSWORD_MAX_BYTES} bytes`
    );
  }

  return password;
}

async function seedDemoUser(demoPassword) {
  const passwordHash = await bcrypt.hash(demoPassword, BCRYPT_COST);

  const result = await User.updateOne(
    { email: DEMO_USER.email },
    {
      $setOnInsert: {
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        passwordHash,
      },
    },
    { upsert: true }
  );

  return result.upsertedCount > 0;
}

async function seedResources() {
  let inserted = 0;
  let existing = 0;

  for (const resource of SEED_RESOURCES) {
    const result = await Resource.updateOne(
      { url: resource.url },
      {
        $setOnInsert: {
          ...resource,
          createdBy: null,
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      existing += 1;
    }
  }

  return { inserted, existing };
}

async function runSeed() {
  const demoPassword = getDemoPassword();
  await connectDB(env.MONGODB_URI);

  const demoUserCreated = await seedDemoUser(demoPassword);
  const { inserted, existing } = await seedResources();

  console.log(
    `Demo student (${DEMO_USER.email}): ${demoUserCreated ? 'created' : 'already exists'}`
  );
  console.log(
    `Resources: ${inserted} inserted, ${existing} already existed (${SEED_RESOURCES.length} total in seed)`
  );
}

runSeed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
