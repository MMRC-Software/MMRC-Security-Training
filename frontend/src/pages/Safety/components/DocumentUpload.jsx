import { useState } from 'react';
import * as safetyService from '../../../services/safetyService';

const DocumentUpload = ({ assignment, onClose }) => {
    const [file, setFile] = useState(null);
    const [uploadedBy, setUploadedBy] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return;
        const formData = new FormData();
        formData.append('document', file);
        formData.append('uploadedBy', uploadedBy);
        await safetyService.uploadDocument(assignment._id, formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Upload Document</h3>
                <form onSubmit={handleSubmit}>
                    <input type="file" onChange={(e) => setFile(e.target.files[0])} className="w-full border p-2 rounded mt-2" required />
                    <input type="text" value={uploadedBy} onChange={(e) => setUploadedBy(e.target.value)} placeholder="Uploaded By" className="w-full border p-2 rounded mt-2" required />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Upload</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DocumentUpload;