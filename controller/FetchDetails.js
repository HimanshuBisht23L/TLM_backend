import pool from "../db.js";

export const ShowUserServices = async (req, res) => {
    try {
        const services = await pool.query('SELECT * FROM vehicles');
        if (services.rowCount === 0) {
            return res.json({ success: true, message: "No services available" })
        }

        console.log(services.rows);

        return res.json({ success: true, services: services.rows })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }
}


export const ShowAdminServices = async (req, res) => {

    const { uid } = req.body;
     if (!uid) {
      return res.status(400).json({ success: false, message: 'Missing admin uid' });
    }

    try {
        const services = await pool.query('SELECT * FROM vehicles WHERE admin_id = $1', [uid]);
        if (services.rowCount === 0) {
            return res.json({ success: true, message: "No services Added" })
        }

        console.log(services.rows);

        return res.json({ success: true, services: services.rows })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }
}