const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// ─── Public Routes ────────────────────────────────────────────────────────────
router.post("/register", authController.register);
router.post("/login",    authController.login);
router.post("/logout",   authController.logout);

// ─── Protected Routes (JWT required) ─────────────────────────────────────────
router.use(protect); // All routes below this line require authentication

router.get("/me",                authController.getMe);
router.patch("/update-password", authController.updatePassword);

module.exports = router;