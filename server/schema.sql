-- KOMBINARA database schema (MySQL 8 / MariaDB 10.5+)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  name VARCHAR(120) NOT NULL,
  role ENUM('student','teacher') NOT NULL DEFAULT 'student',
  nis VARCHAR(30) NULL,
  class_name VARCHAR(20) NOT NULL DEFAULT 'XII-7',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kgroups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

-- Anggota & peran kelompok per pertemuan (kelompok dapat disusun ulang dan peran digilir di Pertemuan 2)
CREATE TABLE IF NOT EXISTS group_members (
  meeting_no TINYINT NOT NULL,
  user_id INT NOT NULL,
  group_id INT NOT NULL,
  role VARCHAR(30) NULL,
  PRIMARY KEY (meeting_no, user_id),
  INDEX (group_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES kgroups(id) ON DELETE CASCADE
);

-- Status presentasi kelas (kolom phase dipertahankan demi kompatibilitas; kendali utama ada di activity_state)
CREATE TABLE IF NOT EXISTS class_state (
  meeting_no TINYINT PRIMARY KEY,
  phase TINYINT NOT NULL DEFAULT -1,
  presenting_group_id INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Kendali manual guru: status tiap aktivitas per pertemuan (locked | active | completed)
CREATE TABLE IF NOT EXISTS activity_state (
  meeting_no TINYINT NOT NULL,
  slug VARCHAR(20) NOT NULL,
  status ENUM('locked','active','completed') NOT NULL DEFAULT 'locked',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (meeting_no, slug)
);

-- Semua jawaban siswa. owner_key = 'u:<user_id>' (individu) atau 'g:<group_id>' (kelompok)
CREATE TABLE IF NOT EXISTS submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_no TINYINT NOT NULL,
  kind VARCHAR(20) NOT NULL,
  owner_key VARCHAR(20) NOT NULL,
  user_id INT NULL,
  group_id INT NULL,
  data LONGTEXT NOT NULL,
  photo MEDIUMTEXT NULL,
  status ENUM('in_progress','saved','submitted','reviewed') NOT NULL DEFAULT 'saved',
  version INT NOT NULL DEFAULT 1,
  auto_score DECIMAL(6,2) NULL,
  updated_by INT NULL,
  submitted_at DATETIME NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_owner (meeting_no, kind, owner_key),
  INDEX (kind), INDEX (group_id), INDEX (user_id)
);

-- Penilaian guru (rubrik) : lkpd_k, lkpd_i, presentation, collab
CREATE TABLE IF NOT EXISTS scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_no TINYINT NOT NULL,
  kind VARCHAR(20) NOT NULL,
  target_key VARCHAR(20) NOT NULL,
  data LONGTEXT NOT NULL,
  value DECIMAL(6,2) NULL,
  feedback TEXT NULL,
  scored_by INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_score (meeting_no, kind, target_key)
);

CREATE TABLE IF NOT EXISTS hint_openings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_no TINYINT NOT NULL,
  group_id INT NOT NULL,
  user_id INT NOT NULL,
  code VARCHAR(5) NOT NULL,
  opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_hint (meeting_no, group_id, code)
);

CREATE TABLE IF NOT EXISTS presentations (
  meeting_no TINYINT NOT NULL,
  group_id INT NOT NULL,
  order_no INT NOT NULL DEFAULT 0,
  status ENUM('queued','presenting','done') NOT NULL DEFAULT 'queued',
  PRIMARY KEY (meeting_no, group_id),
  FOREIGN KEY (group_id) REFERENCES kgroups(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_no TINYINT NOT NULL,
  target_group_id INT NOT NULL,
  from_group_id INT NULL,
  user_id INT NOT NULL,
  stance VARCHAR(20) NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (meeting_no, target_group_id)
);

CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  text TEXT NOT NULL,
  author_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Kartu tantangan T1–T3 (isi ditulis guru; tidak dinilai dan tidak diujikan)
CREATE TABLE IF NOT EXISTS challenges (
  code VARCHAR(5) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  text TEXT NULL
);
