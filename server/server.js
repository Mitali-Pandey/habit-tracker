import 'dotenv/config';
import express from "express";
import cors from "cors"
import auth from "./src/routes/auth.js"
import habitRoutes from './src/routes/habits.js';

const app = express();
app.use(cors());
app.use(express.json())

app.use("/api/auth", auth);
app.use('/api/habits', habitRoutes);

const PORT = process.env.PORT || 5001

app.get('/', (req, res)=>{
    res.send("Habit tracker is running")
})

app.listen(PORT, ()=>{
    console.log(`Server is running on PORT ${PORT}`)
})