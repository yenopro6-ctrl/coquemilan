// Couche base de données : SQLite via sql.js (WebAssembly, aucun module natif).
// Le fichier de base est rechargé au démarrage et réécrit après chaque écriture.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import initSqlJs from 'sql.js';
import { courses } from './content.js';

const here = dirname(fileURLToPath(import.meta.url));
const SQL_DIST = resolve(here, '..', 'node_modules', 'sql.js', 'dist');

let SQL = null;
let db = null;
let dbPath = null;
let persistEnabled = true;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT '',
  avatar_color TEXT NOT NULL DEFAULT 'indigo',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  level TEXT NOT NULL,
  accent TEXT NOT NULL,
  monogram TEXT NOT NULL,
  duration INTEGER NOT NULL,
  is_premium INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  outcomes TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  duration INTEGER NOT NULL,
  is_preview INTEGER NOT NULL DEFAULT 0,
  blocks TEXT NOT NULL,
  quiz TEXT,
  position INTEGER NOT NULL,
  UNIQUE(course_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons(course_id);

CREATE TABLE IF NOT EXISTS enrollments (
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON quiz_attempts(user_id);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan TEXT NOT NULL,
  cycle TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ends_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_subs_user ON subscriptions(user_id);
`;

export async function initDb({ path, seed = true, persist = true } = {}) {
  if (!SQL) {
    SQL = await initSqlJs({ locateFile: (file) => join(SQL_DIST, file) });
  }
  persistEnabled = persist;
  dbPath = path ? resolve(path) : resolve(process.cwd(), 'data', 'nox-academy.sqlite');

  if (dbPath !== ':memory:' && existsSync(dbPath)) {
    db = new SQL.Database(new Uint8Array(readFileSync(dbPath)));
  } else {
    db = new SQL.Database();
  }

  db.exec(SCHEMA);
  if (seed) seedCourses();
  persistNow();
  return { db, path: dbPath };
}

export function persistNow() {
  if (!persistEnabled || !db || dbPath === ':memory:') return;
  mkdirSync(dirname(dbPath), { recursive: true });
  writeFileSync(dbPath, Buffer.from(db.export()));
}

function maybePersist(write) {
  if (write) persistNow();
}

export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  const rows = [];
  try {
    stmt.bind(params);
    while (stmt.step()) rows.push(stmt.getAsObject());
  } finally {
    stmt.free();
  }
  return rows;
}

export function get(sql, params = []) {
  const rows = all(sql, params);
  return rows[0];
}

export function run(sql, params = [], { write = true } = {}) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    stmt.step();
  } finally {
    stmt.free();
  }
  const changes = db.getRowsModified();
  maybePersist(write);
  return { changes };
}

export function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    persistNow();
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function seedCourses() {
  const { total } = get('SELECT COUNT(*) AS total FROM courses');
  if (total > 0) return;

  courses.forEach((course, courseIndex) => {
    const courseId = randomUUID();
    run(
      `INSERT INTO courses (id, slug, title, category, level, accent, monogram, duration, is_premium, summary, description, outcomes, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        course.slug,
        course.title,
        course.category,
        course.level,
        course.accent,
        course.monogram,
        course.duration,
        course.isPremium ? 1 : 0,
        course.summary,
        course.description,
        JSON.stringify(course.outcomes),
        courseIndex,
      ],
      { write: false },
    );

    course.lessons.forEach((lesson, lessonIndex) => {
      run(
        `INSERT INTO lessons (id, course_id, slug, title, duration, is_preview, blocks, quiz, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          randomUUID(),
          courseId,
          lesson.slug,
          lesson.title,
          lesson.duration,
          lesson.isPreview ? 1 : 0,
          JSON.stringify(lesson.blocks),
          lesson.quiz ? JSON.stringify(lesson.quiz) : null,
          lessonIndex,
        ],
        { write: false },
      );
    });
  });
}

export { randomUUID };
