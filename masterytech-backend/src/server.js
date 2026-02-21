import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { startDecayJob } from "./services/decay.service.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

await connectDB();
startDecayJob();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
