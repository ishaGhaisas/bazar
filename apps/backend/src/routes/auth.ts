import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import prisma from "../lib/prisma";
import jwt from "jsonwebtoken";
import { authenticateToken } from "../middleware/auth";
import { sendOTPEmail } from '../lib/email';


const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ error: "Email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return res.status(201).json({
      message: "User created",
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    if (!user.isVerified) {
      return res.status(403).json({ 
        error: "Account not verified. Please verify your email first.",
        needsVerification: true,
        email: user.email
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get('/users', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, createdAt: true }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        listings: {
          select: {
            id: true,
            title: true,
            price: true,
            createdAt: true
          }
        },
        orders: {
          select: {
            id: true,
            status: true,
            priceAtOrder: true,
            createdAt: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const totalListings = user.listings.length;
    const totalSales = user.orders.filter(order => order.status === 'PAID').length;
    const totalRevenue = user.orders
      .filter(order => order.status === 'PAID')
      .reduce((sum, order) => sum + order.priceAtOrder, 0);

    const profile = {
      id: user.id,
      email: user.email,
      name: user.name,
      firstName: user.name.split(' ')[0] || user.name,
      lastName: user.name.split(' ').slice(1).join(' ') || '',
      phone: '',
      location: '',
      bio: '',
      avatar: '',
      joinDate: user.createdAt.toISOString(),
      totalListings,
      totalSales,
      totalRevenue,
      rating: 0,
      reviews: 0,
      listings: user.listings,
      orders: user.orders
    };

    res.json(profile);
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

const generateAndSaveOTP = async (email: string) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.user.update({
    where: { email },
    data: {
      otp,
      otpExpiresAt
    }
  });

  await sendOTPEmail(email, otp);

  console.log(`New OTP for ${email}: ${otp}`);
  return otp;
};

// OTP APIs
router.post('/send-otp', async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).send({ error: "Enter email" });
  }


  try {
    //find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    await generateAndSaveOTP(email);

    res.status(200).json({
      message: "OTP send",
      email: user.email
    });

  } catch (error) {

    console.log(`Error while sending OTP, ${error}`);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

router.post('/resend-otp', async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email required" });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    await generateAndSaveOTP(email);

    res.status(200).json({
      message: "OTP resent",
      email: user.email
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to resend OTP" });
  }
});

router.post('/verify-otp', async (req: Request, res: Response) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP required" });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (!user.otp || !user.otpExpiresAt) {
      return res.status(400).json({ error: "No OTP found" });
    }

    if (new Date() > user.otpExpiresAt) {
      return res.status(400).json({ error: "OTP expired" });
    }

    if (user.otp !== otp.trim()) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    await prisma.user.update({
      where: { email },
      data: {
        isVerified: true,
        otp: null,
        otpExpiresAt: null
      }
    });

    res.status(200).json({ message: "Account verified" });
  } catch (error) {
    res.status(500).json({ error: "Verification failed" });
  }
});

export default router;