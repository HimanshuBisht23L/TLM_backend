import pool from "../../db.js";

// Update User Settings
export const UserSetting = async (req, res) => {

    const { id, name, number, password, role, email } = req.body;
    if (!id || !name || !role || !password || !number || !email) {
        return res.status(400).json({ success: false, message: 'Provide Full Details' });
    }

    try {
        const result = await pool.query(
            `UPDATE users 
            SET name = $1, 
                phone = $2, 
                password = $3, 
                role = $4, 
                email = $5 
            WHERE id = $6`,
            [name, number, password, role, email, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "User Settings Not Changed.",
            });
        }

        return res.json({
            success: true,
            message: "User Settings Changed successfully"
        });

    } catch (error) {
        return res.json({ success: false, message: "Could not change user Settings" })
    }
}


// User Services
export const ShowAvailableServices = async (req, res) => {
    const { uid } = req.body;

    try {
        const query = `
        SELECT v.*
        FROM vehicles v
        WHERE v.availability = true
        AND NOT EXISTS (
          SELECT 1 FROM bookings b
          WHERE b.vehicle_id = v.id
                AND b.user_id = $1
                AND b.status IN ('pending','accepted','in_transit')
        )
        ORDER BY v.created_at DESC `;

        const result = await pool.query(query, [uid]);

        if (result.rowCount === 0) {
            return res.json({ success: true, services: [], message: "No services available" });
        }


        const namesQuery = `SELECT name FROM users WHERE id = $1`;
        for (let Service of result.rows) {
            const nameresult = await pool.query(namesQuery, [Service.admin_id]);
            Service.Admin_name = nameresult.rows[0].name;
        }

        return res.json({ success: true, services: result.rows, message: "Available services fetched" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Could not fetch services" });
    }
};

export const ShowBookingServices = async (req, res) => {

    const { uid } = req.body;

    try {
        const services = await pool.query('SELECT * FROM bookings WHERE user_id = $1', [uid]);
        if (services.rowCount === 0) {
            return res.json({ success: true, message: "No services available" })
        }

        for (let service of services.rows) {
            const vehicleDetails = await pool.query(`SELECT vehicle_id FROM bookings WHERE id = $1`, [service.id]);
            const vehicleId = vehicleDetails.rows[0].vehicle_id;
            const Admin_ID = await pool.query(`SELECT admin_id, vehicle_type FROM vehicles WHERE id = $1`, [vehicleId]);
            const AdminName = await pool.query(`SELECT name FROM users WHERE id = $1`, [Admin_ID.rows[0].admin_id]);
            service.Admin_Name = AdminName.rows[0].name;
            service.vehicle_type = Admin_ID.rows[0].vehicle_type;
        }

        return res.json({ success: true, services: services.rows, message: "All Bookings Data Fetched" })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }
}


// user booking vehicles
export const BookingVehicle = async (req, res) => {

    const { uid, vid, pickup, dropoff, weight, price } = req.body;

    try {
        const services = await pool.query("SELECT capacity FROM vehicles WHERE id = $1", [vid]);
        if (services.rowCount === 0) {
            return res.json({ success: true, message: "No services available" })
        }

        let available_weight = parseInt(services.rows[0].capacity);
        if (weight <= available_weight) {
            available_weight = available_weight - weight;
            await pool.query("UPDATE vehicles SET capacity = $1 WHERE id = $2", [available_weight, vid]);

            await pool.query("INSERT INTO bookings (user_id, vehicle_id, pickup_address, dropoff_address, weight, price) VALUES($1, $2, $3, $4, $5, $6)", [uid, vid, pickup, dropoff, weight, price]);

            return res.json({ success: true, message: "Booked Successfully" })
        }
        else {
            return res.json({ success: false, message: "Insufficient Capacity" })
        }

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }
}

// user booking actions
export const BookingActions = async (req, res) => {

    const { bid, uid, vid, weight, action } = req.body;

    if (!bid || !uid || !vid || !weight) {
        return res.status(400).json({ success: false, message: 'Provide Full Details' });
    }

    try {

        if (action === 'Cancel') {
            const isdeleted = await pool.query("DELETE FROM bookings WHERE id = $1", [bid]);
            if (isdeleted.rowCount === 0) {
                return res.json({ success: true, message: "No services available" })
            }
            await pool.query(`UPDATE vehicles SET capacity = capacity + ${weight} WHERE id = $1`, [vid]);
            return res.json({ success: true, message: "Booked Vehicle Action Completed Successfully" })
        }
    } catch (error) {
        return res.json({ success: false, message: "Could not change booked services actions" })
    }
}


// Get All Booked vehicles which are in-transit currently to show live track
export const ShowInTransitBookings = async (req, res) => {

    const { uid } = req.body;

    try {
        const services = await pool.query("SELECT * FROM bookings WHERE user_id = $1 and status = 'in_transit'", [uid]);
        if (services.rowCount === 0) {
            return res.json({ success: true, message: "No services available" })
        }

        for (let service of services.rows) {
            const vehicleDetails = await pool.query(`SELECT vehicle_id FROM bookings WHERE id = $1`, [service.id]);
            const Admin_ID = await pool.query(`SELECT admin_id, vehicle_type FROM vehicles WHERE id = $1`, [vehicleDetails.rows[0].vehicle_id]);
            const AdminName = await pool.query(`SELECT name FROM users WHERE id = $1`, [Admin_ID.rows[0].admin_id]);
            service.Admin_Name = AdminName.rows[0].name;
            service.vehicle_type = Admin_ID.rows[0].vehicle_type;
        }

        return res.json({ success: true, services: services.rows, message: "All Bookings Data Fetched To Check Live Tracking" })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }
}

// // Get Current Location for user's active (in_transit) bookings
export const CurrentLocation = async (req, res) => {
    const { bid } = req.body;

    if (!bid) {
        return res.json({ success: false, message: "Invalid Credentials" });
    }

    try {

        const LocationData = await pool.query('SELECT * FROM tracking WHERE booking_id = $1 ORDER BY recorded_at DESC LIMIT 1', [bid]);

        if (LocationData.rowCount <= 0) {
            return res.json({ success: false, message: "No current location" });
        }

        return res.json({ success: true, LiveLocation: LocationData.rows, message: "Live Location Send Successfully" });

    } catch (error) {
        console.error(error);
        return res.json({ success: false, message: "Error fetching current location" });
    }
};
