const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Trainer = require('./models/Trainer');
const Class = require('./models/Class');
const Booking = require('./models/Booking');
const Membership = require('./models/Membership');
const Tag = require('./models/Tag');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gymdb';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear all
  await Promise.all([User, Trainer, Class, Booking, Membership, Tag].map(M => M.deleteMany({})));

  // Users
  const adminPass = await bcrypt.hash('admin123', 10);
  const memberPass = await bcrypt.hash('member123', 10);

  const admin = await User.create({ username: 'admin', email: 'admin@gym.com', password: adminPass, role: 'admin' });
  const alice = await User.create({ username: 'alice', email: 'alice@gym.com', password: memberPass, role: 'member' });
  const bob = await User.create({ username: 'bob', email: 'bob@gym.com', password: memberPass, role: 'member' });
  const carol = await User.create({ username: 'carol', email: 'carol@gym.com', password: memberPass, role: 'member' });

  // Trainers
  const t1 = await Trainer.create({ name: 'Sarah Johnson', specialization: 'Yoga', bio: 'Certified yoga instructor with 8 years of experience.', phone: '+1 555-0101', email: 'sarah@gym.com' });
  const t2 = await Trainer.create({ name: 'Mike Chen', specialization: 'CrossFit', bio: 'Former athlete turned personal trainer, specializing in HIIT.', phone: '+1 555-0102', email: 'mike@gym.com' });
  const t3 = await Trainer.create({ name: 'Emma Rodriguez', specialization: 'Pilates', bio: 'Pilates instructor focused on core strength and flexibility.', phone: '+1 555-0103', email: 'emma@gym.com' });
  const t4 = await Trainer.create({ name: 'David Park', specialization: 'Cardio', bio: 'Cardio specialist with certifications in Zumba and aerobics.', phone: '+1 555-0104', email: 'david@gym.com' });

  // Classes
  const now = new Date();
  const future = (days, hours = 9) => new Date(now.getTime() + days * 86400000 + hours * 3600000);

  const c1 = await Class.create({ title: 'Morning Yoga', type: 'yoga', trainerId: t1._id, schedule: future(1, 7), duration: 60, capacity: 15 });
  const c2 = await Class.create({ title: 'Power CrossFit', type: 'cardio', trainerId: t2._id, schedule: future(1, 10), duration: 45, capacity: 20 });
  const c3 = await Class.create({ title: 'Core Pilates', type: 'pilates', trainerId: t3._id, schedule: future(2, 9), duration: 50, capacity: 12 });
  const c4 = await Class.create({ title: 'Zumba Party', type: 'cardio', trainerId: t4._id, schedule: future(2, 18), duration: 60, capacity: 25 });
  const c5 = await Class.create({ title: 'Evening Yoga', type: 'yoga', trainerId: t1._id, schedule: future(3, 19), duration: 60, capacity: 15 });
  const c6 = await Class.create({ title: 'Strength Training', type: 'strength', trainerId: t2._id, schedule: future(4, 8), duration: 90, capacity: 10 });
  const c7 = await Class.create({ title: 'Flexibility Flow', type: 'pilates', trainerId: t3._id, schedule: future(5, 11), duration: 45, capacity: 15 });

  // Bookings
  await Booking.create({ userId: alice._id, classId: c1._id, status: 'confirmed' });
  await Booking.create({ userId: alice._id, classId: c3._id, status: 'confirmed' });
  await Booking.create({ userId: alice._id, classId: c5._id, status: 'cancelled' });
  await Booking.create({ userId: bob._id, classId: c2._id, status: 'confirmed' });
  await Booking.create({ userId: bob._id, classId: c6._id, status: 'confirmed' });
  await Booking.create({ userId: carol._id, classId: c4._id, status: 'confirmed' });

  // Memberships
  const start = new Date();
  const end1 = new Date(start); end1.setMonth(end1.getMonth() + 3);
  const end2 = new Date(start); end2.setFullYear(end2.getFullYear() + 1);

  await Membership.create({ userId: alice._id, plan: 'premium', startDate: start, endDate: end2, isActive: true });
  await Membership.create({ userId: bob._id, plan: 'standard', startDate: start, endDate: end1, isActive: true });
  await Membership.create({ userId: carol._id, plan: 'basic', startDate: start, endDate: end1, isActive: true });

  // Tags
  await Tag.create({ label: 'beginner', classIds: [c1._id, c3._id, c7._id] });
  await Tag.create({ label: 'high-intensity', classIds: [c2._id, c6._id] });
  await Tag.create({ label: 'morning', classIds: [c1._id, c2._id, c3._id] });
  await Tag.create({ label: 'evening', classIds: [c4._id, c5._id] });

  console.log('✅ Seed complete!');
  console.log('Admin login: admin@gym.com / admin123');
  console.log('Member login: alice@gym.com / member123');
  mongoose.disconnect();
}

seed().catch(err => { console.error(err); mongoose.disconnect(); });
