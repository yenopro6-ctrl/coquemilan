// API HTTP de NOX ACADEMY.
import { Router } from 'express';
import { all, get, run, randomUUID } from './db.js';
import {
  SESSION_COOKIE,
  activeSubscription,
  attachUser,
  cookieOptions,
  createSession,
  deleteExpiredSessions,
  deleteSession,
  hashPassword,
  isPremium,
  publicUser,
  requireAuth,
  subscriptionSummary,
  verifyPassword,
} from './auth.js';
import { premiumPlans } from './content.js';

export const api = Router();
api.use(attachUser);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const nowIso = () => new Date().toISOString();

function fail(res, status, message, extra = {}) {
  return res.status(status).json({ error: message, ...extra });
}

function parseJson(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function lessonRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    duration: row.duration,
    isPreview: Boolean(row.is_preview),
    position: row.position,
    hasQuiz: Boolean(row.quiz),
  };
}

function courseRow(row, userId) {
  const lessonsCount = row.lessons_count ?? 0;
  const completed = userId ? row.completed_count ?? 0 : 0;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    level: row.level,
    accent: row.accent,
    monogram: row.monogram,
    duration: row.total_minutes ?? row.duration,
    isPremium: Boolean(row.is_premium),
    summary: row.summary,
    description: row.description,
    outcomes: parseJson(row.outcomes, []),
    lessonsCount,
    completedLessons: completed,
    progress: lessonsCount ? Math.round((completed / lessonsCount) * 100) : 0,
    enrolled: Boolean(row.enrolled),
    accessible: !row.is_premium || isPremium(userId),
  };
}

const COURSE_SELECT = `
  SELECT c.*,
    (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lessons_count,
    (SELECT COALESCE(SUM(l.duration), 0) FROM lessons l WHERE l.course_id = c.id) AS total_minutes,
    (SELECT COUNT(*) FROM lesson_progress p
       JOIN lessons l2 ON l2.id = p.lesson_id
      WHERE l2.course_id = c.id AND p.user_id = ?) AS completed_count,
    (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id AND e.user_id = ?) AS enrolled
  FROM courses c
`;

function findCourse(slug, userId) {
  const row = get(`${COURSE_SELECT} WHERE c.slug = ?`, [userId ?? null, userId ?? null, slug]);
  return row ? courseRow(row, userId) : null;
}

function lessonsOf(courseId) {
  return all('SELECT * FROM lessons WHERE course_id = ? ORDER BY position', [courseId]);
}

function completedLessonIds(userId, courseId) {
  if (!userId) return new Set();
  const rows = all(
    `SELECT p.lesson_id FROM lesson_progress p
       JOIN lessons l ON l.id = p.lesson_id
      WHERE l.course_id = ? AND p.user_id = ?`,
    [courseId, userId],
  );
  return new Set(rows.map((row) => row.lesson_id));
}

function lessonAccess(course, lesson, userId) {
  if (!course.isPremium) return true;
  if (lesson.is_preview) return true;
  return isPremium(userId);
}

function courseWithLessons(course, userId) {
  const done = completedLessonIds(userId, course.id);
  const lessons = lessonsOf(course.id).map((lesson) => ({
    ...lessonRow(lesson),
    completed: done.has(lesson.id),
    locked: !lessonAccess(course, lessonRow(lesson), userId),
  }));
  const completed = lessons.filter((lesson) => lesson.completed).length;
  return {
    ...course,
    completedLessons: completed,
    progress: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
    lessons,
  };
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function validateRegistration({ name, email, password }) {
  const errors = {};
  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Indiquez un nom d’au moins 2 caractères.';
  }
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    errors.email = 'Adresse e-mail invalide.';
  }
  if (typeof password !== 'string' || password.length < 8) {
    errors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
  } else if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = 'Le mot de passe doit mélanger lettres et chiffres.';
  }
  return errors;
}

// Limitation simple des tentatives d'authentification (en mémoire).
const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 12;

function tooManyAttempts(key) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordAttempt(key) {
  const entry = attempts.get(key);
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    attempts.set(key, { first: Date.now(), count: 1 });
    return;
  }
  entry.count += 1;
}

function clearAttempts(key) {
  attempts.delete(key);
}

