const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const fs = require('node:fs');
require('dotenv').config();


const app = express();
app.use(express.json());
app.use(cors());

// 🔌 MySQL connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Connect to DB
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});


// 🧾 GET all billing records
app.get('/billing', (req, res) => {
    db.query('SELECT * FROM billing_records', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error fetching billing records');
        }
        res.json(results);
    });
});


// ➕ ADD billing record (with business logic)
app.post('/billing', (req, res) => {
    const { patient_id, procedure_code, amount, insurance_provider } = req.body;

    let status = 'PENDING';

    // 🔥 BUSINESS RULES
    if (!insurance_provider) {
        status = 'DENIED';
    } else if (amount > 10000) {
        status = 'REVIEW';
    }

    const sql = `
        INSERT INTO billing_records 
        (patient_id, procedure_code, amount, insurance_provider, status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [patient_id, procedure_code, amount, insurance_provider, status],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Error inserting record');
            }

            res.json({
                message: 'Record added successfully',
                id: result.insertId,
                status: status
            });
        }
    );
});


// ❌ GET denied claims
app.get('/billing/denied', (req, res) => {
    db.query(
        "SELECT * FROM billing_records WHERE status = 'DENIED'",
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Error fetching denied claims');
            }
            res.json(results);
        }
    );
});


// 📊 GET summary stats (🔥 analyst feature)
app.get('/billing/summary', (req, res) => {
    const sql = `
        SELECT 
            COUNT(*) AS total_claims,
            SUM(CASE WHEN status = 'DENIED' THEN 1 ELSE 0 END) AS denied_claims,
            SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_claims,
            SUM(CASE WHEN status = 'REVIEW' THEN 1 ELSE 0 END) AS review_claims
        FROM billing_records
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error generating summary');
        }

        res.json(results[0]);
    });
});

// 📊 Detailed billing analysis
app.get('/billing/analysis', (req, res) => {
    const sql = `
        SELECT 
            status,
            COUNT(*) AS count,
            ROUND(AVG(amount), 2) AS avg_amount
        FROM billing_records
        GROUP BY status
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error generating analysis');
        }

        res.json(results);
    });
});

// 🚨 Find problematic claims
app.get('/billing/issues', (req, res) => {
    const sql = `
        SELECT 
            id,
            patient_id,
            amount,
            insurance_provider,
            status,
            CASE 
                WHEN insurance_provider IS NULL THEN 'Missing Insurance'
                WHEN amount > 10000 THEN 'High Cost Review'
                ELSE 'Other'
            END AS issue_type
        FROM billing_records
        WHERE status != 'PAID'
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error fetching issues');
        }
        results.forEach((record) => {
            const { status, patient_id, amount } = record;
            if (status === 'DENIED') {
                fs.appendFileSync('logs.txt', `DENIED: Missing insurance for patient ${patient_id}\n`);
            }
            if (status === 'REVIEW') {
                fs.appendFileSync('logs.txt', `REVIEW: High amount ${amount} for patient ${patient_id}\n`);
            }
        });
        res.json(results);
    });
});


// 🚀 Start server
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
