import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import Dashboard from './components/Dashboard';

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
    // This is a safety check. 
    // Ideally this should trigger a UI error if missing, but console error is fine for dev.
    console.error("Missing Clerk Publishable Key - Set VITE_CLERK_PUBLISHABLE_KEY in .env");
}

function App() {
    return (
        <ClerkProvider publishableKey={clerkPubKey}>
            <Router>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                </Routes>
            </Router>
        </ClerkProvider>
    );
}

export default App;
