import Nomination from '../models/Nomination.js';
import Employee from '../models/Employee.js';
import Card from '../models/Card.js';

// --- Request Correction ---
export const requestCorrection = async (req, res) => {
    try {
        const { nominationId } = req.params;
        const { requestedFields, remarks } = req.body;
        if (!requestedFields || !Array.isArray(requestedFields) || requestedFields.length === 0) {
            return res.status(400).json({ message: 'At least one field must be specified' });
        }

        const nomination = await Nomination.findById(nominationId);
        if (!nomination) return res.status(404).json({ message: 'Nomination not found' });

        nomination.correctionRequest = {
            requestedFields,
            remarks,
            requestedBy: req.user._id,
            requestedAt: new Date(),
            resolved: false,
        };
        nomination.status = 'correction_requested';
        await nomination.save();

        res.json(nomination);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- Issue Card (only if status = 'ready_for_card') ---
export const issueCard = async (req, res) => {
    try {
        const { nominationId } = req.params;
        const { validityMonths } = req.body;
        /*if (!validityMonths) return res.status(400).json({ message: 'Validity months required' });*/
        if (validityMonths === undefined || validityMonths === null) {
            return res.status(400).json({ message: 'Validity months required' });
        }

        const nomination = await Nomination.findById(nominationId).populate('employee');
        if (!nomination) return res.status(404).json({ message: 'Nomination not found' });

        // Enforce status
        if (nomination.status !== 'ready_for_card') {
            return res.status(400).json({ message: 'Nomination is not ready for card issuance' });
        }
        if (nomination.cardIssued) {
            return res.status(400).json({ message: 'Card already issued' });
        }

        const employee = nomination.employee;
        const card = await Card.create({
            employee: employee._id,
            name: `${employee.firstName} ${employee.lastName}`,
            contractorName: employee.contractorName || '',
            jobTitle: employee.jobTitle,
            workLocation: employee.workLocation,
            dateOfBirth: employee.dateOfBirth,
            bloodGroup: employee.bloodGroup,
            contactNumber: employee.phone,
            validityMonths,
            issuedBy: req.user._id,
            trainingType: nomination.trainingType,
        });

        nomination.cardIssued = true;
        nomination.cardId = card._id;
        nomination.status = 'card_issued';
        await nomination.save();

        res.json({ card, nomination });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- Get Pending Cards (sent to security but not yet issued) ---
export const getPendingCards = async (req, res) => {
    try {
        const nominations = await Nomination.find({
            sentToSecurity: true,
            cardIssued: false,
            status: 'ready_for_card',  // explicitly only those ready
        })
            .populate('employee')
            .populate('schedule', 'title');
        res.json(nominations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};