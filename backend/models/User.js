import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['Trainer', 'Department Head', 'Nominator', 'Internal Trainer', 'Safety', 'Security'],
        required: true
    },
    department: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('User', userSchema);