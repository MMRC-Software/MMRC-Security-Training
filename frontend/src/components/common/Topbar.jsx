import { FaBars } from 'react-icons/fa';
import logo from '../../assets/logo.svg'; // place your logo in src/assets/logo.png

const Topbar = ({ toggleDrawer }) => {
    return (
        <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between border-b">
            <div className="flex items-center space-x-4">
                <button onClick={toggleDrawer} className="text-gray-600 hover:text-gray-900">
                    <FaBars size={24} />
                </button>
                <img src={logo} alt="Logo" className="h-10 w-auto" />
            </div>
            <div className="text-sm text-gray-600">
                <span>Welcome</span>
            </div>
        </header>
    );
};

export default Topbar;