import { Router } from "express";
import { loginValidation, registerValidation } from "../validators/auth.validator.js";
import { register, verifyEmail ,login, getMe} from "../controllers/auth.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", registerValidation, register);

authRouter.get("/verify-email",verifyEmail)

authRouter.post('/login', loginValidation, login)

authRouter.get("/get-me",authUser,getMe)

export default authRouter;
