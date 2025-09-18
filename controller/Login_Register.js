import pool from '../db.js';

export const LoginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
        if (user.rowCount === 0) {
            return res.json({ success: false, message: "Invalid Credentials, Sign Up First" })
        }

        const data = {
            email: user.rows[0].name,
            email: user.rows[0].email,
            phone: user.rows[0].phone,
            role: user.rows[0].role
        }

        res.json({ success: true, userdata: data, message: "Login Successfull" })
    } catch (error) {
        res.json({ success: false, message: "Login Unsuccessfull" })
    }

}

export const RegisterUser = async (req, res) => {
    const { name, email, phone, password, role } = req.body;
    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rowCount > 0) {
            return res.json({ success: false, message: "User Already Exists, Please Login" })
        }

        await pool.query('INSERT INTO users (name, email, phone, password, role) VALUES ($1, $2, $3, $4, $5)', [name, email, phone, password, role]);
        res.json({ success: true, message: "Register Successfull" })
    } catch (error) {
        res.json({ success: false, message: "Register Unsuccessfull" })
    }
}