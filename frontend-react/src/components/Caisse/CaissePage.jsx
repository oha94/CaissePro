import React, { useState, useEffect } from 'react';
import OpenSessionForm from './OpenSessionForm';
import PaymentInterface from './PaymentInterface';
import api from '../../services/api';

const CaissePage = () => {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchSession = async () => {
        try {
            const response = await api.get('/caisse/status');
            setSession(response.data.session);
        } catch (error) {
            console.error("Failed to check session", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSession();
    }, []);

    if (loading) {
        return <div className="p-10 text-center text-slate-400">Chargement...</div>;
    }

    return (
        <div className="h-full">
            {!session ? (
                <OpenSessionForm onSessionOpened={setSession} />
            ) : (
                <PaymentInterface session={session} onSessionClosed={() => setSession(null)} />
            )}
        </div>
    );
};

export default CaissePage;