const attemptKey = (req, email) => `${req.ip || 'local'}:${String(email || '').toLowerCase()}`;

/* ------------------------------------------------------------------ */
/* Santé                                                               */
/* ------------------------------------------------------------------ */

api.get('/health', (_req, res) => {
  const { total } = get('SELECT COUNT(*) AS total FROM courses');
  const { users } = get('SELECT COUNT(*) AS users FROM users');
  res.json({ status: 'ok', courses: total, users, time: nowIso() });
});

/* ------------------------------------------------------------------ */
/* Authentification                                                    */
/* ------------------------------------------------------------------ */

api.get('/auth/me', (req, res) => {
  res.json({ user: publicUser(req.user), subscription: subscriptionSummary(req.user?.id) });
});

api.post('/auth/register', (req, res) => {
  const { name, email, password } = req.body ?? {};
  const key = attemptKey(req, email);
  if (tooManyAttempts(key)) {
    return fail(res, 429, 'Trop de tentatives. Réessayez dans quelques minutes.');
  }

  const errors = validateRegistration({ name, email, password });
  if (Object.keys(errors).length) {
    return fail(res, 422, 'Merci de corriger les champs indiqués.', { fields: errors });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = get('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
  if (existing) {
    recordAttempt(key);
    return fail(res, 409, 'Un compte existe déjà avec cette adresse e-mail.', {
      fields: { email: 'Cette adresse est déjà utilisée.' },
    });
  }

  const id = randomUUID();
  run(
    `INSERT INTO users (id, name, email, password_hash, bio, goal, avatar_color, created_at)
     VALUES (?, ?, ?, ?, '', '', 'indigo', ?)`,
    [id, name.trim().slice(0, 60), normalizedEmail, hashPassword(password), nowIso()],
  );

  const { token } = createSession(id, req.get('user-agent') || '');
  res.cookie(SESSION_COOKIE, token, cookieOptions());
  const user = get('SELECT * FROM users WHERE id = ?', [id]);
  clearAttempts(key);
  res.status(201).json({ user: publicUser(user), subscription: subscriptionSummary(id) });
});

api.post('/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const key = attemptKey(req, email);
  if (tooManyAttempts(key)) {
    return fail(res, 429, 'Trop de tentatives. Réessayez dans quelques minutes.');
  }
  if (typeof email !== 'string' || typeof password !== 'string') {
    return fail(res, 422, 'Adresse e-mail et mot de passe requis.');
  }

  const user = get('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
  if (!user || !verifyPassword(password, user.password_hash)) {
    recordAttempt(key);
    return fail(res, 401, 'E-mail ou mot de passe incorrect.');
  }

  deleteExpiredSessions();
  const { token } = createSession(user.id, req.get('user-agent') || '');
  res.cookie(SESSION_COOKIE, token, cookieOptions());
  clearAttempts(key);
  res.json({ user: publicUser(user), subscription: subscriptionSummary(user.id) });
});

api.post('/auth/logout', (req, res) => {
  deleteSession(req.sessionToken);
  res.clearCookie(SESSION_COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ ok: true });
});

/* ------------------------------------------------------------------ */
/* Profil                                                              */
/* ------------------------------------------------------------------ */

const AVATAR_COLORS = ['indigo', 'blue', 'violet', 'teal', 'rose', 'amber'];

api.patch('/me/profile', requireAuth, (req, res) => {
  const { name, bio, goal, avatarColor } = req.body ?? {};
  const fields = {};
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      return fail(res, 422, 'Le nom doit contenir au moins 2 caractères.', {
        fields: { name: 'Nom trop court.' },
      });
    }
    fields.name = name.trim().slice(0, 60);
  }
  if (bio !== undefined) {
    if (typeof bio !== 'string' || bio.length > 280) {
      return fail(res, 422, 'La bio est limitée à 280 caractères.', {
        fields: { bio: '280 caractères maximum.' },
      });
    }
    fields.bio = bio.trim();
  }
  if (goal !== undefined) {
    if (typeof goal !== 'string' || goal.length > 120) {
      return fail(res, 422, 'Objectif trop long (120 caractères maximum).');
    }
    fields.goal = goal.trim();
  }
  if (avatarColor !== undefined) {
    if (!AVATAR_COLORS.includes(avatarColor)) {
      return fail(res, 422, 'Couleur d’avatar inconnue.');
    }
    fields.avatarColor = avatarColor;
  }

  if (fields.name !== undefined) {
    run('UPDATE users SET name = ? WHERE id = ?', [fields.name, req.user.id]);
  }
  if (fields.bio !== undefined) {
    run('UPDATE users SET bio = ? WHERE id = ?', [fields.bio, req.user.id]);
  }
  if (fields.goal !== undefined) {
    run('UPDATE users SET goal = ? WHERE id = ?', [fields.goal, req.user.id]);
  }
  if (fields.avatarColor !== undefined) {
    run('UPDATE users SET avatar_color = ? WHERE id = ?', [fields.avatarColor, req.user.id]);
  }

  const user = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: publicUser(user) });
});

