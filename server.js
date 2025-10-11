import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import cookieParser from "cookie-parser";
import { LoginUser, RegisterUser, LogoutUser } from './controller/Login_Register.js';
import { ValidateLoginDetails, ValidateRegisterDetails } from './middleware/ValidateDetails.js';
import { ShowAvailableServices, ShowBookingServices, BookingVehicle, ShowInTransitBookings, UserSetting } from './controller/UserServices/UserServices.js';
import { DeleteService, AddService, ChangeBookingStatus, BookedUserManagement, ManageVehicle, AdminSetting } from './controller/AdminServices/AdminServices.js';
import { UserAuth } from './middleware/UserAuth.js';
import { UserDetails } from './controller/FetchUserDetails.js';
import { isAuthenticated } from './controller/isAuthenticated.js';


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


//////////////////////////////////////// HTTP REQUEST /////////////////////////////////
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

/////////////////////////////////////// User Routes ///////////////////////////////////////
app.post('/user/User_Setting', UserSetting);
app.post('/user/Avilable_vehicles', ShowAvailableServices);
app.post('/user/Booking_vehicles', ShowBookingServices);
app.post('/user/Booking', BookingVehicle);
app.post('/user/InTransit_vehicles', ShowInTransitBookings);

// app.post('/user/current_location', CurrentLocationChecking);
// app.post("/user/update_location", UpdateRouteLocation);
// app.post("/user/get_tracking", GetRouteTracking);



//////////////////////////////////////  Admin Routes ///////////////////////////////////////
app.post('/admin/Admin_Setting', AdminSetting);
app.post('/admin/ManageVehicle', ManageVehicle);
app.post('/admin/addservice', AddService);
app.post('/admin/delete_vehicle', DeleteService);
app.post('/admin/ManageUsers', BookedUserManagement);
app.post('/admin/change_booking_status', ChangeBookingStatus);



const port = process.env.PORT;
server.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
