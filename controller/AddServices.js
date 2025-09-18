import pool from '../db.js'

export const AddServices = async (req, res) => {
    const {uid, vehicle_type, registration_no, capacity, src, dest, departure_time, price_per_km, description} = req.body;
    if (!uid || !vehicle_type || !registration_no || !capacity || !src || !dest || !departure_time || !price_per_km) {
        return res.json({ success: false, message: "All fields are required" });
    }

    try {
                
        const result = await pool.query('INSERT INTO vehicles (admin_id, vehicle_type, registration_no, capacity, src, dest, departure_time, price_per_km, description) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [uid, vehicle_type, registration_no, capacity, src, dest, departure_time, price_per_km, description]);

        if(!result){
            return res.json({ success: false, message: "Could not add service" })
        }

        return res.json({ success: true, message: "Service Added Successfully" })
    
    } catch (error) {
        return res.json({ success: false, message: "Could not add service" })
    }
}
