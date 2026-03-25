import { Router } from "express";
import {
  aiController,
  getUserChats,
  getChatById,
} from "../controllers/ai.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/ask", authUser, aiController); // send message
router.get("/chats",authUser, getUserChats); // sidebar chats
router.get("/chat/:id",authUser, getChatById); // open chat

export default router;
