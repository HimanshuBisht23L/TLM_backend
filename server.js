import express from 'express';
import dotenv from 'dotenv';
import { LoginUser, RegisterUser } from './controller/Login_Register.js';
import { ValidateLoginDetails, ValidateRegisterDetails } from './middleware/ValidateDetails.js';
import { ShowUserServices, ShowAdminServices } from './controller/FetchDetails.js';
import { AddServices } from './controller/AddServices.js';

dotenv.config();
const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.post('/user/login', ValidateLoginDetails,LoginUser);
app.post('/user/register', ValidateRegisterDetails, RegisterUser);
app.post('/user/services', ShowUserServices);
app.post('/admin/services', ShowAdminServices);
app.post('/admin/addservice', AddServices);



const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
