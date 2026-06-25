import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        head: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // the dept_head user
    },
    { timestamps: true }
);

const Department = mongoose.model('Department', departmentSchema);
export default Department;