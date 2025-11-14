import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import cookieParser from "cookie-parser";
import { LoginUser, RegisterUser, LogoutUser } from './controller/Login_Register.js';
import { ValidateLoginDetails, ValidateRegisterDetails } from './middleware/ValidateDetails.js';
import { ShowAvailableServices, ShowBookingServices, BookingVehicle, ShowInTransitBookings, UserSetting, BookingActions, CurrentLocation } from './controller/UserServices/UserServices.js';
import { DeleteService, AddService, ChangeBookingStatus, BookedUserManagement, ManageVehicle, AdminSetting } from './controller/AdminServices/AdminServices.js';
import { UserAuth } from './middleware/UserAuth.js';
import { UserDetails } from './controller/FetchUserDetails.js';
import { isAuthenticated } from './controller/isAuthenticated.js';
import pool from './db.js';


const app = express();
const server = http.createServer(app);

const allowedOrigins = ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// app.set('io', io);
app.use(express.json());
app.use(cookieParser());
dotenv.config();

export const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true
  }
});


app.get('/', (req, res) => {
  res.send('Hello World!')
})

// Login/Register Routes
app.post('/user/login', ValidateLoginDetails, LoginUser);
app.post('/user/register', ValidateRegisterDetails, RegisterUser);
app.post('/user/logout', LogoutUser);

// IsAuthenticated User Routes
app.post('/user/isAuthenticated', UserAuth, isAuthenticated);

// Fetch User Normal Details Routes
app.post('/user/user_details', UserAuth, UserDetails);

// User Routes 
app.post('/user/User_Setting', UserSetting);
app.post('/user/Avilable_vehicles', ShowAvailableServices);
app.post('/user/Booking_vehicles', ShowBookingServices);
app.post('/user/Booking', BookingVehicle);
app.post('/user/BookingActions', BookingActions);
app.post('/user/InTransit_vehicles', ShowInTransitBookings);

// Admin Routes
app.post('/admin/Admin_Setting', AdminSetting);
app.post('/admin/ManageVehicle', ManageVehicle);
app.post('/admin/addservice', AddService);
app.post('/admin/delete_vehicle', DeleteService);
app.post('/admin/ManageUsers', BookedUserManagement);
app.post('/admin/change_booking_status', ChangeBookingStatus);



// Socket Work
app.post('/vehicle/current_location', CurrentLocation);

const UpdateRouteLocation = async (data) => {
  try {
    const locationUpdate = await pool.query(
      `INSERT INTO tracking (booking_id, lat, lng, recorded_at)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [data.bid, data.lat, data.lng, data.recorded_at]
    );
    if (locationUpdate.rows.length === 0) {
      console.log("Location not updated");
    } else {
      console.log("Inserted tracking id:", locationUpdate.rows[0].id);
    }
  } catch (error) {
    console.log("Not Updated Successfully")
  }
};

io.on('connection', (socket) => {
  console.log("New user connected:", socket.id);

  socket.on('startJourney', (data) => {
    const bid = data?.bid;
    console.log("Journey Started With Booking_id:", bid);
    if (bid) socket.join(`booking:${bid}`);
  });

  socket.on('driverLocation', async (driverData) => {
    try {
      console.log("Data : " + driverData.lat + "\n" + driverData.lng)
      const lat = Number(driverData.lat);
      const lng = Number(driverData.lng);
      console.log("Data : " + lat + "\n" + lng);
      if (!driverData.bid || Number.isNaN(lat) || Number.isNaN(lng)) {
        console.warn('Invalid driverData:', driverData);
        return;
      }

      await UpdateRouteLocation({
        bid: driverData.bid,
        lat,
        lng,
        recorded_at: driverData.recorded_at || new Date().toISOString()
      });

      socket.to(`booking:${driverData.bid}`).emit('updateLocation', {
        bid: driverData.bid,
        lat, lng,
        recorded_at: driverData.recorded_at
      });
    } catch (err) {
      console.error('driverLocation handler error:', err);
    }
  });

  socket.on('endJourney', (data) => {
    const bid = data?.bid;
    console.log("Journey Ended for booking:", bid);
    if (bid) socket.leave(`booking:${bid}`);
  });


  // user soket work
  socket.on('joinBooking', ({ bid }) => {
    if (bid) {
      socket.join(`booking:${bid}`);
      console.log(`User socket ${socket.id} joined room booking: ${bid}`);
    }
  });

  // when user stops tracking
  socket.on('leaveBooking', ({ bid }) => {
    if (bid) {
      socket.leave(`booking:${bid}`);
      console.log(`User socket ${socket.id} left room booking:${bid}`);
    }
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});


const port = process.env.PORT;
server.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
