// Tests d'intégration de l'API NOX ACADEMY (node:test, base SQLite en mémoire).
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { initDb } from '../server/db.js';
import { createApp } from '../server/index.js';

let server;
let baseUrl;

/* -------------------------------------------------------------------------- */
/* Client HTTP minimal avec gestion des cookies                              */
/* -------------------------------------------------------------------------- */

function makeClient() {
  let cookie = '';

  async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body ? { 'content-type': 'application/json' } : {}),
        ...(cookie ? { cookie } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const raw of setCookies) {
      const [pair] = raw.split(';');
      const [name] = pair.split('=');
      if (name === 'nox_session') {
        cookie = pair.includes('=') && pair.split('=')[1] ? pair : '';
      }
    }

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: res.status, data, headers: res.headers };
  }

  return {
    get: (path) => request(path),
    post: (path, body) => request(path, { method: 'POST', body }),
    patch: (path, body) => request(path, { method: 'PATCH', body }),
    reset() {
      cookie = '';
    },
  };
}

const user = {
  name: 'Amina Diallo',
  email: 'amina@nox.academy',
  password: 'MotDePasse123',
};

before(async () => {
  await initDb({ path: ':memory:', persist: false });
  const app = createApp();
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server?.close();
});

/* -------------------------------------------------------------------------- */

describe('Catalogue public', () => {
  it('sert les parcours seedés (Python, HTML, CSS, JS, Roblox, Unreal, design, 3D)', async () => {
    const client = makeClient();
    const { status, data } = await client.get('/api/courses');
    assert.equal(status, 200);
    assert.ok(Array.isArray(data.courses));
    assert.ok(data.courses.length >= 6, 'au moins 6 cours attendus');

    const titles = data.courses.map((course) => `${course.title} ${course.category}`).join(' | ');
    for (const keyword of ['Python', 'HTML', 'CSS', 'JavaScript', 'Roblox', 'Unreal', '3D']) {
      assert.match(titles, new RegExp(keyword, 'i'), `parcours ${keyword} manquant`);
    }

    const free = data.courses.filter((course) => !course.isPremium);
    const premium = data.courses.filter((course) => course.isPremium);
    assert.ok(free.length >= 1, 'au moins un cours gratuit');
    assert.ok(premium.length >= 1, 'au moins un cours premium');

    for (const course of data.courses) {
      assert.ok(course.lessonsCount > 0, `leçons manquantes pour ${course.slug}`);
      assert.ok(Array.isArray(course.outcomes));
    }
  });

  it('renvoie 404 pour un cours inconnu', async () => {
    const client = makeClient();
    const { status } = await client.get('/api/courses/cours-inexistant');
    assert.equal(status, 404);
  });

  it('expose le détail d’un cours avec son programme', async () => {
    const client = makeClient();
    const list = await client.get('/api/courses');
    const slug = list.data.courses[0].slug;
    const { status, data } = await client.get(`/api/courses/${slug}`);
    assert.equal(status, 200);
    assert.equal(data.course.slug, slug);
    assert.ok(data.course.lessons.length >= 2);
    assert.equal(data.course.enrolled, false);
  });
});

describe('Inscription et connexion', () => {
  it('refuse une inscription invalide', async () => {
    const client = makeClient();
    const { status, data } = await client.post('/api/auth/register', {
      name: 'A',
      email: 'pas-un-email',
      password: 'court',
    });
    assert.equal(status, 422);
    assert.ok(data.fields.email);
    assert.ok(data.fields.password);
  });

  it('crée un compte, ouvre une session et renvoie le profil', async () => {
    const client = makeClient();
    const { status, data } = await client.post('/api/auth/register', user);
    assert.equal(status, 201);
    assert.equal(data.user.email, user.email);
    assert.equal(data.user.name, user.name);
    assert.equal(data.subscription.premium, false);
    assert.equal(data.subscription.active, null);

    const me = await client.get('/api/auth/me');
    assert.equal(me.status, 200);
    assert.equal(me.data.user.email, user.email);
    assert.equal(me.data.user.password_hash, undefined, 'aucun hash ne doit fuiter');
  });

  it('refuse un e-mail déjà utilisé', async () => {
    const client = makeClient();
    const { status } = await client.post('/api/auth/register', {
      ...user,
      email: user.email.toUpperCase(),
    });
    assert.equal(status, 409);
  });

  it('refuse un mauvais mot de passe puis accepte le bon', async () => {
    const client = makeClient();
    const bad = await client.post('/api/auth/login', { email: user.email, password: 'MauvaisPass1' });
    assert.equal(bad.status, 401);

    const good = await client.post('/api/auth/login', { email: user.email, password: user.password });
    assert.equal(good.status, 200);
    assert.equal(good.data.user.email, user.email);
  });

  it('protège les routes membres sans session', async () => {
    const client = makeClient();
    for (const path of ['/api/me/dashboard', '/api/me/progress']) {
      const { status } = await client.get(path);
      assert.equal(status, 401, `${path} devrait exiger une session`);
    }
  });

  it('ferme la session à la déconnexion', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: user.password });
    const out = await client.post('/api/auth/logout');
    assert.equal(out.status, 200);
    const me = await client.get('/api/auth/me');
    assert.equal(me.data.user, null);
  });
});

