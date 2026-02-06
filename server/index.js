const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the 'client' directory
app.use(express.static(path.join(__dirname, '../client')));

const db = mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'xamone'
});

function handleDisconnect() {
    db.connect(err => {
        if (err) {
            console.error('Error connecting to MySQL:', err);
            setTimeout(handleDisconnect, 2000);
        } else {
            console.log('Connected to MySQL database at ' + (process.env.DB_HOST || '127.0.0.1'));
        }
    });

    db.on('error', err => {
        console.error('db error', err);
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            handleDisconnect();
        } else {
            throw err;
        }
    });
}

handleDisconnect();

// Middleware to verify JWT for protected routes
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key', (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Exam Routes
app.get('/api/exams', (req, res) => {
    db.query('SELECT * FROM exams', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/api/exams/:id', (req, res) => {
    db.query('SELECT * FROM exams WHERE id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'Exam not found' });
        res.json(results[0]);
    });
});

// Admin Exam Management (Simplified for now)
app.post('/api/exams', (req, res) => {
    const { name, eligibility, registration_start_date, registration_last_date, fee, requirements, reference_books, preparation_sources, official_link, authority, logo_url } = req.body;
    const query = 'INSERT INTO exams (name, eligibility, registration_start_date, registration_last_date, fee, requirements, reference_books, preparation_sources, official_link, authority, logo_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [name, eligibility, registration_start_date, registration_last_date, fee, requirements, reference_books, preparation_sources, official_link, authority, logo_url], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, message: 'Exam added' });
    });
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'User registered' });
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

        const user = results[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'your_secret_key');
        res.json({ token });
    });
});

// Guest Access Logic
app.post('/api/auth/guest-access', (req, res) => {
    const ip = req.ip || (req.socket ? req.socket.remoteAddress : (req.connection ? req.connection.remoteAddress : 'unknown'));
    db.query('SELECT * FROM guest_access WHERE ip_address = ?', [ip], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            db.query('INSERT INTO guest_access (ip_address) VALUES (?)', [ip], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ first_access: new Date(), limited: false });
            });
        } else {
            const firstAccess = new Date(results[0].first_access_date);
            const now = new Date();
            const diffInDays = (now - firstAccess) / (1000 * 60 * 60 * 24);
            res.json({ first_access: firstAccess, limited: diffInDays > 7 });
        }
    });
});

// Debugging Middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Serve index.html for the root specifically
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Serve static files
app.use(express.static(path.join(__dirname, '../client')));

// Serve index.html for any other non-API requests
app.use((req, res, next) => {
    if (req.url.startsWith('/api')) return next();
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('SERVER ERROR:', err);
    if (!res.headersSent) {
        res.status(500).json({ error: 'Internal Server Error', message: err.message });
    }
});

const PORT = 5000; // Let's try 5000 again after killing old processes
app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`   XAMONE PLATFORM IS LIVE`);
    console.log(`   URL: http://localhost:${PORT}`);
    console.log(`   DB:  ${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || 3306}`);
    console.log(`========================================`);
});
