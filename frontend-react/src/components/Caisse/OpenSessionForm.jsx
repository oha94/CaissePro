import React, { useState } from 'react';
import { BanknotesIcon } from '@heroicons/react/24/solid';
import api from '../../services/api';

const OpenSessionForm = ({ onSessionOpened }) => {
    const [amount, setAmount] = useState('0');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/caisse/session/open', { opening_balance: parseFloat(amount) });
            onSessionOpened(response.data);
        } catch (error) {
            console.error(error);
            alert('Erreur lors de l\'ouverture de caisse');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center h-full">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden p-8 text-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <BanknotesIcon className="w-10 h-10 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Ouvrir la Caisse</h2>
                <p className="text-slate-400 mb-8">Veuillez indiquer le fond de caisse initial pour commencer la journée.</p>

                <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                        <label className="block text-left text-sm font-bold text-slate-700 mb-2">Fond de Caisse (FCFA)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Ouverture...' : 'Ouvrir la Session'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default OpenSessionForm;
