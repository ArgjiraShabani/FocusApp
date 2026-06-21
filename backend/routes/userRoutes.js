const express=require("express");
const protect = require("../middleware/authMiddleware");

const {getProfile,changePassword,deleteAccount}= require("../controllers/userController");

const router = express.Router();

router.get("/profile", protect, getProfile);
router.put("/change-password", protect, changePassword);
router.delete("/delete-account", protect, deleteAccount);

module.exports=router;