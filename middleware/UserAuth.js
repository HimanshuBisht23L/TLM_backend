import JWT from 'jsonwebtoken'
import pool from '../db.js';

export const UserAuth = async (req, res, next) => {
    const { token } = req.cookies;
    if (!token) {
        return res.status(401).json({ success: false, message: "Unauthorized: No token provided" });
    }
    try {
        const decoded_token = JWT.verify(token, process.env.SECRET_KEY);
        // console.log(decoded_token)
        const id = decoded_token.id;
        const user = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
        const name = user.rows[0].name;
        const email = user.rows[0].email;
        const password = user.rows[0].password;
        const phone = user.rows[0].phone;
        const role = user.rows[0].role;

        req.body.name = name;
        req.body.email = email;
        req.body.role = role;
        req.body.id = id;
        req.body.number = phone;
        req.body.password = password;
        next();

    } catch (error) {
        return res.json({ success: false, message: "Unauthorized: Invalid token" });
    }
}
