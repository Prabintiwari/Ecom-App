import express from 'express';
import { Request,Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import userRoute from "./routes/userRoutes"
import productRoute from "./routes/productRouts"
import categoryRoute from "./routes/categoryRoutes"
import cartRoute from "./routes/cartRoutes"
import orderRoute from "./routes/orderRoutes"
import reviewRoute from "./routes/reviewRoutes"
import { createRouteHandler } from "uploadthing/express";
import { uploadRouter } from "./utils/uploadThings";
import responseHandler from './middleware/responseHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL||"http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  "/api/uploadthing",
  createRouteHandler({
    router: uploadRouter,
    config: {  token: process.env.UPLOADTHING_SECRET, 
      logLevel: "Debug", },
  }),
);

app.use('/api/users',userRoute)
app.use('/api/products',productRoute)
app.use('/api/category',categoryRoute)
app.use('/api/carts',cartRoute)
app.use('/api/orders',orderRoute)
app.use('/api/reviews',reviewRoute)
app.use(responseHandler)


app.get('/', (req:Request, res:Response) => {
  res.json({ status: 'ok', message: 'Server is running' });
});


app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});