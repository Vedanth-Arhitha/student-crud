-- ============================================================
--  schema.sql — Run this once to set up your database
--  In DataGrip: open this file, select 'studentdb', press Ctrl+Enter
-- ============================================================

-- STUDENTS table
CREATE TABLE IF NOT EXISTS students (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) UNIQUE NOT NULL,
  age        INT CHECK (age > 0 AND age < 120),
  created_at TIMESTAMP DEFAULT NOW()
);

-- COURSES table
CREATE TABLE IF NOT EXISTS courses (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  description TEXT,
  credits     INT DEFAULT 3 CHECK (credits > 0)
);

-- ENROLLMENTS junction table (many-to-many)
CREATE TABLE IF NOT EXISTS enrollments (
  id          SERIAL PRIMARY KEY,
  student_id  INT REFERENCES students(id) ON DELETE CASCADE,
  course_id   INT REFERENCES courses(id)  ON DELETE CASCADE,
  grade       VARCHAR(2),               -- e.g. 'A', 'B+' — added for UPDATE demo
  enrolled_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- ---- SAMPLE DATA ----
INSERT INTO students (name, email, age) VALUES
  ('Aarav Sharma',  'aarav@example.com',  20),
  ('Priya Nair',    'priya@example.com',  22),
  ('Rohan Mehta',   'rohan@example.com',  21)
ON CONFLICT DO NOTHING;

INSERT INTO courses (title, description, credits) VALUES
  ('Introduction to Python',  'Basics of Python programming',         3),
  ('Data Structures',         'Arrays, trees, graphs and more',       4),
  ('Machine Learning Basics', 'Supervised and unsupervised learning', 4)
ON CONFLICT DO NOTHING;

INSERT INTO enrollments (student_id, course_id, grade) VALUES
  (1, 1, 'A'), (1, 3, 'B+'),
  (2, 2, 'A'), (2, 3, 'A'),
  (3, 1, 'B')
ON CONFLICT DO NOTHING;