api.post('/me/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  const user = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!verifyPassword(String(currentPassword ?? ''), user.password_hash)) {
    return fail(res, 403, 'Mot de passe actuel incorrect.');
  }
  const errors = validateRegistration({ name: user.name, email: user.email, password: newPassword });
  if (errors.password) {
    return fail(res, 422, errors.password, { fields: { password: errors.password } });
  }
  run('UPDATE users SET password_hash = ? WHERE id = ?', [hashPassword(newPassword), user.id]);
  // Déconnecte les autres sessions après un changement de mot de passe.
  run('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?', [
    user.id,
    (req.sessionToken ? req.sessionToken : '').toString(),
  ]);
  res.json({ ok: true });
});

/* ------------------------------------------------------------------ */
/* Cours                                                              */
/* ------------------------------------------------------------------ */

api.get('/courses', (req, res) => {
  const { category, level, access, q } = req.query;
  const rows = all(`${COURSE_SELECT} ORDER BY c.position`, [req.user?.id ?? null, req.user?.id ?? null]);
  let list = rows.map((row) => courseRow(row, req.user?.id));

  if (category && category !== 'Tous') list = list.filter((c) => c.category === category);
  if (level) list = list.filter((c) => c.level === level);
  if (access === 'free') list = list.filter((c) => !c.isPremium);
  if (access === 'premium') list = list.filter((c) => c.isPremium);
  if (q) {
    const needle = String(q).toLowerCase();
    list = list.filter(
      (c) =>
        c.title.toLowerCase().includes(needle) ||
        c.summary.toLowerCase().includes(needle) ||
        c.category.toLowerCase().includes(needle),
    );
  }

  const categories = [...new Set(rows.map((row) => row.category))];
  res.json({ courses: list, categories, total: list.length });
});

api.get('/courses/:slug', (req, res) => {
  const course = findCourse(req.params.slug, req.user?.id);
  if (!course) return fail(res, 404, 'Cours introuvable.');
  const detailed = courseWithLessons(course, req.user?.id);
  const enrolled = req.user
    ? Boolean(get('SELECT 1 AS ok FROM enrollments WHERE user_id = ? AND course_id = ?', [req.user.id, course.id]))
    : false;
  res.json({ course: { ...detailed, enrolled } });
});

api.post('/courses/:slug/enroll', requireAuth, (req, res) => {
  const course = findCourse(req.params.slug, req.user.id);
  if (!course) return fail(res, 404, 'Cours introuvable.');
  if (course.isPremium && !isPremium(req.user.id)) {
    return fail(res, 402, 'Ce cours fait partie du programme Premium.', { premiumRequired: true });
  }
  run('INSERT OR IGNORE INTO enrollments (user_id, course_id, created_at) VALUES (?, ?, ?)', [
    req.user.id,
    course.id,
    nowIso(),
  ]);
  res.json({ ok: true, course: courseWithLessons(course, req.user.id) });
});

