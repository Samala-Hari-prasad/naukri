from flask import Flask, render_template, jsonify, request, redirect, url_for, session
from functools import wraps
from database import (
    init_db, user_exists, create_user, authenticate_user, 
    get_user_profile, update_user_profile, get_user_applications, add_application
)
import os
import secrets

app = Flask(__name__, 
            template_folder='templates',
            static_folder='static')

app.secret_key = secrets.token_hex(16)

# Initialize database
init_db()

# Login required decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('home'))
        return f(*args, **kwargs)
    return decorated_function

# Routes
@app.route('/')
def home():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return render_template('login.html')

@app.route('/register', methods=['POST'])
def register():
    """Register a new user"""
    data = request.json
    email = data.get('email')
    password = data.get('password')
    full_name = data.get('full_name')
    preferred_redirect = data.get('preferred_redirect', 'dashboard')

    if not email or not password or not full_name:
        return jsonify({'success': False, 'message': 'All fields required'}), 400

    if user_exists(email):
        return jsonify({'success': False, 'message': 'Email already registered'}), 400

    if not email.endswith('@gmail.com'):
        return jsonify({'success': False, 'message': 'Only @gmail.com addresses are allowed'}), 400

    success, result = create_user(email, password, full_name, preferred_redirect)
    
    if success:
        return jsonify({'success': True, 'message': 'Registration successful'}), 201
    else:
        return jsonify({'success': False, 'message': result}), 400

@app.route('/login', methods=['POST'])
def login():
    """Login user"""
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'success': False, 'message': 'Email and password required'}), 400

    user = authenticate_user(email, password)
    
    if user:
        session['user_id'] = user['id']
        session['email'] = user['email']
        session['full_name'] = user['full_name']
        
        profile = get_user_profile(user['id'])
        
        # Check if redirect path was provided in login request
        redirect_from_request = data.get('redirectPath')
        if redirect_from_request:
            redirect_page = redirect_from_request
        else:
            redirect_page = profile['preferred_redirect'] if profile else 'dashboard'
        
        return jsonify({
            'success': True, 
            'message': 'Login successful',
            'redirect': redirect_page
        }), 200
    else:
        return jsonify({'success': False, 'message': 'Invalid email or password'}), 401

@app.route('/logout')
def logout():
    """Logout user"""
    session.clear()
    return redirect(url_for('home'))

@app.route('/dashboard')
@login_required
def dashboard():
    profile = get_user_profile(session['user_id'])
    applications = get_user_applications(session['user_id'])
    return render_template('dashboard.html', 
        user_name=session['full_name'],
        user_email=session['email'],
        profile=profile, 
        app_count=len(applications))

@app.route('/jobs')
@login_required
def jobs():
    return render_template('jobs.html', 
        user_name=session['full_name'],
        user_email=session['email'])

@app.route('/profile')
@login_required
def profile():
    user_profile = get_user_profile(session['user_id'])
    return render_template('profile.html', 
        user_name=session['full_name'],
        user_email=session['email'],
        profile=user_profile)

@app.route('/applications')
@login_required
def applications():
    user_applications = get_user_applications(session['user_id'])
    return render_template('applications.html', 
        user_name=session['full_name'],
        user_email=session['email'],
        applications=user_applications)

# API Endpoints
@app.route('/api/jobs')
def get_jobs():
    """Get list of jobs"""
    jobs_data = [
        {'id': 1, 'title': 'Senior Python Developer', 'company': 'TechCorp', 'location': 'New York', 'salary': '$120k-150k', 'skills': ['Python', 'Django', 'PostgreSQL'], 'applications': 12},
        {'id': 2, 'title': 'Frontend Developer', 'company': 'WebInnovate', 'location': 'San Francisco', 'salary': '$100k-130k', 'skills': ['React', 'JavaScript', 'CSS'], 'applications': 8},
        {'id': 3, 'title': 'Full Stack Engineer', 'company': 'StartupX', 'location': 'Remote', 'salary': '$110k-140k', 'skills': ['JavaScript', 'Node.js', 'React', 'MongoDB'], 'applications': 15},
        {'id': 4, 'title': 'DevOps Engineer', 'company': 'CloudSys', 'location': 'Seattle', 'salary': '$130k-160k', 'skills': ['Docker', 'Kubernetes', 'AWS'], 'applications': 6},
        {'id': 5, 'title': 'Data Scientist', 'company': 'DataAI Inc', 'location': 'Boston', 'salary': '$115k-150k', 'skills': ['Python', 'ML', 'TensorFlow'], 'applications': 10},
        {'id': 6, 'title': 'UI/UX Designer', 'company': 'DesignStudio', 'location': 'Los Angeles', 'salary': '$90k-120k', 'skills': ['Figma', 'UI Design', 'UX Research'], 'applications': 7},
    ]
    return jsonify(jobs_data)

@app.route('/api/user-stats')
def get_user_stats():
    """Get user statistics"""
    stats = {
        'applications': 24,
        'shortlisted': 5,
        'interviews': 2,
        'profile_views': 156
    }
    return jsonify(stats)

if __name__ == '__main__':
    # Create necessary directories if they don't exist
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    os.makedirs('static/images', exist_ok=True)
    
    print("\n" + "="*60)
    print("🚀 Flask App Starting...")
    print("="*60)
    print("📍 Home Page: http://localhost:5000/")
    print("="*60 + "\n")
    
    app.run(debug=True, port=5000)
