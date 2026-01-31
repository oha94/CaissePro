import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    BanknotesIcon,
    CreditCardIcon,
    CalendarIcon,
    MagnifyingGlassIcon,
    UserIcon,
    BuildingStorefrontIcon
} from '@heroicons/react/24/solid';

const SalesHistory = () => {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Default to today for both start and end
    const today = new Date().toISOString().split('T')[0];
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);

    useEffect(() => {
        const fetchSales = async () => {
            setLoading(true);
            try {
                // Send date range
                const response = await api.get('/caisse/orders/history', {
                    params: {
                        start_date: startDate,
                        end_date: endDate
                    }
                });
                setSales(response.data);
            } catch (error) {
                console.error("Erreur chargement ventes", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSales();
    }, [startDate, endDate]);

    // Calculate Period Total
    const periodTotal = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);

    const filteredSales = sales.filter(sale =>
    (sale.id.toString().includes(searchTerm) ||
        sale.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.payments?.[0]?.payment_method?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const getPaymentLabel = (method) => {
        switch (method) {
            case 'cash': return 'Espèces';
            case 'card': return 'Carte';
            case 'wave': return 'Wave';
            case 'orange_money': return 'Orange Money';
            case 'mtn_money': return 'MTN Money';
            case 'moov_money': return 'Moov Money';
            default: return method;
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Historique des Ventes</h1>
                    <p className="text-slate-500 mt-1">Consultez les dernières transactions (Réservé Manager)</p>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-bold uppercase">Total Période :</span>
                        <span className="text-xl font-bold text-brand-600">{periodTotal.toFixed(0)} FCFA</span>
                    </div>

                    <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-slate-400 pl-2">Du</span>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="px-2 py-1 bg-transparent focus:outline-none font-bold text-slate-700 text-sm"
                        />
                        <span className="text-xs font-bold text-slate-400">Au</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="px-2 py-1 bg-transparent focus:outline-none font-bold text-slate-700 text-sm"
                        />
                    </div>

                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                        <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex-1 flex flex-col">
                <div className="overflow-y-auto flex-1">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 font-bold text-sm uppercase sticky top-0">
                            <tr>
                                <th className="p-6">ID</th>
                                <th className="p-6">Date</th>
                                <th className="p-6">Type / Table</th>
                                <th className="p-6">Caissier</th>
                                <th className="p-6">Paiement</th>
                                <th className="p-6 text-right">Montant</th>
                                <th className="p-6 text-center">Statut</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="7" className="p-10 text-center text-slate-400">Chargement...</td></tr>
                            ) : filteredSales.length === 0 ? (
                                <tr><td colSpan="7" className="p-10 text-center text-slate-400">Aucune vente trouvée</td></tr>
                            ) : (
                                filteredSales.map(sale => (
                                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-6 font-bold text-slate-700">#{sale.id}</td>
                                        <td className="p-6 text-slate-500">
                                            <div className="flex items-center gap-2">
                                                <CalendarIcon className="w-4 h-4 text-slate-400" />
                                                {new Date(sale.created_at).toLocaleDateString()}
                                                <span className="text-xs ml-1">{new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </td>
                                        <td className="p-6 font-medium text-slate-700">
                                            {sale.table ? `Table ${sale.table.number}` : 'Comptoir'}
                                        </td>
                                        <td className="p-6 text-slate-500">
                                            <div className="flex items-center gap-2">
                                                <UserIcon className="w-4 h-4 text-slate-400" />
                                                {sale.user?.name || 'Inconnu'}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold capitalize">
                                                {getPaymentLabel(sale.payments?.[0]?.payment_method || 'N/A')}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right font-bold text-slate-800">
                                            {parseFloat(sale.total).toFixed(0)} FCFA
                                        </td>
                                        <td className="p-6 text-center">
                                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                                                Payée
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SalesHistory;
