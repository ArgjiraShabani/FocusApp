const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  createSession,
  getTodayFocus,
} = require("../controllers/focusSessionController");

const router = express.Router();

router.post("/createSession", protect, createSession);
router.get("/today", protect, getTodayFocus);

module.exports = router;