api.get('/courses/:slug/lessons/:lessonSlug', (req, res) => {
  const course = findCourse(req.params.slug, req.user?.id);
  if (!course) return fail(res, 404, 'Cours introuvable.');

  const row = get('SELECT * FROM lessons WHERE course_id = ? AND slug = ?', [
    course.id,
    req.params.lessonSlug,
  ]);
  if (!row) return fail(res, 404, 'Leçon introuvable.');

  const lesson = lessonRow(row);
  if (!lessonAccess(course, lesson, req.user?.id)) {
    return fail(res, 402, 'Cette leçon est réservée aux membres Premium.', {
      premiumRequired: true,
      course: { slug: course.slug, title: course.title },
    });
  }

  const quiz = parseJson(row.quiz, null);
  const publicQuiz = quiz
    ? {
        questions: quiz.questions.map((question, index) => ({
          index,
          prompt: question.prompt,
          options: question.options,
        })),
      }
    : null;

  const lessons = lessonsOf(course.id).map(lessonRow);
  const index = lessons.findIndex((item) => item.id === row.id);
  const completed = req.user
    ? Boolean(get('SELECT 1 AS ok FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', [req.user.id, row.id]))
    : false;
  const bestAttempt = req.user
    ? get(
        'SELECT score, total, created_at FROM quiz_attempts WHERE user_id = ? AND lesson_id = ? ORDER BY score DESC LIMIT 1',
        [req.user.id, row.id],
      )
    : null;

  res.json({
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      isPremium: course.isPremium,
      progress: course.progress,
      lessonsCount: course.lessonsCount,
    },
    lesson: {
      ...lesson,
      blocks: parseJson(row.blocks, []),
      completed,
      quiz: publicQuiz,
      bestAttempt: bestAttempt || null,
    },
    navigation: {
      previous: index > 0 ? lessons[index - 1] : null,
      next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null,
    },
    lessons,
  });
});

api.post('/lessons/:lessonId/progress', requireAuth, (req, res) => {
  const lesson = get('SELECT * FROM lessons WHERE id = ?', [req.params.lessonId]);
  if (!lesson) return fail(res, 404, 'Leçon introuvable.');
  const course = get('SELECT * FROM courses WHERE id = ?', [lesson.course_id]);
  const mappedCourse = courseRow(
    get(`${COURSE_SELECT} WHERE c.id = ?`, [req.user.id, req.user.id, course.id]),
    req.user.id,
  );
  if (!lessonAccess(mappedCourse, lessonRow(lesson), req.user.id)) {
    return fail(res, 402, 'Cette leçon est réservée aux membres Premium.', { premiumRequired: true });
  }

  const completed = req.body?.completed !== false;
  if (completed) {
    run('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, completed_at) VALUES (?, ?, ?)', [
      req.user.id,
      lesson.id,
      nowIso(),
    ]);
    run('INSERT OR IGNORE INTO enrollments (user_id, course_id, created_at) VALUES (?, ?, ?)', [
      req.user.id,
      lesson.course_id,
      nowIso(),
    ]);
  } else {
    run('DELETE FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', [req.user.id, lesson.id]);
  }

  const updated = courseWithLessons(findCourse(course.slug, req.user.id), req.user.id);
  res.json({
    ok: true,
    completed,
    course: {
      slug: updated.slug,
      progress: updated.progress,
      completedLessons: updated.completedLessons,
      lessonsCount: updated.lessonsCount,
    },
  });
});

api.post('/lessons/:lessonId/quiz', requireAuth, (req, res) => {
  const lesson = get('SELECT * FROM lessons WHERE id = ?', [req.params.lessonId]);
  if (!lesson) return fail(res, 404, 'Leçon introuvable.');
  const course = get('SELECT * FROM courses WHERE id = ?', [lesson.course_id]);
  const mappedCourse = courseRow(
    get(`${COURSE_SELECT} WHERE c.id = ?`, [req.user.id, req.user.id, course.id]),
    req.user.id,
  );
  if (!lessonAccess(mappedCourse, lessonRow(lesson), req.user.id)) {
    return fail(res, 402, 'Cette leçon est réservée aux membres Premium.', { premiumRequired: true });
  }

  const quiz = parseJson(lesson.quiz, null);
  if (!quiz) return fail(res, 400, 'Cette leçon ne contient pas de quiz.');

  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  if (answers.length !== quiz.questions.length) {
    return fail(res, 422, 'Répondez à toutes les questions avant de valider.');
  }

  const corrections = quiz.questions.map((question, index) => {
    const given = Number(answers[index]);
    const correct = given === question.answer;
    return {
      index,
      given: Number.isInteger(given) ? given : null,
      answer: question.answer,
      correct,
      explanation: question.explanation,
    };
  });
  const score = corrections.filter((item) => item.correct).length;
  const total = quiz.questions.length;
  const passed = score / total >= 0.7;

  run(
    'INSERT INTO quiz_attempts (id, user_id, lesson_id, score, total, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [randomUUID(), req.user.id, lesson.id, score, total, nowIso()],
  );

  if (passed) {
    run('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, completed_at) VALUES (?, ?, ?)', [
      req.user.id,
      lesson.id,
      nowIso(),
    ]);
    run('INSERT OR IGNORE INTO enrollments (user_id, course_id, created_at) VALUES (?, ?, ?)', [
      req.user.id,
      lesson.course_id,
      nowIso(),
    ]);
  }

  res.json({
    score,
    total,
    passed,
    corrections,
    course: {
      slug: course.slug,
      progress: courseWithLessons(findCourse(course.slug, req.user.id), req.user.id).progress,
    },
  });
});

