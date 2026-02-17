import sqlite3
import os
from datetime import datetime

DATABASE_PATH = 'naukri_users.db'

def init_db():
    """Initialize the database with required tables"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()

    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            full_name TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    ''')

    # User profiles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER UNIQUE NOT NULL,
            professional_title TEXT,
            location TEXT,
            bio TEXT,
            phone TEXT,
            profile_picture TEXT,
            skills TEXT,
            experience_years INTEGER,
            preferred_redirect TEXT DEFAULT 'dashboard',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')

    # Applications table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            job_id INTEGER NOT NULL,
            job_title TEXT NOT NULL,
            company TEXT NOT NULL,
            applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'applied',
            last_update TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')

    # Saved jobs table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS saved_jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            job_id INTEGER NOT NULL,
            company TEXT NOT NULL,
            job_title TEXT NOT NULL,
            saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')

    conn.commit()
    conn.close()
    print("✅ Database initialized successfully!")

def get_db_connection():
    """Get a database connection"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def user_exists(email):
    """Check if user exists"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
    result = cursor.fetchone()
    conn.close()
    return result is not None

def create_user(email, password, full_name, preferred_redirect='dashboard'):
    """Create a new user"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO users (email, password, full_name, created_at)
            VALUES (?, ?, ?, ?)
        ''', (email, password, full_name, datetime.now()))
        
        user_id = cursor.lastrowid
        
        # Create user profile
        cursor.execute('''
            INSERT INTO user_profiles (user_id, preferred_redirect)
            VALUES (?, ?)
        ''', (user_id, preferred_redirect))
        
        conn.commit()
        conn.close()
        return True, user_id
    except sqlite3.IntegrityError:
        conn.close()
        return False, "Email already exists"

def authenticate_user(email, password):
    """Authenticate user with email and password"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ? AND password = ?', (email, password))
    user = cursor.fetchone()
    
    if user:
        # Update last login
        cursor.execute('UPDATE users SET last_login = ? WHERE id = ?', (datetime.now(), user['id']))
        conn.commit()
    
    conn.close()
    return user

def get_user_profile(user_id):
    """Get user profile"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM user_profiles WHERE user_id = ?', (user_id,))
    profile = cursor.fetchone()
    conn.close()
    return profile

def update_user_profile(user_id, **kwargs):
    """Update user profile"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    columns = ', '.join([f"{k} = ?" for k in kwargs.keys()])
    values = list(kwargs.values()) + [user_id]
    
    cursor.execute(f'''
        UPDATE user_profiles 
        SET {columns}, updated_at = ?
        WHERE user_id = ?
    ''', values + [datetime.now(), user_id])
    
    conn.commit()
    conn.close()

def get_user_applications(user_id):
    """Get all user applications"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM applications WHERE user_id = ? ORDER BY applied_date DESC', (user_id,))
    apps = cursor.fetchall()
    conn.close()
    return apps

def add_application(user_id, job_id, job_title, company):
    """Add a job application"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if already applied
    cursor.execute('''
        SELECT id FROM applications 
        WHERE user_id = ? AND job_id = ?
    ''', (user_id, job_id))
    
    if cursor.fetchone():
        conn.close()
        return False, "Already applied"
    
    cursor.execute('''
        INSERT INTO applications (user_id, job_id, job_title, company, last_update)
        VALUES (?, ?, ?, ?, ?)
    ''', (user_id, job_id, job_title, company, "Application received"))
    
    conn.commit()
    conn.close()
    return True, "Application submitted"

if __name__ == '__main__':
    init_db()
