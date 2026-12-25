import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  relation: { type: String, required: true, trim: true, maxlength: 40 },
  dob: { type: String, trim: true, maxlength: 20 },
  age: { type: Number, min: 0, max: 130 },
  gender: { type: String, trim: true, maxlength: 20 },
  bloodGroup: { type: String, trim: true, maxlength: 10 },
}, { timestamps: true });

export default mongoose.model('FamilyMember', familyMemberSchema);

