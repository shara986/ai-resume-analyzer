import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = ({ children }) => {
    const location = useLocation();
    const isAnalyzePage = location.pathname === '/analyze' || location.pathname === '/login' || location.pathname === '/signup';

    return (
        <div className="min-h-screen flex flex-col corporate-bg">
            {!isAnalyzePage && <Navbar />}
            <main className={`flex-grow relative z-10 ${!isAnalyzePage ? 'container mx-auto px-4 py-4' : ''}`}>
                {children}
            </main>
            {!isAnalyzePage && <Footer />}
        </div>
    );
};

export default Layout;
