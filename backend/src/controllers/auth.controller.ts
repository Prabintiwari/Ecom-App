import { Request, Response, NextFunction } from "express";
import prisma from "../utils/prisma";
import bcrypt from "bcryptjs";
import { AuthRequest, generateToken } from "../middleware/auth";
import { loginSchema, registerSchema, updateUserSchema } from "../utils/zod";
import generateOTP from "../utils/generateOtp";
import transporter from "../utils/emailServices";
import welcomeEmail from "../templets/userEmailTemplet/WelcomeEmail";
import registration_otp_template from "../templets/userEmailTemplet/registration_otp";
import Password_Reset_OTP from "../templets/userEmailTemplet/forgot_password_otp";
import passwordResetSuccessEmail from "../templets/userEmailTemplet/passwordResetSuccessfully";


const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    let tempUser;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });
    if (existingUser) {
      return next({
        status: 400,
        success: false,
        message: "User already exist!!",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);
    const date = new Date();
    date.setMinutes(date.getMinutes() + 10);
    const otp = generateOTP();

    const existinguser = await prisma.tempUser.findFirst({
      where: { email: validatedData.email },
    });
    if (existinguser) {
      tempUser = await prisma.tempUser.update({
        where: { email: validatedData.email },
        data: { otp: otp, expiry: date },
      });
    } else {
      tempUser = await prisma.tempUser.create({
        data: {
          email: validatedData.email,
          name: validatedData.name,
          password: hashedPassword,
          otp: otp,
          expiry: date,
        },
      });
    }
    await transporter.sendMail({
      from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
      to: `${validatedData.email}`,
      subject: "Your registration OTP!",
      text: "Here is your registration OTP!",
      html: registration_otp_template(otp, validatedData.name),
    });
    next({
      status: 200,
      success: true,
      message: `otp sends successfully to ${validatedData.email}`,
      data: { email: validatedData.email },
    });
  } catch (error) {
    console.error("Registration error:", error);
    next({ status: 500, success: false, message: "internal server error" });
  }
};

const verifyRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.log("verifyRegistration called"); // Add this
  console.log("Body:", req.body);
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return next({
        status: 400,
        success: false,
        message: "Email and otp is required!",
      });
    }
    console.log(otp);
    // Check if user exists
    const existingTempUser = await prisma.tempUser.findUnique({
      where: { email },
    });
    if (!existingTempUser) {
      return next({
        status: 400,
        success: false,
        message: "Email not found! Please register first",
      });
    }
    const date = new Date();
    if (otp !== existingTempUser.otp) {
      next({ status: 401, success: false, message: "invalid OTP!!" });
      return;
    }
    if (date > existingTempUser.expiry) {
      next({
        status: 400,
        success: false,
        message: "OTP has expired please send again!!",
      });

      return;
    }
    // Create user
    const user = await prisma.user.create({
      data: {
        email: existingTempUser.email,
        name: existingTempUser.name,
        password: existingTempUser.password,
      },
    });
    await prisma.tempUser.delete({ where: { email: existingTempUser.email } });

    // Generate token
    const token = generateToken(user);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    await transporter.sendMail({
      from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
      to: `${email}`,
      subject: "Welcome to our community!",
      text: "Welcome to our community!",
      html: welcomeEmail(user.name),
    });
    next({
      status: 200,
      success: true,
      message: "User created successfully",
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    next({ status: 500, success: false, message: "internal server error" });
  }
};

// resend otp
const resendOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    let tempUser;
    if (!email) {
      return next({
        status: 400,
        success: false,
        message: "Email is required!",
      });
    }
    const existingTempUser = await prisma.tempUser.findUnique({
      where: { email: email },
    });
    if (!existingTempUser) {
      return next({
        status: 400,
        success: false,
        message: "Email not found! Please register first",
      });
    }
    const date = new Date();
    date.setMinutes(date.getMinutes() + 10);
    const otp = generateOTP();
    if (existingTempUser) {
      tempUser = await prisma.tempUser.update({
        where: { email: email },
        data: { otp: otp, expiry: date },
      });
    }
    next({
      status: 200,
      success: true,
      message: `otp sends successfully to ${email}`,
      data: { expiry: tempUser?.expiry },
    });

    await transporter.sendMail({
      from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
      to: `${email}`,
      subject: "Your registration OTP!",
      text: "Here is your registration OTP!",
      html: registration_otp_template(otp, existingTempUser.name),
    });
  } catch (error) {
    console.error(error);
    next({
      status: 500,
      success: false,
      message: "internal server error",
    });
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });
    if (!user) {
      return next({
        status: 400,
        success: false,
        message: "Invalid credentials",
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(
      validatedData.password,
      user.password
    );
    if (!isValidPassword) {
      return next({
        status: 400,
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    next({
      status: 200,
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        createdAt: true,
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    next({ status: 200, success: true, data: { users } });
  } catch (error) {
    console.error("Get users error:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        isActive: true,
      },
    });

    if (!user) {
      return next({ status: 404, success: false, message: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    next({ status: 500, success: false, message: "Failed to fetch user data" });
  }
};

// Update User Role
const updateUserRole = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;

    // Cannot change own role
    if (req.id === userId) {
      next({
        status: 400,
        success: false,
        message: "Cannot change your own role",
      });
      return;
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });
    next({
      status: 200,
      success: true,
      message: "User role updated successfully",
      data: { user },
    });
  } catch (error) {
    console.error("Update role error:", error);
    next({ status: 500, success: false, message: "Internal server error" });
  }
};

const updateUserDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.params.id;
    const validatedData = updateUserSchema.parse(req.body);
    const image = req.file;
    let imageUrl = undefined;
    if (!image) {
      return next({ ststus: 400, success: false, message: "No file uploaded" });
    }
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      return next({ status: 404, success: false, message: "User not found!" });
    }
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        image: imageUrl,
        name: validatedData.name,
        phone: validatedData.phone,
        address: validatedData.address,
      },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        address: true,
        role: true,
      },
    });
    next({
      status: 200,
      success: true,
      message: "User details updated successfully!",
    });
  } catch (error) {
    console.log(error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const logout = (req: Request, res: Response, next: NextFunction) => {
  res.clearCookie("token");
  next({ status: 200, success: true, message: "Logged out successfully" });
};

const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.id;
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      return next({ status: 400, success: false, message: "User not found!" });
    }
    await prisma.user.delete({
      where: { id: userId },
    });
    next({ status: 200, success: true, message: "User deleted succesfully!" });
  } catch (error) {
    console.error("Update role error:", error);
    next({ status: 500, success: false, message: "Internal server error" });
  }
};

