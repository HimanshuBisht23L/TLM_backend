import pool from '../db.js';
import JWT from 'jsonwebtoken';

export const LoginUser = async (req, res) => {
    const { email, password, remember } = req.body;

    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
        if (user.rowCount === 0) {
            return res.json({ success: false, message: "Invalid Credentials" })
        }

        // Creating JWT Token
        const token = JWT.sign({ id: user.rows[0].id }, process.env.SECRET_KEY, { expiresIn: remember ? '7d' : '1h' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.ENVIRONMENT === 'development' ? false : true,
            sameSite: process.env.ENVIRONMENT === 'development' ? 'lax' : 'none',
            maxAge: remember ? 7 * 24 * 60 * 60 * 1000 : 1 * 60 * 60 * 1000
        });

        return res.json({ success: true, JWTcookie: token, message: "Login Successfull" })
    } catch (error) {
        console.error("LoginUser error:", error);
        return res.json({ success: false, message: "Login Unsuccessfull" })
    }

}

export const RegisterUser = async (req, res) => {
    const { name, email, phone, password, role } = req.body;
    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (user.rowCount > 0) {
            return res.json({ success: false, message: "User Already Exists, Please Login" })
        }

        await pool.query('INSERT INTO users (name, email, phone, password, role) VALUES ($1, $2, $3, $4, $5)',
            [name, email, phone, password, role]
        );

        return res.json({ success: true, message: "Register Successfull" })
    } catch (error) {
        return res.json({ success: false, message: "Register Unsuccessfull" })
    }
}

export const LogoutUser = async (req, res) => {

    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.ENVIRONMENT === 'development' ? false : true,
            sameSite: process.env.ENVIRONMENT === 'development' ? 'lax' : 'none',
        })

        return res.json({ success: true, message: "logged out Successfully" })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }

}