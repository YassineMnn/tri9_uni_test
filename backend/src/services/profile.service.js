const mongoose = require('mongoose');
const profileSchema = new mongoose.Schema({
  userId: { type: Number, required: true, unique: true, index: true },
  fullName: { type: String, default: '' },
  phone: { type: String, default: '' },
  preferences: { type: [String], default: [] }
}, { timestamps: true });
const Profile = mongoose.model('Profile', profileSchema);
module.exports = Profile;
