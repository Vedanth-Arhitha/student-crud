// ============================================================
//  server.js — Express + PostgreSQL backend
//  Full CRUD: Create, Read, Update, Delete
//
//  CRUD maps to HTTP methods:
//    C → POST    (create a new record)
//    R → GET     (read / fetch records)
//    U → PUT     (update an existing record)
//    D → DELETE  (remove a record)
// ============================================================

require('dotenv').config();
// dotenv reads your .env file and puts all variables into process.env
// So DB_PASSWORD in .env becomes process.env.DB_PASSWORD in code
// This keeps secrets OUT of your source code

const express = require('express');
const { Pool } = require('pg');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 5000;

// ---- MIDDLEWARE ----
app.use(cors());
app.use(express.json());

// ---- DATABASE CONNECTION ----
const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

pool.connect((err, client, release) => {
  if (err) console.error('❌ DB connection failed:', err.message);
  else { console.log('✅ Connected to PostgreSQL'); release(); }
});


// ============================================================
//  STUDENTS — Full CRUD
// ============================================================

// ---- READ ALL ----
// GET /api/students
app.get('/api/students', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM students ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- READ ONE ----
// GET /api/students/3  → fetch student with id=3
app.get('/api/students/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM students WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- CREATE ----
// POST /api/students  body: { name, email, age }
app.post('/api/students', async (req, res) => {
  const { name, email, age } = req.body;

  // Server-side validation — never trust the frontend alone
  if (!name || !email || !age)
    return res.status(400).json({ error: 'name, email and age are required' });
  // 400 = "Bad Request" — the client sent invalid data

  try {
    const result = await pool.query(
      `INSERT INTO students (name, email, age)
       VALUES ($1, $2, $3)
       RETURNING *`,   
      [name, email, age]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // PostgreSQL error code 23505 = unique constraint violation
    if (err.code === '23505')
      return res.status(409).json({ error: 'Email already exists' });
      // 409 = "Conflict"
    res.status(500).json({ error: err.message });
  }
});

// ---- UPDATE ----
// PUT /api/students/3  body: { name, email, age }
app.put('/api/students/:id', async (req, res) => {
  const { name, email, age } = req.body;
  const { id } = req.params;

  if (!name || !email || !age)
    return res.status(400).json({ error: 'name, email and age are required' });

  try {
    const result = await pool.query(
      `UPDATE students
       SET name = $1, email = $2, age = $3
       WHERE id = $4
       RETURNING *`,
      [name, email, age, id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505')
      return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

// ---- DELETE ----
// DELETE /api/students/3
app.delete('/api/students/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM students WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Student not found' });
    res.json({ message: `Student ${req.params.id} deleted` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ============================================================
//  COURSES — Full CRUD
// ============================================================

// READ ALL
app.get('/api/courses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM courses ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ ONE
app.get('/api/courses/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM courses WHERE id = $1', [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Course not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE
app.post('/api/courses', async (req, res) => {
  const { title, description, credits } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  try {
    const result = await pool.query(
      `INSERT INTO courses (title, description, credits)
       VALUES ($1, $2, $3) RETURNING *`,
      [title, description || '', credits || 3]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
app.put('/api/courses/:id', async (req, res) => {
  const { title, description, credits } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  try {
    const result = await pool.query(
      `UPDATE courses SET title=$1, description=$2, credits=$3
       WHERE id=$4 RETURNING *`,
      [title, description || '', credits || 3, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Course not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete('/api/courses/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM courses WHERE id=$1 RETURNING id', [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Course not found' });
    res.json({ message: `Course ${req.params.id} deleted` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ============================================================
//  ENROLLMENTS — Create, Read, Update (grade), Delete
// ============================================================

// READ ALL (with joined names)
app.get('/api/enrollments', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        e.id,
        e.student_id,
        e.course_id,
        s.name  AS student_name,
        s.email AS student_email,
        c.title AS course_title,
        c.credits,
        e.grade,
        e.enrolled_at
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses  c ON e.course_id  = c.id
      ORDER BY e.enrolled_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE
app.post('/api/enrollments', async (req, res) => {
  const { student_id, course_id, grade } = req.body;
  if (!student_id || !course_id)
    return res.status(400).json({ error: 'student_id and course_id required' });
  try {
    const result = await pool.query(
      `INSERT INTO enrollments (student_id, course_id, grade)
       VALUES ($1, $2, $3) RETURNING *`,
      [student_id, course_id, grade || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505')
      return res.status(409).json({ error: 'Already enrolled' });
    res.status(500).json({ error: err.message });
  }
});

// UPDATE grade
// PUT /api/enrollments/5  body: { grade: 'A+' }
app.put('/api/enrollments/:id', async (req, res) => {
  const { grade } = req.body;
  try {
    const result = await pool.query(
      `UPDATE enrollments SET grade=$1 WHERE id=$2 RETURNING *`,
      [grade, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Enrollment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete('/api/enrollments/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM enrollments WHERE id=$1 RETURNING id', [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Enrollment not found' });
    res.json({ message: 'Enrollment removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---- START ----
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
