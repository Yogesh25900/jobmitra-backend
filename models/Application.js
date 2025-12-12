import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['applied', 'shortlisted', 'rejected'], default: 'applied' },
  appliedAt: { type: Date, default: Date.now },
  matchScore: { type: Number, default: 0 }
});

export default mongoose.model('Application', applicationSchema);
