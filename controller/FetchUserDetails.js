import pool from "../db.js";

export const UserDetails = async (req, res) => {

    const { name, id, email, role, number, password } = req.body;
    if (!id || !name || !email || !role || !password || !number) {
        return res.status(400).json({ success: false, message: 'Not Valid User Register or Login First' });
    }

    try {

        const data = {
            id: id,
            name: name,
            email: email,
            role: role,
            password: password,
            number: number
        }

        if (role == 'user') {
            const availableVehiclesCount = await pool.query("SELECT count(*) FROM vehicles WHERE availability = true");
            const completedBookingsCount = await pool.query("SELECT count(*) FROM bookings WHERE status = $1", ["delivered"]);
            const PendingBookingsCount = await pool.query("SELECT count(*) FROM bookings WHERE id = $1 and status = $2", [id, "pending"]);

            const AVCounts = parseInt(availableVehiclesCount.rows[0].count, 10);
            const CBCounts = parseInt(completedBookingsCount.rows[0].count, 10);
            const PBCounts = parseInt(PendingBookingsCount.rows[0].count, 10);

            return res.json({ success: true, userdata: { data, AVCounts, CBCounts, PBCounts }, message: "User Details fetched successfully" })
        }
        else {
            const TotalVehiclesCount = await pool.query("SELECT count(*) FROM vehicles WHERE admin_id = $1", [id]);
            const ActiveBookingsCount = await pool.query(
                `SELECT COUNT(*) 
                FROM bookings 
                WHERE vehicle_id IN (
                    SELECT id FROM vehicles WHERE admin_id = $1 and status IN ('pending', 'in_transit', 'accepted')
                )`,
                [id]
            );

            const RegisteredUsersCount = ActiveBookingsCount;

            const TVCounts = parseInt(TotalVehiclesCount.rows[0].count, 10);
            const AUCounts = parseInt(ActiveBookingsCount.rows[0].count, 10);
            const RUCounts = parseInt(RegisteredUsersCount.rows[0].count, 10);
            return res.json({ success: true, userdata: { data, TVCounts, AUCounts, RUCounts }, message: "Admin Details fetched successfully" })
        }

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch Admin details" })
    }

}