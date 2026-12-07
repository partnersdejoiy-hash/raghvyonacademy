-- RAGHVYON Academy — MySQL/MariaDB schema for Hostinger. Applied on every server start (idempotent).
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  name VARCHAR(191) NOT NULL,
  role ENUM('student','parent','teacher','admin') NOT NULL DEFAULT 'student',
  google_sub VARCHAR(191) UNIQUE,
  avatar_url TEXT,
  grade VARCHAR(40),
  password_hash VARCHAR(255),
  must_reset TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(191) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  grade_level VARCHAR(80) NOT NULL DEFAULT 'All grades',
  duration VARCHAR(80) NOT NULL DEFAULT 'Flexible',
  fee VARCHAR(120) NOT NULL DEFAULT 'On consultation',
  highlights TEXT NOT NULL,
  syllabus TEXT NOT NULL,
  active TINYINT NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_user_id INT NOT NULL,
  course_id INT NOT NULL,
  enrolled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_enroll (student_user_id, course_id),
  FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS demo_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parent_name VARCHAR(120) NOT NULL,
  student_name VARCHAR(120) NOT NULL,
  student_grade VARCHAR(40),
  subject VARCHAR(80),
  preferred_date VARCHAR(20),
  preferred_time_slot VARCHAR(40),
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(191),
  status ENUM('pending','confirmed','completed') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  message TEXT,
  KEY idx_demos_created (created_at)
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS google_tokens (
  user_id INT PRIMARY KEY,
  refresh_token_enc TEXT NOT NULL,
  access_token TEXT,
  expires_at BIGINT NOT NULL DEFAULT 0,
  scopes TEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS parent_links (
  parent_user_id INT NOT NULL,
  student_user_id INT NOT NULL,
  PRIMARY KEY (parent_user_id, student_user_id),
  KEY idx_links_student (student_user_id),
  FOREIGN KEY (parent_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id VARCHAR(64) NOT NULL,
  course_name VARCHAR(191) NOT NULL DEFAULT '',
  student_email VARCHAR(191) NOT NULL,
  student_name VARCHAR(191) NOT NULL DEFAULT '',
  date DATE NOT NULL,
  status ENUM('present','absent','late','leave') NOT NULL,
  marked_by INT,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_att (course_id, student_email, date),
  KEY idx_att_student (student_email, date),
  FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE SET NULL
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_user_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  course_id VARCHAR(64),
  course_name VARCHAR(191),
  status ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  decided_by INT,
  decided_at DATETIME,
  parent_note TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (decided_by) REFERENCES users(id) ON DELETE SET NULL
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS role_permissions (
  role VARCHAR(20) PRIMARY KEY,
  perms TEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fee_invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_user_id INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  amount_paise BIGINT NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('due','paid') NOT NULL DEFAULT 'due',
  paid_at DATETIME,
  note VARCHAR(300),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_fees_student (student_user_id),
  FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS progress_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_user_id INT NOT NULL,
  author_id INT,
  body TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notes_student (student_user_id, created_at),
  FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS app_meta (
  k VARCHAR(64) PRIMARY KEY,
  v VARCHAR(255) NOT NULL
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(160) NOT NULL UNIQUE,
  grade TINYINT NOT NULL,
  subject VARCHAR(60) NOT NULL,
  book VARCHAR(160) NOT NULL,
  chapter SMALLINT NOT NULL DEFAULT 0,
  title VARCHAR(200) NOT NULL,
  body MEDIUMTEXT NOT NULL,
  published TINYINT NOT NULL DEFAULT 1,
  created_by INT,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_res_grade (grade, subject, book, chapter)
) DEFAULT CHARSET=utf8mb4;

-- Online learning (LMS): courses and test series sold or given free on the site.
CREATE TABLE IF NOT EXISTS lms_courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  kind ENUM('course','tests') NOT NULL DEFAULT 'course',
  title VARCHAR(160) NOT NULL,
  tagline VARCHAR(240) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  grade VARCHAR(40) NOT NULL DEFAULT '',
  subject VARCHAR(60) NOT NULL DEFAULT '',
  price_paise INT NOT NULL DEFAULT 0,
  mrp_paise INT NOT NULL DEFAULT 0,
  validity_days INT NOT NULL DEFAULT 365,
  cover_url VARCHAR(500),
  published TINYINT NOT NULL DEFAULT 0,
  sort INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lms_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  kind ENUM('video','note','test') NOT NULL,
  title VARCHAR(200) NOT NULL,
  video_url VARCHAR(500),
  body MEDIUMTEXT,
  duration_min INT NOT NULL DEFAULT 0,
  free_preview TINYINT NOT NULL DEFAULT 0,
  KEY idx_items_course (course_id, position),
  FOREIGN KEY (course_id) REFERENCES lms_courses(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lms_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_id INT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  prompt TEXT NOT NULL,
  options TEXT NOT NULL,
  answer TINYINT NOT NULL,
  explanation TEXT,
  KEY idx_q_item (item_id, position),
  FOREIGN KEY (item_id) REFERENCES lms_items(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lms_access (
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  source ENUM('paid','granted','free') NOT NULL,
  expires_at DATE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES lms_courses(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lms_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  amount_paise INT NOT NULL,
  status ENUM('created','paid') NOT NULL DEFAULT 'created',
  pay_link_id VARCHAR(80),
  pay_link_url VARCHAR(300),
  pay_ref VARCHAR(80),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at DATETIME,
  KEY idx_orders_link (pay_link_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES lms_courses(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lms_progress (
  user_id INT NOT NULL,
  item_id INT NOT NULL,
  done_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES lms_items(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lms_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  item_id INT NOT NULL,
  answers TEXT,
  score INT,
  total INT NOT NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submitted_at DATETIME,
  KEY idx_att_user (user_id, item_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES lms_items(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;
