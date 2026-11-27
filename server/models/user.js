
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\S+@\S+\.\S+$/,
        'Please enter a valid email address',
      ],
    },

    phone: {
      type: String,
      trim: true,
      default: '',
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },

    accountPinHash: {
      type: String,
      required: [true, 'Account PIN is required'],
      select: false,
    },

    failedPinAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    pinLockedUntil: {
      type: Date,
      default: null,
      select: false,
    },

    accountNumber: {
  type: String,
  required: true,
  unique: true,
  match: /^\d{12}$/,
},

    balance: {
      type: Number,
      default: 0,
      min: [0, 'Balance cannot be negative'],
    },

    interestRate: {
      type: Number,
      default: 1.2,
    },

    accountStatus: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'CLOSED'],
      default: 'ACTIVE',
    },

    closedAt: {
      type: Date,
      default: null,
    },

    closureReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }

  if (this.isModified('accountPinHash')) {
    this.accountPinHash = await bcrypt.hash(this.accountPinHash, 12);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.comparePin = async function (candidatePin) {
  return bcrypt.compare(String(candidatePin), this.accountPinHash);
};

const User = mongoose.model('User', userSchema);

export default User;
