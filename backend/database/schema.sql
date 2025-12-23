-- Digital Health Wallet Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Health Reports table
CREATE TABLE IF NOT EXISTS health_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    report_type TEXT NOT NULL, -- Blood Test, X-Ray, MRI, etc.
    report_date DATE NOT NULL,
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL, -- PDF, JPG, PNG
    vitals TEXT, -- JSON string of vitals data
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Vitals table (time-series data)
CREATE TABLE IF NOT EXISTS vitals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    vital_type TEXT NOT NULL, -- BP, Sugar, Heart Rate, etc.
    value TEXT NOT NULL, -- Can store complex values like "120/80"
    unit TEXT NOT NULL, -- mmHg, mg/dL, bpm, etc.
    recorded_date DATETIME NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Report Access Control table
CREATE TABLE IF NOT EXISTS report_access (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER NOT NULL,
    owner_id INTEGER NOT NULL,
    shared_with_email TEXT NOT NULL,
    shared_with_user_id INTEGER, -- NULL if user hasn't registered yet
    access_role TEXT DEFAULT 'viewer', -- owner, viewer
    granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES health_reports(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON health_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_date ON health_reports(report_date);
CREATE INDEX IF NOT EXISTS idx_vitals_user_id ON vitals(user_id);
CREATE INDEX IF NOT EXISTS idx_vitals_date ON vitals(recorded_date);
CREATE INDEX IF NOT EXISTS idx_access_report ON report_access(report_id);
CREATE INDEX IF NOT EXISTS idx_access_shared ON report_access(shared_with_user_id);
