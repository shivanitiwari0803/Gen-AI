import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
import { connectToDB } from "./src/config/database.js";


const startServer = async () => {
  await connectToDB();

  app.listen(3000, () => {
    console.log("Server is connected to port no : 3000");
  });
};

startServer();