describe('Cours gratuits, progression et quiz', () => {
  it('inscrit l’utilisateur à un cours gratuit puis enregistre la progression', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: user.password });

    const catalog = await client.get('/api/courses');
    const free = catalog.data.courses.find((course) => !course.isPremium);
    assert.ok(free, 'un cours gratuit est nécessaire');

    const enroll = await client.post(`/api/courses/${free.slug}/enroll`);
    assert.equal(enroll.status, 200);

    const detail = await client.get(`/api/courses/${free.slug}`);
    const lesson = detail.data.course.lessons[0];
    assert.equal(lesson.locked, false);

    const content = await client.get(`/api/courses/${free.slug}/lessons/${lesson.slug}`);
    assert.equal(content.status, 200);
    assert.ok(content.data.lesson.blocks.length >= 2, 'contenu pédagogique attendu');

    const done = await client.post(`/api/lessons/${lesson.id}/progress`, { completed: true });
    assert.equal(done.status, 200);
    assert.equal(done.data.completed, true);
    assert.ok(done.data.course.progress > 0);

    const dashboard = await client.get('/api/me/dashboard');
    assert.equal(dashboard.status, 200);
    assert.ok(dashboard.data.stats.coursesStarted >= 1);
    assert.ok(dashboard.data.stats.lessonsCompleted >= 1);
    assert.ok(dashboard.data.continueLearning.length >= 1);
  });

  it('note un quiz et corrige les réponses', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: user.password });

    const catalog = await client.get('/api/courses');
    let target = null;
    for (const course of catalog.data.courses.filter((item) => !item.isPremium)) {
      const detail = await client.get(`/api/courses/${course.slug}`);
      const withQuiz = detail.data.course.lessons.find((lesson) => lesson.hasQuiz && !lesson.locked);
      if (withQuiz) {
        target = { course, lesson: withQuiz };
        break;
      }
    }
    assert.ok(target, 'au moins une leçon gratuite doit proposer un quiz');

    const content = await client.get(`/api/courses/${target.course.slug}/lessons/${target.lesson.slug}`);
    assert.ok(content.data.lesson.quiz.questions.length >= 1);
    const questions = content.data.lesson.quiz.questions;
    assert.equal(questions[0].answer, undefined, 'les réponses ne doivent pas être exposées');

    const partial = await client.post(`/api/lessons/${target.lesson.id}/quiz`, { answers: [] });
    assert.equal(partial.status, 422);

    const answers = questions.map(() => 0);
    const graded = await client.post(`/api/lessons/${target.lesson.id}/quiz`, { answers });
    assert.equal(graded.status, 200);
    assert.equal(graded.data.total, questions.length);
    assert.equal(graded.data.corrections.length, questions.length);
    assert.equal(graded.data.passed, graded.data.score / graded.data.total >= 0.7);
  });
});

