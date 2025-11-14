import pool from '../../db.js'

// Update Admin Settings
export const AdminSetting = async (req, res) => {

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
                message: "Admin Settings Not Changed.",
            });
        }

        return res.json({
            success: true,
            message: "Admin Settings Changed successfully"
        });

    } catch (error) {
        return res.json({ success: false, message: "Could not change admin Settings" })
    }
}

// Manage Vehicles Section
export const ManageVehicle = async (req, res) => {

    const { uid } = req.body;

    if (!uid) {
        return res.status(400).json({ success: false, message: 'Not Valid User Register or Login First' });
    }

    try {
        const services = await pool.query('SELECT * FROM vehicles WHERE admin_id = $1', [uid]);
        if (services.rowCount === 0) {
            return res.json({ success: true, services: [], message: "No services Added" })
        }

        return res.json({ success: true, services: services.rows, message: "All Admin Services Fetched" })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }

}

// Adding Vehicle
export const AddService = async (req, res) => {
    const { uid, vehicle_type, registration_no, capacity, src, dest, departure_time, price, description, availability, update } = req.body;

    if (!uid || !vehicle_type || !registration_no || !capacity || !src || !dest || !departure_time || !price) {
        return res.json({ success: false, message: "All fields are required" });
    }

    try {

        if (update) {
            await pool.query(`UPDATE vehicles SET
                            vehicle_type = $1,
                            registration_no = $2,
                            capacity = $3,
                            src = $4,
                            dest = $5,
                            departure_time = $6,
                            price = $7,
                            description = $8,
                            availability = $9
                            WHERE admin_id = $10`,
                [vehicle_type, registration_no, capacity, src, dest, departure_time, price, description, availability, uid]
            );

            return res.json({ success: true, message: "Service updated successfully" })
        }
        else {

            const isExisit = await pool.query('SELECT count(*) FROM vehicles WHERE admin_id = $1', [uid]);
            const count = parseInt(isExisit.rows[0].count, 10);
            if (count > 0) {
                return res.json({ success: false, message: "one service already present" })
            }

            const result = await pool.query(`INSERT INTO vehicles 
                (admin_id, vehicle_type, registration_no, capacity, src, dest, departure_time, availability, price, description) VALUES
                 ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                [uid, vehicle_type, registration_no, capacity, src, dest, departure_time, availability, price, description]);

            if (!result) {
                return res.json({ success: false, message: "Could not add service" })
            }

            return res.json({ success: true, message: "Service Added Successfully" })
        }

    } catch (error) {
        return res.json({ success: false, message: "Could not add service" })
    }
}

// Deleting Vehicle
export const DeleteService = async (req, res) => {
    const { id } = req.body;

    if (!id) {
        return res.json({ success: false, message: "some error occured no id reached to server" });
    }

    try {

        const rowcount = await pool.query(`DELETE FROM vehicles WHERE id = $1`, [id]);

        if (rowcount === 0) {
            return res.json({ success: false, message: "Service not deleted successfully" })
        }
        else {
            return res.json({ success: true, message: "Service deleted successfully" })
        }


    } catch (error) {
        return res.json({ success: false, message: "Could not delete service" })
    }
}

export const ChangeBookingStatus = async (req, res) => {

    const { b_id, action } = req.body;

    try {

        if (action === "accept") {
            await pool.query('UPDATE bookings SET status = $1 WHERE id = $2',
                ["accepted", b_id]
            );

            return res.json({ success: true, message: "booked user State accepted successfully" });
        }
        else if (action === "cancel") {
            await pool.query('UPDATE bookings SET status = $1 WHERE id = $2',
                ["cancelled", b_id]
            );

            const detail = await pool.query(`SELECT vehicle_id, weight FROM bookings WHERE id = $1`, [b_id]);
            const wt = parseInt(detail.rows[0].weight);
            const vid = detail.rows[0].vehicle_id;

            await pool.query(`UPDATE vehicles SET capacity = capacity + $1 WHERE id = $2`, [wt, vid]);

            return res.json({ success: true, message: "booked user State cancelled successfully" });
        }
        else if (action === "start") {
            await pool.query('UPDATE bookings SET status = $1 WHERE id = $2',
                ["in_transit", b_id]
            );

            return res.json({ success: true, message: "booked user State in_transit successfully" });
        }
        else {
            await pool.query('UPDATE bookings SET status = $1 WHERE id = $2',
                ["delivered", b_id]
            );

            return res.json({ success: true, message: "booked user State delivered successfully" });
        }
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

// Show All Users Who Booked Vehicles
export const BookedUserManagement = async (req, res) => {

    const { uid } = req.body;

    if (!uid) {
        return res.status(400).json({ success: false, message: 'Not Valid User Register or Login First' });
    }

    try {
        const vehicleID = await pool.query('SELECT id FROM vehicles WHERE admin_id = $1', [uid]);
        if (vehicleID.rowCount === 0) {
            return res.json({ success: true, users: [], message: "No Vehhicle Present" })
        }

        const query = `SELECT 
                            b.id,
                            b.user_id,
                            b.vehicle_id,
                            b.pickup_address,
                            b.dropoff_address,
                            b.weight,
                            b.status,
                            b.price,
                            b.created_at,
                            u.name AS username
                            FROM bookings b JOIN users u on b.user_id = u.id 
                            WHERE b.vehicle_id = $1`;


        const BookedUsers = await pool.query(query, [vehicleID.rows[0].id]);

        if (BookedUsers.rowCount === 0) {
            return res.json({ success: true, users: [], message: "No users Present" })
        }

        return res.json({ success: true, users: BookedUsers.rows, message: "All Admin Services Fetched" })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }

}

