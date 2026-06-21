const express=require("express");
const protect = require("../middleware/authMiddleware");

const{
    getTaskById,
    getTasks,
    createTask,
    updateTask,
    deleteTask
    
}=require("../controllers/taskController")

const router = express.Router();

router.post("/createTask", protect, createTask);

router.get("/getTask/:id", protect, getTaskById);
router.get("/getAll", protect, getTasks);
router.put("/updatetask/:id",protect,updateTask);
router.delete("/deleteTask/:id", protect, deleteTask);

module.exports = router;