/* ------------------------------------------------------------------ */
/* Espace membre                                                       */
/* ------------------------------------------------------------------ */

api.get('/me/dashboard', requireAuth, (req, res) => {
  const userId = req.user.id;
  const rows = all(`${COURSE_SELECT} ORDER BY c.position`, [userId, userId]);
  const courses = rows.map((row) => courseRow(row, userId));

  const started = courses.filter((course) => course.enrolled || course.completedLessons > 0);
  const finished = courses.filter(
    (course) => course.lessonsCount > 0 && course.completedLessons === course.lessonsCount,
  );

  const lessonsCompleted = courses.reduce((sum, course) => sum + course.completedLessons, 0);
  const minutes = all(
    `SELECT COALESCE(SUM(l.duration), 0) AS minutes
       FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id
      WHERE p.user_id = ?`,
    [userId],
  )[0]?.minutes ?? 0;

  const quizStats = get(
    'SELECT COUNT(*) AS attempts, COALESCE(SUM(score), 0) AS score, COALESCE(SUM(total), 0) AS total FROM quiz_attempts WHERE user_id = ?',
    [userId],
  );

  const continueLearning = started
    .filter((course) => course.progress < 100)
    .map((course) => {
      const lessons = lessonsOf(course.id);
      const done = completedLessonIds(userId, course.id);
      const next = lessons.find((lesson) => !done.has(lesson.id)) ?? lessons[0];
      return {
        slug: course.slug,
        title: course.title,
        category: course.category,
        accent: course.accent,
        monogram: course.monogram,
        progress: course.progress,
        isPremium: course.isPremium,
        nextLesson: next
          ? { slug: next.slug, title: next.title, duration: next.duration }
          : null,
      };
    })
    .slice(0, 3);

  const recommended = courses
    .filter((course) => !course.enrolled && course.completedLessons === 0)
    .slice(0, 3)
    .map(({ description, outcomes, ...rest }) => rest);

  res.json({
    user: publicUser(req.user),
    subscription: subscriptionSummary(userId),
    stats: {
      coursesStarted: started.length,
      coursesCompleted: finished.length,
      lessonsCompleted,
      minutesLearned: minutes,
      quizAttempts: quizStats?.attempts ?? 0,
      quizAccuracy: quizStats?.total
        ? Math.round((quizStats.score / quizStats.total) * 100)
        : null,
    },
    continueLearning,
    completedCourses: finished.map((course) => ({
      slug: course.slug,
      title: course.title,
      category: course.category,
      monogram: course.monogram,
      accent: course.accent,
    })),
    recommended,
  });
});

