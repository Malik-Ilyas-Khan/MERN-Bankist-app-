import dotenv from 'dotenv';
import mongoose from 'mongoose';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import User from '../models/user.js';
import Transaction from '../models/Transaction.js';
import { generateUniqueAccountNumber } from '../utils/generateTokenAndAccount.js';

dotenv.config();

const run = async () => {
  const rl = readline.createInterface({ input, output });

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB.\n');

    const email = (await rl.question('Enter Administrator Email: ')).trim().toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
      existing.role = 'admin';
      existing.accountStatus = 'ACTIVE';
      await existing.save();
      console.log(`\nExisting user "${existing.name}" (${existing.email}) promoted to ADMIN.`);
      process.exit(0);
    }

    const name = (await rl.question('Enter Administrator Full Name: ')).trim();
    const password = await rl.question('Enter Strong Password (min 8 chars): ');
    const pin = await rl.question('Enter 4–6 Digit Security PIN: ');

    if (password.length < 8 || !/^\d{4,6}$/.test(pin)) {
      throw new Error('Password must be >= 8 chars and PIN must be 4–6 digits.');
    }

    const accountNumber = await generateUniqueAccountNumber();

    const admin = await User.create({
      name,
      email,
      password,
      accountPinHash: pin,
      role: 'admin',
      accountNumber,
      balance: 10000,
      accountStatus: 'ACTIVE',
    });

    await Transaction.create({
      user: admin._id,
      type: 'DEPOSIT',
      transactionType: 'DEPOSIT',
      amount: 10000,
      description: 'Initial Administrator Reserve Deposit',
      status: 'COMPLETED',
      referenceNumber: `ADM-${Date.now()}`,
    });

    console.log(`\nAdministrator created successfully!`);
    console.log(`Name: ${admin.name} | Email: ${admin.email} | Account #: ${admin.accountNumber}`);
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err.message);
    process.exit(1);
  } finally {
    rl.close();
  }
};

run();