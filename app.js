require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const multer = require('multer');
const fs = require('fs');
const db = require('./db');
const dayjs = require('dayjs');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change_this_secret';

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safe = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, safe);
  }
});
const upload = multer({ storage });

function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  res.redirect('/admin/login');
}

app.get('/', (req, res) => {
  const projects = db.prepare('SELECT id, title, description, image, link, tags, created_at FROM projects ORDER BY created_at DESC').all();
  res.render('index', { projects });
});

app.get('/project/:id', (req, res) => {
  const id = req.params.id;
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!project) return res.status(404).send('项目未找到');
  res.render('project', { project, dayjs });
});

app.get('/admin/login', (req, res) => {
  res.render('admin/login', { error: null });
});

app.post('/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    return res.redirect('/admin');
  }
  res.render('admin/login', { error: '密码错误' });
});

app.get('/admin/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.get('/admin', requireAuth, (req, res) => {
  const projects = db.prepare('SELECT id, title, created_at FROM projects ORDER BY created_at DESC').all();
  res.render('admin/dashboard', { projects });
});

app.get('/admin/projects/new', requireAuth, (req, res) => {
  res.render('admin/new', { project: {} , error: null});
});

app.post('/admin/projects/new', requireAuth, upload.single('image'), (req, res) => {
  const { title, description, link, tags } = req.body;
  let imagePath = req.body.image_url || null;
  if (req.file) imagePath = '/public/uploads/' + req.file.filename;
  try {
    db.prepare('INSERT INTO projects (title, description, image, link, tags) VALUES (?, ?, ?, ?, ?)')
      .run(title, description, imagePath, link, tags);
    res.redirect('/admin');
  } catch (e) {
    res.render('admin/new', { project: req.body, error: '保存失败' });
  }
});

app.get('/admin/projects/:id/edit', requireAuth, (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.redirect('/admin');
  res.render('admin/edit', { project, error: null });
});

app.post('/admin/projects/:id/edit', requireAuth, upload.single('image'), (req, res) => {
  const id = req.params.id;
  const { title, description, link, tags } = req.body;
  let imagePath = req.body.image_url || null;

  const project = db.prepare('SELECT image FROM projects WHERE id = ?').get(id);
  if (req.file) imagePath = '/public/uploads/' + req.file.filename;
  else imagePath = project.image;

  try {
    db.prepare('UPDATE projects SET title = ?, description = ?, image = ?, link = ?, tags = ? WHERE id = ?')
      .run(title, description, imagePath, link, tags, id);
    res.redirect('/admin');
  } catch (e) {
    res.render('admin/edit', { project: { id, title, description, link, tags, image: imagePath }, error: '更新失败' });
  }
});

app.post('/admin/projects/:id/delete', requireAuth, (req, res) => {
  const id = req.params.id;
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  res.redirect('/admin');
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
