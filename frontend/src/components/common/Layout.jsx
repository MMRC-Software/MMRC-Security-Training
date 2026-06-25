import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = ({ children }) => {
    const [open, setOpen] = useState(false);

    const toggleDrawer = () => setOpen(!open);
    const closeDrawer = () => setOpen(false);

    return (
        <div className="min-h-screen bg-white flex">
            {/* Overlay backdrop */}
            {open && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40"
                    onClick={closeDrawer}
                />
            )}
            {/* Sidebar */}
            <div
                className={`fixed inset-y-0 left-0 z-50 transform ${
                    open ? 'translate-x-0' : '-translate-x-full'
                } transition-transform duration-300 ease-in-out w-64 bg-white shadow-lg`}
            >
                <Sidebar onClose={closeDrawer} />
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col ml-0 transition-all duration-300">
                <Topbar toggleDrawer={toggleDrawer} />
                <main className="p-6 bg-white flex-1">{children}</main>
            </div>
        </div>
    );
};

export default Layout;