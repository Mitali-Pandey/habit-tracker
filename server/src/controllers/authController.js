import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaPg } from '@prisma/adapter-pg';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// sign-up
async function signup(req, res) {
  try {
    const { email, password, timezone } = req.body;

    // basic validation - make sure nothing important is missing
    if (!email || !password || !timezone) {
      return res.status(400).json({ error: 'Email, password, and timezone are all required' });
    }

    // check if a user with this email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    // hash the password before storing it - 10 is the "salt rounds", a good default
    const hashedPassword = await bcrypt.hash(password, 10);

    // create the user in the database
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        timezone,
      },
    });

    // create a JWT so the user is logged in right after signing up
    const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(201).json({
      token,
      user: { id: newUser.id, email: newUser.email, timezone: newUser.timezone },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong during signup' });
  }
}

// login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // find the user by email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // compare the given password against the stored hash
    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // credentials are correct, issue a token
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(200).json({
      token,
      user: { id: user.id, email: user.email, timezone: user.timezone },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong during login' });
  }
}

export { signup, login };