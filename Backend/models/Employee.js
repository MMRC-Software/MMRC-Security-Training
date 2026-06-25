import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
    {
            firstName: { type: String, required: true },
            lastName: { type: String, required: true },
            email: { type: String, required: true, unique: true },
            phone: { type: String, required: true },
            dateOfBirth: { type: Date, required: true },
            bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
            jobTitle: { type: String, required: true },
            contractorName: { type: String },
            workLocation: { type: String, required: true },
            department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
            // New document fields
            aadharPhoto: { type: String }, // URL
            panPhoto: { type: String },
            photo: { type: String },
    },
    { timestamps: true }
);

const Employee = mongoose.model('Employee', employeeSchema);
export default Employee;