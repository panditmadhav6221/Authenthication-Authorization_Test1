// Auth routes. Mounted at /api/auth.

const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { authenticate } = require("../controllers/authMiddleware");

// TODO: connect each endpoint to its controller; protect /me with authenticate.
router.post("/register", authController.register);
// const authController = require("../controllers/authController");
router.post("/login", authController.login);
// const { authenticate } = require("../controllers/authMiddleware");
router.get("/me", authenticate, authController.me);

module.exports = router;