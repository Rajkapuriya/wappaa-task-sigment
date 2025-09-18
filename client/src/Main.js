import { signal } from 'sigment';
import { api } from './lib/api.js';
import Footer from './components/Footer.js';

const [isAdmin, setIsAdmin] = signal(false);

async function checkSession() {
  try {
    const me = await api('/api/auth/me');
    setIsAdmin(!!me?.isAdmin);
    console.log("Hello me", me?.isAdmin);
  } catch (_e) {
    setIsAdmin(false);
    console.log("Hello me");

  }
}

function ArticleCard(item) {
  return article(
    h3(item.title),
    p(item.excerpt || (item.content || '').slice(0, 150) + '...'),
    small(new Date(item.createdAt).toLocaleDateString()),
    a({ href: `#/article/${item._id}` }, 'Read')
  );
}

const [articles, setArticles] = signal([]);
const [route, setRoute] = signal('');

function ArticlesPage() {
  const list = articles();
  return section(
    h1('Articles'),
    list.length === 0
      ? p('No articles found')
      : div({ class: 'grid' }, ...list.map((a) => ArticleCard(a))),
    () => isAdmin() && ArticleAdminPanel()
  );
}

async function mount() {
  try { console.log('Mount start'); } catch (_e) { }
  await checkSession();
  try {
    const res = await api('/api/articles');
    setArticles(res.data || []);
  } catch (e) { console.error('Fetch /api/articles failed', e); }
  render();
}

function ArticleAdminPanel() {
  const [title, setTitle] = signal('');
  const [content, setContent] = signal('');
  const [excerpt, setExcerpt] = signal('');

  async function createArticle(e) {
    e?.preventDefault?.();
    try {
      const created = await api('/api/articles', {
        method: 'POST',
        body: JSON.stringify({ title: title(), content: content(), excerpt: excerpt(), published: true }),
      });
      setArticles([created, ...articles()]);
      setTitle(''); setContent(''); setExcerpt('');
      await mount();
    } catch (err) { console.error(err); }
  }

  async function deleteArticle(id) {
    try {
      await api(`/api/articles/${id}`, { method: 'DELETE' });
      setArticles(articles().filter(a => a._id !== id));
      await mount();
    } catch (err) { console.error(err); }
  }

  return div(
    h2('Admin: Create Article'),
    form({ onSubmit: createArticle },
      input({ placeholder: 'Title', value: title, onchange: (e) => setTitle(e.target.value) }),
      textarea({ placeholder: 'Content', value: content, onchange: (e) => setContent(e.target.value) }),
      input({ placeholder: 'Excerpt', value: excerpt, onchange: (e) => setExcerpt(e.target.value) }),
      button({ type: 'submit' }, 'Create')
    ),
    h3('Delete Article'),
    ul(
      ...articles().map(a => li(
        a.title,
        button({ onClick: () => deleteArticle(a._id) }, 'Delete')
      ))
    ),
    h3('Session'),
    div(
      () => isAdmin()
        ? button({ class: 'link', onClick: async () => { await api('/api/auth/logout', { method: 'POST' }); await checkSession(); location.hash = '#/login'; render(); } }, 'Logout')
        : LoginForm()
    )
  );
}

function LoginForm() {
  const [username, setUsername] = signal('admin');
  const [password, setPassword] = signal('');
  async function login(e) {
    e?.preventDefault?.();
    try {
      await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ username: username(), password: password() }) });
      await checkSession();
      location.hash = '#/';
      render();
    } catch (err) { console.error(err); }
  }
  return form({ onSubmit: login },
    input({ placeholder: 'Username', value: username(), onInput: (e) => setUsername(e.target.value) }),
    input({ placeholder: 'Password', type: 'password', value: password(), onInput: (e) => setPassword(e.target.value) }),
    button({ type: 'submit' }, 'Login')
  );
}

function Header() {
  return header({ class: 'site-header' },
    nav(
      a({ href: '#/' }, 'Articles'),
      a({ href: '#/about' }, 'About'),
      span({ class: 'spacer' }),
      () => isAdmin()
        ? button({ class: 'link', onClick: async () => { await api('/api/auth/logout', { method: 'POST' }); await checkSession(); location.hash = '#/login'; render(); } }, 'Logout')
        : a({ href: '#/login' }, 'Admin Login')
    )
  );
}

function AboutPage() {
  return section(
    h1('About Me'),
    p('This demo shows a Sigment SPA with CRUD for articles.'),
    p('Built with Node.js, Express, MongoDB, and Sigment.')
  );
}

async function ArticleDetailPage(id) {
  let item = null;
  try { item = await api(`/api/articles/${id}`); }
  catch (e) { console.error(e); return section(h1('Not found')); }
  return section(
    a({ href: '#/' }, '← Back'),
    h1(item.title),
    small(new Date(item.createdAt).toLocaleString()),
    div({ class: 'article-content' }, item.content)
  );
}

async function Router() {
  const path = ((location.hash && location.hash.replace(/^#/, '')) || location.pathname || '/');
  if (path.startsWith('/article/')) {
    const id = path.split('/')[2];
    return await ArticleDetailPage(id);
  }
  if (path === '/about') return AboutPage();
  if (path === '/login') {
    return section(
      h1('Admin Login'),
      div({ class: 'login-page' }, LoginForm())
    );
  }
  return ArticlesPage();
}

async function render() {
  setRoute(location.hash || '/');
  const root = document.getElementById('app');
  root.innerHTML = '';
  const page = await Router();
  root.appendChild(div({ class: 'container' }, Header(), page, Footer()))
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(mount, 0);
} else {
  window.addEventListener('DOMContentLoaded', mount);
}
window.addEventListener('hashchange', render);
window.addEventListener('popstate', render);