api.get('/me/progress', requireAuth, (req, res) => {
  const userId = req.user.id;
  const rows = all(`${COURSE_SELECT} ORDER BY c.position`, [userId, userId]);
  const courses = rows.map((row) => courseRow(row, userId));

  const details = courses.map((course) => {
    const lessons = lessonsOf(course.id);
    const done = completedLessonIds(userId, course.id);
    return {
      slug: course.slug,
      title: course.title,
      category: course.category,
      accent: course.accent,
      monogram: course.monogram,
      isPremium: course.isPremium,
      progress: course.progress,
      completedLessons: course.completedLessons,
      lessonsCount: course.lessonsCount,
      lessons: lessons.map((lesson) => ({
        slug: lesson.slug,
        title: lesson.title,
        duration: lesson.duration,
        completed: done.has(lesson.id),
        locked: !lessonAccess(course, lessonRow(lesson), userId),
      })),
    };
  });

  const attempts = all(
    `SELECT a.score, a.total, a.created_at, l.title AS lesson_title, c.title AS course_title, c.slug AS course_slug
       FROM quiz_attempts a
       JOIN lessons l ON l.id = a.lesson_id
       JOIN courses c ON c.id = l.course_id
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
      LIMIT 10`,
    [userId],
  );

  const active = details.filter((course) => course.completedLessons > 0 || course.progress > 0);
  const totals = details.reduce(
    (acc, course) => {
      acc.lessonsCompleted += course.completedLessons;
      acc.lessonsTotal += course.lessonsCount;
      return acc;
    },
    { lessonsCompleted: 0, lessonsTotal: 0 },
  );

  res.json({
    courses: details,
    active,
    attempts: attempts.map((row) => ({
      score: row.score,
      total: row.total,
      createdAt: row.created_at,
      lessonTitle: row.lesson_title,
      courseTitle: row.course_title,
      courseSlug: row.course_slug,
    })),
    totals: {
      ...totals,
      percent: totals.lessonsTotal
        ? Math.round((totals.lessonsCompleted / totals.lessonsTotal) * 100)
        : 0,
    },
  });
});

/* ------------------------------------------------------------------ */
/* Premium                                                             */
/* ------------------------------------------------------------------ */

api.get('/premium/plans', (req, res) => {
  res.json({ plans: premiumPlans, subscription: subscriptionSummary(req.user?.id) });
});

api.post('/premium/trial', requireAuth, (req, res) => {
  const existing = activeSubscription(req.user.id);
  if (existing) {
    return fail(res, 409, 'Votre accès Premium est déjà actif.');
  }
  const trialUsed = get(
    "SELECT id FROM subscriptions WHERE user_id = ? AND status = 'trial' LIMIT 1",
    [req.user.id],
  );
  if (trialUsed) {
    return fail(res, 409, 'Vous avez déjà utilisé votre essai gratuit.');
  }

  const start = new Date();
  const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
  run(
    `INSERT INTO subscriptions (id, user_id, plan, cycle, status, started_at, ends_at, created_at)
     VALUES (?, ?, 'essai', '7 jours', 'trial', ?, ?, ?)`,
    [randomUUID(), req.user.id, start.toISOString(), end.toISOString(), start.toISOString()],
  );
  res.status(201).json({
    ok: true,
    subscription: subscriptionSummary(req.user.id),
    message: 'Essai Premium activé pour 7 jours. Tous les cours sont déverrouillés.',
  });
});

api.post('/premium/request', requireAuth, (req, res) => {
  const { plan } = req.body ?? {};
  const chosen = premiumPlans.find((item) => item.id === plan);
  if (!chosen) return fail(res, 422, 'Formule inconnue.');

  if (activeSubscription(req.user.id)) {
    return fail(res, 409, 'Votre accès Premium est déjà actif.');
  }

  const pending = get(
    "SELECT id FROM subscriptions WHERE user_id = ? AND status = 'pending' LIMIT 1",
    [req.user.id],
  );
  if (pending) {
    run('UPDATE subscriptions SET plan = ?, cycle = ? WHERE id = ?', [chosen.id, chosen.cycle, pending.id]);
  } else {
    run(
      `INSERT INTO subscriptions (id, user_id, plan, cycle, status, started_at, ends_at, created_at)
       VALUES (?, ?, ?, ?, 'pending', ?, NULL, ?)`,
      [randomUUID(), req.user.id, chosen.id, chosen.cycle, nowIso(), nowIso()],
    );
  }

  res.status(201).json({
    ok: true,
    subscription: subscriptionSummary(req.user.id),
    message:
      'Demande enregistrée. Le paiement sécurisé arrive très bientôt : votre place est réservée et vous serez contacté par e-mail.',
  });
});

/* ------------------------------------------------------------------ */
/* Erreurs API                                                        */
/* ------------------------------------------------------------------ */

api.use((req, res) => fail(res, 404, `Route API inconnue : ${req.method} ${req.originalUrl}`));
