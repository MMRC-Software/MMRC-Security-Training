import Organization from '../models/Organization.js';

// @desc    Create a new organization
// @route   POST /api/organizations
export const createOrganization = async (req, res) => {
    try {
        const org = await Organization.create(req.body);
        res.status(201).json(org);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all organizations
// @route   GET /api/organizations
export const getOrganizations = async (req, res) => {
    try {
        const orgs = await Organization.find();
        res.json(orgs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single organization
// @route   GET /api/organizations/:id
export const getOrganizationById = async (req, res) => {
    try {
        const org = await Organization.findById(req.params.id);
        if (!org) return res.status(404).json({ message: 'Organization not found' });
        res.json(org);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update organization
// @route   PUT /api/organizations/:id
export const updateOrganization = async (req, res) => {
    try {
        const org = await Organization.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!org) return res.status(404).json({ message: 'Organization not found' });
        res.json(org);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete organization
// @route   DELETE /api/organizations/:id
export const deleteOrganization = async (req, res) => {
    try {
        const org = await Organization.findByIdAndDelete(req.params.id);
        if (!org) return res.status(404).json({ message: 'Organization not found' });
        // Optionally delete all Departments and employees under it? We'll just delete the org.
        res.json({ message: 'Organization removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};