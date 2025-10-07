import pool from "../../db.js";
// import { io } from "../server.js";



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

        console.log(services.rows);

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

        console.log(services.rows);
        let available_weight = parseInt(services.rows[0].capacity);
        // console.log(available_weight)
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



// Get All Booked vehicles which are in-transit currently to show live track
export const ShowInTransitBookings = async (req, res) => {

    const { uid } = req.body;

    try {
        const services = await pool.query("SELECT * FROM bookings WHERE user_id = $1 and status = 'in_transit'", [uid]);
        if (services.rowCount === 0) {
            return res.json({ success: true, message: "No services available" })
        }

        console.log(services.rows);

        return res.json({ success: true, services: services.rows, message: "All Bookings Data Fetched To Check Live Tracking" })

    } catch (error) {
        return res.json({ success: false, message: "Could not fetch services" })
    }
}

// // Get Current Location for user's active (in_transit) bookings
// export const CurrentLocationChecking = async (req, res) => {
//     const { id, email } = req.body;

//     if (!id || !email) {
//         return res.json({ success: false, message: "Invalid Credentials" });
//     }


//     try {
//         // Find all active bookings of user
//         const bookings = await pool.query("SELECT id, vehicle_id, pickup_address, dropoff_address, status FROM bookings WHERE user_id = $1 AND status = 'in_transit'", [id]);

//         if (bookings.rowCount === 0) {
//             return res.json({ success: true, message: "No active bookings in transit" });
//         }

//         // each booking, fetch the latest location
//         const results = [];
//         for (const booking of bookings.rows) {
//             const latestPoint = await pool.query(
//                 `SELECT lat, lng, city, recorded_at
//                  FROM tracking
//                  WHERE booking_id = $1
//                  ORDER BY recorded_at DESC
//                  LIMIT 1`,
//                 [booking.id]
//             );

//             results.push({
//                 booking_id: booking.id,
//                 vehicle_id: booking.vehicle_id,
//                 src: booking.pickup_address,
//                 dest: booking.dropoff_address,
//                 status: booking.status,
//                 current_location: latestPoint.rows[0] || null
//             });
//         }

//         return res.json({
//             success: true,
//             services: results,
//             message: "Current location fetched successfully"
//         });

//     } catch (error) {
//         console.error(error);
//         return res.json({ success: false, message: "Error fetching current location" });
//     }
// };


// // Update Location
// export const UpdateRouteLocation = async (req, res) => {
//     const { booking_id, lat, lng, city } = req.body;


//     //////////////////////////////////////// SOCKET.IO REQUEST /////////////////////////////////
//     io.on('connection', (socket) => {
//         console.log("Newuser Connected : ", socket.id);
//         socket.on()
//     })



//     if (!booking_id || !lat || !lng) {
//         return res.status(400).json({ success: false, message: "Invalid data" });
//     }

//     try {
//         await pool.query(
//             "INSERT INTO tracking (booking_id, lat, lng, city) VALUES ($1,$2,$3,$4)",
//             [booking_id, lat, lng, city || null]
//         );

//         return res.json({ success: true, message: "Location updated" });
//     } catch (error) {
//         return res.json({ success: false, message: "Error updating location" });
//     }
// };


// // Tracking Vehicles
// export const GetRouteTracking = async (req, res) => {
//     const { booking_id } = req.body;

//     try {
//         const points = await pool.query(
//             "SELECT lat, lng, city, recorded_at FROM tracking WHERE booking_id = $1 ORDER BY recorded_at ASC",
//             [booking_id]
//         );

//         if (points.rowCount === 0) {
//             return res.json({ success: true, message: "No tracking data available" });
//         }

//         return res.json({ success: true, route: points.rows, message: "Route tracking data fetched" });
//     } catch (error) {
//         return res.json({ success: false, message: "Error fetching tracking data" });
//     }
// };

