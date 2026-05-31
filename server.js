require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
const connectDB = require('./lib/db');
const { User, Event, Booking } = require('./lib/models');
const { requireAuth, requireAdmin, requireOrganizer, signToken } = require('./lib/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const NEPAL_DISTRICTS = ['Kathmandu','Lalitpur','Bhaktapur','Pokhara','Chitwan','Butwal','Birgunj','Biratnagar','Dharan','Nepalgunj','Dhangadhi','Janakpur','Hetauda','Itahari','Damak','Bharatpur','Lahan','Gorkha','Mustang','Humla'];
const NEPAL_PROVINCES = ['Koshi','Madhesh','Bagmati','Gandaki','Lumbini','Karnali','Sudurpashchim'];
const EVENT_CATEGORIES = ['Music & Concert','Cultural & Festival','Sports & Fitness','Education & Workshop','Business & Networking','Food & Cuisine','Art & Exhibition','Technology','Religious & Spiritual','Health & Wellness','Comedy & Entertainment','Government & Public'];
const CAT_ICONS = {'Music & Concert':'🎵','Cultural & Festival':'🎭','Sports & Fitness':'⚽','Education & Workshop':'📚','Business & Networking':'💼','Food & Cuisine':'🍜','Art & Exhibition':'🎨','Technology':'💻','Religious & Spiritual':'🙏','Health & Wellness':'🏥','Comedy & Entertainment':'😄','Government & Public':'🏛️'};

// ── Seed admin on first run ───────────────────────────────────────────────────
async function seedAdmin() {
  await connectDB();
  const exists = await User.findOne({ role: 'admin' });
  if (!exists) {
    await User.create({ name: 'Admin', email: 'admin@sajilo.com.np', password: bcrypt.hashSync('admin123', 10), role: 'admin', phone: '9800000000', district: 'Kathmandu' });
    // seed organizer
    const org = await User.create({ name: 'Sajilo Organizer', email: 'organizer@sajilo.com.np', password: bcrypt.hashSync('org123', 10), role: 'organizer', phone: '9800000001', district: 'Pokhara' });
    // seed sample events
    const now = new Date();
    const events = [
      { title: 'Nepal Tech Summit 2024', slug: 'nepal-tech-summit-2024', description: 'The biggest technology conference in Nepal bringing together developers, entrepreneurs, and tech enthusiasts from across the country. Featuring keynotes, workshops, and networking sessions.', category: 'Technology', type: 'paid', price: 1500, venue: { name: 'Hyatt Regency Kathmandu', address: 'Tara Gaun, Bouddha', district: 'Kathmandu', province: 'Bagmati' }, startDate: new Date(now.getTime()+7*86400000), endDate: new Date(now.getTime()+8*86400000), startTime: '09:00', endTime: '18:00', capacity: 500, registeredCount: 312, organizer: org._id, organizerName: 'Sajilo Organizer', organizerEmail: 'organizer@sajilo.com.np', organizerPhone: '9800000001', tags: ['tech','nepal','conference'], status: 'published', featured: true, image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80' },
      { title: 'Indra Jatra Festival Celebration', slug: 'indra-jatra-2024', description: 'Join the grand celebration of Indra Jatra, one of the most important festivals of the Newar community in Kathmandu. Experience the chariot procession of Kumari, Ganesh and Bhairav.', category: 'Cultural & Festival', type: 'free', price: 0, venue: { name: 'Basantapur Durbar Square', address: 'Basantapur', district: 'Kathmandu', province: 'Bagmati' }, startDate: new Date(now.getTime()+3*86400000), endDate: new Date(now.getTime()+5*86400000), startTime: '06:00', endTime: '22:00', capacity: 10000, registeredCount: 4231, organizer: org._id, organizerName: 'Sajilo Organizer', organizerEmail: 'organizer@sajilo.com.np', tags: ['festival','culture','kathmandu'], status: 'published', featured: true, image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800&q=80' },
      { title: 'Pokhara Lake Marathon', slug: 'pokhara-lake-marathon-2024', description: 'Annual marathon around the scenic Phewa Lake in Pokhara. Categories: Full Marathon (42km), Half Marathon (21km), 10K Fun Run. Open to all fitness levels.', category: 'Sports & Fitness', type: 'paid', price: 800, venue: { name: 'Phewa Lake Side', address: 'Lakeside, Pokhara', district: 'Pokhara', province: 'Gandaki' }, startDate: new Date(now.getTime()+14*86400000), endDate: new Date(now.getTime()+14*86400000), startTime: '05:30', endTime: '14:00', capacity: 2000, registeredCount: 987, organizer: org._id, organizerName: 'Sajilo Organizer', tags: ['marathon','sports','pokhara'], status: 'published', featured: true, image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80' },
      { title: 'Newari Khaja Set Cooking Workshop', slug: 'newari-cooking-workshop-2024', description: 'Learn to cook authentic Newari cuisine with master chef Tej Maharjan. Cook Chatamari, Bara, Yomari, and traditional Newari Khaja Set. All ingredients provided.', category: 'Food & Cuisine', type: 'paid', price: 2500, venue: { name: 'Thamel Cooking Studio', address: 'Thamel', district: 'Kathmandu', province: 'Bagmati' }, startDate: new Date(now.getTime()+10*86400000), endDate: new Date(now.getTime()+10*86400000), startTime: '10:00', endTime: '14:00', capacity: 20, registeredCount: 14, organizer: org._id, organizerName: 'Sajilo Organizer', tags: ['food','cooking','newari'], status: 'published', featured: false, image: 'https://images.unsplash.com/photo-1596797038530-2c107aa14b87?w=800&q=80' },
      { title: 'Startup Pitch Night Kathmandu', slug: 'startup-pitch-night-ktm-2024', description: 'Present your startup idea to top investors and mentors in Nepal. 10 selected startups pitch for seed funding up to NPR 5 lakhs. Networking dinner included.', category: 'Business & Networking', type: 'free', price: 0, venue: { name: 'Dhokaima Cafe', address: 'Patan Dhoka', district: 'Lalitpur', province: 'Bagmati' }, startDate: new Date(now.getTime()+5*86400000), endDate: new Date(now.getTime()+5*86400000), startTime: '17:00', endTime: '21:00', capacity: 150, registeredCount: 89, organizer: org._id, organizerName: 'Sajilo Organizer', tags: ['startup','business','networking'], status: 'published', featured: true, image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&q=80' },
      { title: 'Pashupatinath Spiritual Retreat', slug: 'pashupatinath-retreat-2024', description: 'A 3-day spiritual retreat at the sacred Pashupatinath temple complex. Guided meditation, yoga, and dharma talks by renowned spiritual leaders of Nepal.', category: 'Religious & Spiritual', type: 'paid', price: 5000, venue: { name: 'Pashupatinath Temple', address: 'Deopatan', district: 'Kathmandu', province: 'Bagmati' }, startDate: new Date(now.getTime()+20*86400000), endDate: new Date(now.getTime()+22*86400000), startTime: '05:00', endTime: '20:00', capacity: 50, registeredCount: 31, organizer: org._id, organizerName: 'Sajilo Organizer', tags: ['spiritual','meditation','temple'], status: 'published', featured: false, image: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=800&q=80' },
      { title: 'Himalayan Art Exhibition', slug: 'himalayan-art-exhibition-2024', description: 'A curated exhibition featuring works of 30 Nepali artists — paintings, sculptures, and digital art inspired by the Himalayas, Nepal\'s landscapes and culture.', category: 'Art & Exhibition', type: 'free', price: 0, venue: { name: 'Siddhartha Art Gallery', address: 'Baber Mahal Revisited', district: 'Kathmandu', province: 'Bagmati' }, startDate: new Date(now.getTime()+2*86400000), endDate: new Date(now.getTime()+9*86400000), startTime: '10:00', endTime: '18:00', capacity: 500, registeredCount: 178, organizer: org._id, organizerName: 'Sajilo Organizer', tags: ['art','exhibition','himalayan'], status: 'published', featured: false, image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&q=80' },
      { title: 'Digital Marketing Masterclass', slug: 'digital-marketing-masterclass-2024', description: 'Full-day intensive workshop on SEO, Social Media Marketing, Google Ads and Content Marketing for Nepali businesses. Certificate provided. Lunch included.', category: 'Education & Workshop', type: 'paid', price: 3500, venue: { name: 'IT Park Bhaktapur', address: 'Banepa Road', district: 'Bhaktapur', province: 'Bagmati' }, startDate: new Date(now.getTime()+12*86400000), endDate: new Date(now.getTime()+12*86400000), startTime: '09:00', endTime: '17:00', capacity: 60, registeredCount: 45, organizer: org._id, organizerName: 'Sajilo Organizer', tags: ['marketing','workshop','digital'], status: 'published', featured: false, image: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80' },
    ];
    for (const ev of events) await Event.create(ev);
    console.log('✅ Database seeded with admin, organizer and sample events');
  }
}

seedAdmin().catch(console.error);

// ── AUTH ──────────────────────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    await connectDB();
    const { name, email, password, phone, district } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    if (await User.findOne({ email })) return res.status(409).json({ error: 'Email already registered' });
    const user = await User.create({ name, email, password: bcrypt.hashSync(password, 10), phone, district, role: 'user' });
    res.json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    await connectDB();
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, district: user.district } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    await connectDB();
    const u = requireAuth(req, res); if (!u) return;
    const user = await User.findById(u.id).select('-password');
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PUBLIC EVENTS ─────────────────────────────────────────────────────────────
app.get('/api/events', async (req, res) => {
  try {
    await connectDB();
    const { category, district, type, search, featured, page = 1, limit = 9, sort = 'date' } = req.query;
    const query = { status: 'published' };
    if (category) query.category = category;
    if (district) query['venue.district'] = district;
    if (type) query.type = type;
    if (featured === 'true') query.featured = true;
    if (search) query.$or = [{ title: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }, { tags: new RegExp(search, 'i') }];
    const sortObj = sort === 'popular' ? { views: -1 } : sort === 'price' ? { price: 1 } : { startDate: 1 };
    const total = await Event.countDocuments(query);
    const events = await Event.find(query).sort(sortObj).skip((page - 1) * limit).limit(Number(limit));
    res.json({ events, total, pages: Math.ceil(total / limit), page: Number(page) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/events/:slug', async (req, res) => {
  try {
    await connectDB();
    const event = await Event.findOne({ slug: req.params.slug, status: 'published' });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    event.views++;
    await event.save();
    res.json(event);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/meta', async (req, res) => {
  try {
    await connectDB();
    const totalEvents = await Event.countDocuments({ status: 'published' });
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const upcoming = await Event.countDocuments({ status: 'published', startDate: { $gte: new Date() } });
    res.json({ totalEvents, totalBookings, totalUsers, upcoming, categories: EVENT_CATEGORIES, districts: NEPAL_DISTRICTS, provinces: NEPAL_PROVINCES, catIcons: CAT_ICONS });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/categories-count', async (req, res) => {
  try {
    await connectDB();
    const result = await Event.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
    res.json(result.map(r => ({ name: r._id, count: r.count, icon: CAT_ICONS[r._id] || '🎉' })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── BOOKINGS ──────────────────────────────────────────────────────────────────
app.post('/api/bookings', async (req, res) => {
  try {
    await connectDB();
    const u = requireAuth(req, res); if (!u) return;
    const { eventId, quantity = 1, paymentMethod } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (event.isFull) return res.status(400).json({ error: 'Event is fully booked' });
    const existing = await Booking.findOne({ event: eventId, user: u.id, status: 'confirmed' });
    if (existing) return res.status(409).json({ error: 'You have already registered for this event' });
    const user = await User.findById(u.id);
    const ticketCode = 'SNE-' + Math.random().toString(36).toUpperCase().slice(2, 8);
    const totalAmount = event.price * quantity;
    const booking = await Booking.create({ event: eventId, eventTitle: event.title, user: u.id, userName: user.name, userEmail: user.email, userPhone: user.phone, quantity, totalAmount, paymentMethod: event.type === 'free' ? 'free' : (paymentMethod || 'esewa'), paymentStatus: event.type === 'free' ? 'paid' : 'pending', status: 'confirmed', ticketCode });
    event.registeredCount += quantity;
    if (event.registeredCount >= event.capacity) event.isFull = true;
    await event.save();
    res.json(booking);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/my-bookings', async (req, res) => {
  try {
    await connectDB();
    const u = requireAuth(req, res); if (!u) return;
    const bookings = await Booking.find({ user: u.id }).populate('event', 'title slug startDate venue image category').sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── ORGANIZER ─────────────────────────────────────────────────────────────────
app.get('/api/organizer/events', async (req, res) => {
  try {
    await connectDB();
    const u = requireOrganizer(req, res); if (!u) return;
    const events = u.role === 'admin'
      ? await Event.find().sort({ createdAt: -1 })
      : await Event.find({ organizer: u.id }).sort({ createdAt: -1 });
    res.json(events);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/organizer/events', async (req, res) => {
  try {
    await connectDB();
    const u = requireOrganizer(req, res); if (!u) return;
    const user = await User.findById(u.id);
    const { title, ...rest } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const event = await Event.create({ title, slug, organizer: u.id, organizerName: user.name, organizerEmail: user.email, organizerPhone: user.phone, ...rest });
    res.json(event);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/organizer/events/:id', async (req, res) => {
  try {
    await connectDB();
    const u = requireOrganizer(req, res); if (!u) return;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Not found' });
    if (u.role !== 'admin' && event.organizer.toString() !== u.id) return res.status(403).json({ error: 'Not your event' });
    Object.assign(event, req.body);
    await event.save();
    res.json(event);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/organizer/events/:id', async (req, res) => {
  try {
    await connectDB();
    const u = requireOrganizer(req, res); if (!u) return;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Not found' });
    if (u.role !== 'admin' && event.organizer.toString() !== u.id) return res.status(403).json({ error: 'Not your event' });
    await event.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/organizer/events/:id/bookings', async (req, res) => {
  try {
    await connectDB();
    const u = requireOrganizer(req, res); if (!u) return;
    const bookings = await Booking.find({ event: req.params.id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── ADMIN ─────────────────────────────────────────────────────────────────────
app.get('/api/admin/stats', async (req, res) => {
  try {
    await connectDB();
    const u = requireAdmin(req, res); if (!u) return;
    const [totalEvents, publishedEvents, totalBookings, totalUsers, totalRevenue, recentEvents] = await Promise.all([
      Event.countDocuments(), Event.countDocuments({ status: 'published' }),
      Booking.countDocuments(), User.countDocuments({ role: { $ne: 'admin' } }),
      Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Event.find().sort({ createdAt: -1 }).limit(5)
    ]);
    res.json({ totalEvents, publishedEvents, totalBookings, totalUsers, revenue: totalRevenue[0]?.total || 0, recentEvents });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/admin/users', async (req, res) => {
  try {
    await connectDB();
    const u = requireAdmin(req, res); if (!u) return;
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    await connectDB();
    const u = requireAdmin(req, res); if (!u) return;
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/admin/bookings', async (req, res) => {
  try {
    await connectDB();
    const u = requireAdmin(req, res); if (!u) return;
    const bookings = await Booking.find().sort({ createdAt: -1 }).limit(100);
    res.json(bookings);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/admin/events/:id/feature', async (req, res) => {
  try {
    await connectDB();
    const u = requireAdmin(req, res); if (!u) return;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Not found' });
    event.featured = !event.featured;
    await event.save();
    res.json(event);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/admin/events/:id/status', async (req, res) => {
  try {
    await connectDB();
    const u = requireAdmin(req, res); if (!u) return;
    const event = await Event.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(event);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// SPA fallback
app.get('/admin*', (req, res) => res.sendFile(path.join(__dirname, 'public/admin/index.html')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public/index.html')));

const PORT = process.env.PORT || 7000;
app.listen(PORT, () => console.log(`\n🎉 Sajilo Events Nepal running at http://localhost:${PORT}\n   Admin: http://localhost:${PORT}/admin  (admin@sajilo.com.np / admin123)\n`));

module.exports = app;
