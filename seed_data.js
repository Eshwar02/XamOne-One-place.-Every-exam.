const mysql = require('mysql2');
require('dotenv').config({ path: './server/.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'xamone'
});

const exams = [
    {
        name: 'JEE Advanced 2026',
        authority: 'IIT Kanpur',
        eligibility: 'Top 2,50,000 in JEE Main',
        registration_start_date: '2025-04-20',
        registration_last_date: '2025-05-04',
        fee: '₹3200 (General), ₹1600 (SC/ST/Female)',
        requirements: '10+2 with Physics, Chemistry, Math; Minimum 75% in boards',
        reference_books: 'Concepts of Physics by H.C. Verma, Organic Chemistry by Morrison & Boyd',
        preparation_sources: 'Physics Wallah, Allen, Unacademy',
        official_link: 'https://jeeadv.ac.in',
        logo_url: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/1d/Indian_Institute_of_Technology_Kanpur_Logo.svg/1200px-Indian_Institute_of_Technology_Kanpur_Logo.svg.png'
    },
    {
        name: 'NEET UG 2026',
        authority: 'National Testing Agency (NTA)',
        eligibility: '10+2 with Physics, Chemistry, Biology/Biotechnology',
        registration_start_date: '2025-02-09',
        registration_last_date: '2025-03-09',
        fee: '₹1700 (General), ₹1000 (SC/ST/PwD)',
        requirements: 'Minimum 17 years of age; 50% in PCB for General category',
        reference_books: 'NCERT Biology (Class 11 & 12), Trueman\'s Biology',
        preparation_sources: 'Aakash, BYJU\'S, NEETprep',
        official_link: 'https://neet.nta.nic.in',
        logo_url: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5a/NTA_Logo.png/220px-NTA_Logo.png'
    },
    {
        name: 'GATE 2026',
        authority: 'IIT Roorkee',
        eligibility: 'Bachelor\'s degree in Engineering/Technology/Architecture/Science/Commerce/Arts',
        registration_start_date: '2025-08-24',
        registration_last_date: '2025-09-29',
        fee: '₹1800 (Regular), ₹900 (Female/SC/ST/PwD)',
        requirements: 'Result awaited students can also apply',
        reference_books: 'Standard textbooks for specific paper code',
        preparation_sources: 'NPTEL, MADE EASY, GATE Academy',
        official_link: 'https://gate.iitr.ac.in',
        logo_url: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Indian_Institute_of_Technology_Roorkee_logo.svg/1200px-Indian_Institute_of_Technology_Roorkee_logo.svg.png'
    },
    {
        name: 'IELTS Academic',
        authority: 'IDP Education',
        eligibility: 'Open to all (Recommended for 16+ years)',
        registration_start_date: 'Rolling Basis',
        registration_last_date: 'Depend on slot availability',
        fee: '₹17,000 approx',
        requirements: 'Valid Passport required for identification',
        reference_books: 'Official Cambridge Guide to IELTS, Barron\'s IELTS',
        preparation_sources: 'British Council, IELTS Liz, E2 Language',
        official_link: 'https://www.ielts.idp.com',
        logo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/IELTS_logo.svg/2000px-IELTS_logo.svg.png'
    }
];

db.connect(err => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to database.');

    const query = 'INSERT INTO exams (name, authority, eligibility, registration_start_date, registration_last_date, fee, requirements, reference_books, preparation_sources, official_link, logo_url) VALUES ?';
    const values = exams.map(e => [
        e.name, e.authority, e.eligibility, e.registration_start_date === 'Rolling Basis' ? null : e.registration_start_date,
        e.registration_last_date === 'Depend on slot availability' ? null : e.registration_last_date,
        e.fee, e.requirements, e.reference_books, e.preparation_sources, e.official_link, e.logo_url
    ]);

    db.query(query, [values], (err, results) => {
        if (err) {
            console.error('Error seeding data: ', err);
        } else {
            console.log('Successfully seeded ' + results.affectedRows + ' exams.');
        }
        db.end();
    });
});
