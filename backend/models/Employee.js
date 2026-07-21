import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
    coaNumber: { type: Number, unique: true },
    firstName: { type: String, required: true },
    middleName: { type: String },
    lastName: { type: String, required: true },
    fullName: { type: String },
    contractorName: { type: String, required: true },
    workLocation: { type: String, required: true },
    workActivity: { type: String, default: null },
    dob: { type: Date, required: true },
    bloodGroup: { type: String },
    contactNumber: { type: String, required: true },
    designation: { type: String, required: true },
    // ✅ NEW FIELD: Employee Type
    employeeType: {
        type: String,
        enum: ['Employee', 'Contractor', 'Other'],
        required: true,
        default: 'Employee'
    },
    nominator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: String, required: true },
    documents: [{
        name: { type: String, required: true },
        fileUrl: { type: String, required: true }
    }],
    validity: [{
        trainingType: String,
        validityMonths: Number,
        trainingDate: Date,
        validUpto: Date,
        authorityName: String
    }],
    trainingHistory: [{
        scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule' },
        status: {
            type: String,
            enum: ['Nominated', 'Approved', 'Card Requested', 'Rejected by Security', 'Correction Submitted', 'Card Issued'],
            default: 'Nominated'
        },
        attendance: { type: String, enum: ['Present', 'Absent', 'Pending'], default: 'Pending' },
        marks: { type: Number, default: null },
        passed: { type: Boolean, default: null },
        securityFeedback: { type: String, default: null }
    }],
    photo: { type: String, default: null },
    aadhar: { type: String, default: null },
}, { timestamps: true });

// Pre-save hook to generate fullName
employeeSchema.pre('save', async function() {
    this.fullName = `${this.firstName} ${this.middleName ? this.middleName + ' ' : ''}${this.lastName}`.trim();
});

export default mongoose.model('Employee', employeeSchema);