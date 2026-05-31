const mongoose = require('mongoose');

// USER
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'organizer', 'admin'], default: 'user' },
  phone: String,
  district: String,
  avatar: String,
}, { timestamps: true });

// EVENT
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  type: { type: String, enum: ['free', 'paid'], default: 'free' },
  price: { type: Number, default: 0 },
  currency: { type: String, default: 'NPR' },
  image: String,
  venue: {
    name: String,
    address: String,
    district: String,
    province: String,
    mapLink: String,
  },
  online: { type: Boolean, default: false },
  onlineLink: String,
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  startTime: String,
  endTime: String,
  capacity: { type: Number, default: 100 },
  registeredCount: { type: Number, default: 0 },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  organizerName: String,
  organizerPhone: String,
  organizerEmail: String,
  tags: [String],
  status: { type: String, enum: ['draft', 'published', 'cancelled', 'completed'], default: 'published' },
  featured: { type: Boolean, default: false },
  isFull: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
}, { timestamps: true });

// BOOKING / REGISTRATION
const bookingSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  eventTitle: String,
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  userEmail: String,
  userPhone: String,
  quantity: { type: Number, default: 1 },
  totalAmount: { type: Number, default: 0 },
  paymentMethod: { type: String, enum: ['free', 'esewa', 'khalti', 'cash'], default: 'free' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  status: { type: String, enum: ['confirmed', 'cancelled', 'attended'], default: 'confirmed' },
  ticketCode: String,
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Event: mongoose.models.Event || mongoose.model('Event', eventSchema),
  Booking: mongoose.models.Booking || mongoose.model('Booking', bookingSchema),
};