describe('Premium', () => {
  it('verrouille les leçons premium puis les ouvre avec l’essai', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: user.password });

    const catalog = await client.get('/api/courses');
    const premiumCourse = catalog.data.courses.find((course) => course.isPremium);
    assert.ok(premiumCourse, 'un cours premium est nécessaire');

    const detail = await client.get(`/api/courses/${premiumCourse.slug}`);
    const lockedLesson = detail.data.course.lessons.find((lesson) => lesson.locked);
    assert.ok(lockedLesson, 'une leçon premium doit être verrouillée');

    const denied = await client.get(`/api/courses/${premiumCourse.slug}/lessons/${lockedLesson.slug}`);
    assert.equal(denied.status, 402);
    assert.equal(denied.data.premiumRequired, true);

    const enrollDenied = await client.post(`/api/courses/${premiumCourse.slug}/enroll`);
    assert.equal(enrollDenied.status, 402);

    const plans = await client.get('/api/premium/plans');
    assert.equal(plans.status, 200);
    assert.ok(plans.data.plans.length >= 2);

    const trial = await client.post('/api/premium/trial');
    assert.equal(trial.status, 201);
    assert.equal(trial.data.subscription.premium, true);
    assert.equal(trial.data.subscription.active.status, 'trial');
    assert.ok(trial.data.subscription.active.endsAt, 'date de fin de l’essai attendue');

    const allowed = await client.get(`/api/courses/${premiumCourse.slug}/lessons/${lockedLesson.slug}`);
    assert.equal(allowed.status, 200);
    assert.ok(allowed.data.lesson.blocks.length >= 2);

    const secondTrial = await client.post('/api/premium/trial');
    assert.equal(secondTrial.status, 409);
  });
});

describe('Profil', () => {
  it('met à jour le profil et valide les entrées', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: user.password });

    const invalid = await client.patch('/api/me/profile', { name: 'X' });
    assert.equal(invalid.status, 422);

    const updated = await client.patch('/api/me/profile', {
      name: 'Amina D.',
      bio: 'J’apprends Python et le design 3D.',
      goal: 'Créer un jeu Roblox',
      avatarColor: 'teal',
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.user.name, 'Amina D.');
    assert.equal(updated.data.user.avatarColor, 'teal');

    const me = await client.get('/api/auth/me');
    assert.equal(me.data.user.goal, 'Créer un jeu Roblox');
  });

  it('change le mot de passe et invalide l’ancien', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: user.password });

    const wrong = await client.post('/api/me/password', {
      currentPassword: 'FauxMotDePasse1',
      newPassword: 'NouveauPass123',
    });
    assert.equal(wrong.status, 403);

    const weak = await client.post('/api/me/password', {
      currentPassword: user.password,
      newPassword: 'court',
    });
    assert.equal(weak.status, 422);

    const ok = await client.post('/api/me/password', {
      currentPassword: user.password,
      newPassword: 'NouveauPass123',
    });
    assert.equal(ok.status, 200);

    const fresh = makeClient();
    const oldLogin = await fresh.post('/api/auth/login', { email: user.email, password: user.password });
    assert.equal(oldLogin.status, 401);
    const newLogin = await fresh.post('/api/auth/login', { email: user.email, password: 'NouveauPass123' });
    assert.equal(newLogin.status, 200);
  });
});

describe('Sécurité des entrées', () => {
  it('refuse une mutation d’origine étrangère (CSRF)', async () => {
    const client = makeClient();
    await client.post('/api/auth/login', { email: user.email, password: 'NouveauPass123' });
    const res = await fetch(`${baseUrl}/api/me/profile`, {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        origin: 'https://attaquant.example',
      },
      body: JSON.stringify({ name: 'Pirate' }),
    });
    assert.equal(res.status, 403);
    assert.match((await res.json()).error, /Origine/);
  });

  it('ne divulgue pas les réponses du quiz dans le contenu de la leçon', async () => {
    const client = makeClient();
    const catalog = await client.get('/api/courses');
    const free = catalog.data.courses.find((course) => !course.isPremium);
    const detail = await client.get(`/api/courses/${free.slug}`);
    const withQuiz = detail.data.course.lessons.find((lesson) => lesson.hasQuiz && !lesson.locked);
    if (!withQuiz) return;
    const content = await client.get(`/api/courses/${free.slug}/lessons/${withQuiz.slug}`);
    for (const question of content.data.lesson.quiz.questions) {
      assert.equal(question.answer, undefined);
      assert.equal(question.explanation, undefined);
    }
  });
});
