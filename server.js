const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// ✅ DB CONNECTION (CHECK NAME CAREFULLY)
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'ecommerce' // ⚠️ make sure this DB exists in phpMyAdmin
});

db.connect(err => {
    if (err) {
        console.log("❌ DB ERROR:", err);
    } else {
        console.log("✅ MySQL Connected");
    }
});
// ================= LOGIN =================
// ✅ LOGIN API (FIXED)
app.post('/login', (req, res) => {
    console.log("🔥 LOGIN API CALLED");
    console.log(req.body);

    const { email, password } = req.body;

    const query = "SELECT * FROM users WHERE email = ? AND password = ?";

    db.query(query, [email, password], (err, result) => {

        if (err) {
            console.log("LOGIN ERROR:", err);
            return res.json({ success: false, message: "Server error" });
        }

        if (result.length > 0) {
            console.log("✅ LOGIN SUCCESS");
            res.json({
                success: true,
                user: result[0]
            });
        } else {
            console.log("❌ LOGIN FAILED");
            res.json({
                success: false,
                message: "Invalid email or password"
            });
        }
    });
});

// ================= REGISTER =================
app.post('/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.json({ success: false, message: "All fields required" });
    }

    const query = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

    db.query(query, [name, email, password], (err, result) => {

        if (err) {
            console.log("REGISTER ERROR:", err);

            // ✅ HANDLE DUPLICATE EMAIL
            if (err.code === 'ER_DUP_ENTRY') {
                return res.json({
                    success: false,
                    message: "Email already registered ❌"
                });
            }

            return res.json({
                success: false,
                message: "Database error"
            });
        }

        res.json({
            success: true,
            message: "User Registered ✅"
        });
    });
});


// ================= ORDER =================
app.post('/place-order', (req, res) => {
    const { user_id, product_name, total } = req.body;

    if (!user_id || !product_name || !total) {
        return res.json({ success: false, message: "Missing data" });
    }

    const query = `
        INSERT INTO orders (user_id, product_name, total)
        VALUES (?, ?, ?)
    `;

    db.query(query, [user_id, product_name, total], (err, result) => {
        if (err) {
            console.log("ORDER ERROR:", err);
            return res.json({ success: false, error: err.message });
        }

        res.json({
            success: true,
            message: "Order Stored ✅"
        });
    });
});

// ================= SERVER =================
app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
});