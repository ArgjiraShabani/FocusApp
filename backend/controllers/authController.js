const User=require("../models/User");

const bcrypt= require("bcryptjs");
const jwt= require("jsonwebtoken");
const { validationResult } = require("express-validator");

const nodemailer = require("nodemailer");

const generateToken=(id)=>{
    return jwt.sign(
        {id},
        process.env.JWT_SECRET,
        {
            expiresIn:"7d",
        }
    );
};


const register=async(req,res)=>{
    try{

         const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
      });
    }
        const {name, email, password}= req.body;

        const existingUser=await User.findOne({
            email,
            
        });

        if(existingUser){
            return res.status(400).json({
                message: "User already exists",
            });
        }
        const salt=await bcrypt.genSalt(10);

        const hashedPassword= await bcrypt.hash(
            password,
            salt
            
        );

        const user= await User.create({
            name,
            email,
            password: hashedPassword,
        });

        res.status(201).json({
            token: generateToken(user._id),

            user:{
                id: user._id,
                name: user.name,
                email: user.email
            },
        });
    }catch(error){
        res.status(500).json({
            message: error.message,
        });
    }
};

const login = async (req, res) => {
  try {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
      });
    }
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    res.json({
      token: generateToken(user._id),

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
const getMe = async (req, res) => {
  res.json(req.user);
};



const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetPasswordCode = resetCode;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    const transporter = nodemailer.createTransport({
      host: process.env.MAILTRAP_HOST,
      port: Number(process.env.MAILTRAP_PORT),
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: user.email,
      subject: "Focus App Password Reset",
      text: `Your password reset code is ${resetCode}. It expires in 10 minutes.`,
    });

    res.json({
      message: "Reset code sent to email",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
const resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;
     if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }


    const user = await User.findOne({
      email,
      resetPasswordCode: resetCode,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset code",
      });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    user.resetPasswordCode = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({
      message: "Password reset successful",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};



module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  

};