// forgot password
const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email } = req.body;
    if (!email) {
      return next({
        status: 400,
        success: false,
        message: "Email is required!",
      });
    }
    const existingUser = await prisma.user.findUnique({
      where: { email: email },
    });
    if (!existingUser) {
      return next({
        status: 400,
        success: false,
        message: "User not  found!",
      });
    }
    const date = new Date();
    date.setMinutes(date.getMinutes() + 10);
    const otp = generateOTP();

    const tempUser = await prisma.tempUser.findUnique({
      where: { email: email },
    });
    if (tempUser) {
      await prisma.tempUser.update({
        where: { email: email },
        data: { otp: otp, expiry: date },
      });
    } else {
      await prisma.tempUser.create({
        data: {
          name: existingUser.name,
          email: existingUser.email,
          password: existingUser.password,
          otp: otp,
          expiry: date,
        },
      });
    }
    next({
      status: 200,
      success: true,
      message: `otp sends successfully to ${email}`,
      data: { expiry: tempUser?.expiry },
    });
    await transporter.sendMail({
      from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
      to: `${email}`,
      subject: "Your reset password OTP!",
      text: "Here is your reset password OTP!",
      html: Password_Reset_OTP(otp, existingUser.name),
    });
  } catch (error) {
    console.error(error);
    next({
      status: 500,
      success: false,
      message: "internal server error",
    });
  }
};

// verify otp
const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return next({
        status: 500,
        success: false,
        message: "internal server error",
      });
    }
    // Check if user exists
    const existingTempUser = await prisma.tempUser.findUnique({
      where: { email },
    });
    if (!existingTempUser) {
      return next({
        status: 400,
        success: false,
        message: "Email not found!",
      });
    }
    const date = new Date();
    if (otp !== existingTempUser.otp) {
      next({
        status: 401,
        success: false,
        message: "invalid OTP!!",
      });

      return;
    }
    if (date > existingTempUser.expiry) {
      next({
        status: 400,
        success: false,
        message: "OTP has expired please send again!!",
      });

      return;
    }
    await prisma.tempUser.delete({ where: { email: existingTempUser.email } });
    next({
      status: 200,
      success: true,
      message: "OTP verified successfully!",
      data: {
        email: existingTempUser.email,
        verified: true,
      },
    });
  } catch (error) {
    console.error(error);
    next({
      status: 500,
      success: false,
      message: "internal server error",
    });
  }
};
// reset password
const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      return next({
        status: 400,
        success: false,
        message: "Email and newPassword is required!",
      });
    }
    const user = await prisma.user.findUnique({ where: { email: email } });
    if (!user) {
      next({
        status: 400,
        success: false,
        message: "User doesnt exist",
      });

      return;
    }
    const PasswordMatch = await bcrypt.compare(newPassword, user.password);
    if (PasswordMatch) {
      next({
        status: 401,
        success: false,
        message: "new password cannot be same as previous!!",
      });

      return;
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedUser = await prisma.user.update({
      where: { email: email },
      data: { password: hashedPassword },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
      },
    });
    next({
      status: 200,
      success: true,
      message: "Password reset successfully!",
      data: { updatedUser },
    });
    await transporter.sendMail({
      from: `"Ecom-App Team" <${process.env.SMTP_USER}>`,
      to: `${email}`,
      subject: "Password Changed Successfully",
      text: "Your password has been changed successfully!",
      html: passwordResetSuccessEmail(user.name),
    });
  } catch (error) {
    console.error(error);
    next({
      status: 500,
      success: false,
      message: "internal server error!!",
    });
  }
};

export {
  register,
  login,
  getAllUsers,
  resendOtp,
  getMe,
  updateUserRole,
  logout,
  verifyRegistration,
  forgotPassword,
  resetPassword,
  verifyOtp,
  deleteUser,
  updateUserDetails,
};
