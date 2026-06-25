import { useState, useEffect } from 'react';
import * as trainingService from '../../../services/trainingService';

const ScheduleForm = ({ initialData, onClose }) => {
    const [form, setForm] = useState({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        location: '',
        capacity: 1,
        nominationStartDate: '',
        nominationEndDate: '',
        createdBy: '',
    });

    useEffect(() => {
        if (initialData) {
            setForm({
                ...initialData,
                startDate: initialData.startDate?.slice(0, 16),
                endDate: initialData.endDate?.slice(0, 16),
                nominationStartDate: initialData.nominationStartDate?.slice(0, 16),
                nominationEndDate: initialData.nominationEndDate?.slice(0, 16),
            });
        }
    }, [initialData]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (initialData?._id) {
            await trainingService.updateSchedule(initialData._id, form);
        } else {
            await trainingService.createSchedule(form);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md overflow-y-auto max-h-screen">
                <h3 className="text-lg font-bold mb-4">{initialData ? 'Edit' : 'Add'} Schedule</h3>
                <form onSubmit={handleSubmit}>
                    <input name="title" value={form.title} onChange={handleChange} placeholder="Title" className="w-full border p-2 rounded mt-2" required />
                    <input name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full border p-2 rounded mt-2" />
                    <input name="startDate" type="datetime-local" value={form.startDate} onChange={handleChange} className="w-full border p-2 rounded mt-2" required />
                    <input name="endDate" type="datetime-local" value={form.endDate} onChange={handleChange} className="w-full border p-2 rounded mt-2" required />
                    <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="w-full border p-2 rounded mt-2" required />
                    <input name="capacity" type="number" value={form.capacity} onChange={handleChange} placeholder="Capacity" className="w-full border p-2 rounded mt-2" required min="1" />
                    <hr className="my-3" />
                    <h4 className="font-semibold">Nomination Window</h4>
                    <input name="nominationStartDate" type="datetime-local" value={form.nominationStartDate} onChange={handleChange} className="w-full border p-2 rounded mt-2" required />
                    <input name="nominationEndDate" type="datetime-local" value={form.nominationEndDate} onChange={handleChange} className="w-full border p-2 rounded mt-2" required />
                    <input name="createdBy" value={form.createdBy} onChange={handleChange} placeholder="Created By (Name)" className="w-full border p-2 rounded mt-2" required />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ScheduleForm;