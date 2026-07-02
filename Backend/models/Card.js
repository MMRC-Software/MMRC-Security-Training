import mongoose from 'mongoose';

const renewalSchema = new mongoose.Schema({
    renewalDate: { type: Date, required: true },
    validityMonths: { type: Number, required: true },
    issuingAuthority: { type: String, required: true },
});

const cardSchema = new mongoose.Schema(
    {
        employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, unique: true },
        name: { type: String, required: true },
        contractorName: String,
        jobTitle: { type: String, required: true },
        workLocation: { type: String, required: true },
        dateOfBirth: { type: Date, required: true },
        bloodGroup: { type: String },
        contactNumber: { type: String, required: true },
        issuedOn: { type: Date, default: Date.now },
        validityMonths: { type: Number, required: true },
        renewals: [renewalSchema],
        issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        // NEW: training type (COA, PIC, Others) – for renewal restriction
        trainingType: { type: String, enum: ['COA', 'PIC', 'Others'], required: true },
    },
    { timestamps: true }
);

const Card = mongoose.model('Card', cardSchema);
export default Card;