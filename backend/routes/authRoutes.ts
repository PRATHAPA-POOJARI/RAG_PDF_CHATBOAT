

import { Router } from "express";
import { registerUser, login } from "../controllers/authController";


const router = Router();

// Register route
router.post("/register", registerUser);
// Login route
router.post("/login", login);

export default router;