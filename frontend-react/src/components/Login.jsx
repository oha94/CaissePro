import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Retrieve CSRF cookie first (Sanctum SPA standard)
            await axios.get('http://localhost:8000/sanctum/csrf-cookie', { withCredentials: true });

            // Attempt login (using the axios instance that sends credentials)
            // We use /login here relative to baseURL ('http://localhost:8000/api') -> 'http://localhost:8000/api/login'
            // This matches the manual route we defined in api.php
            await api.post('/login', { email, password });

            // If successful, we can navigate to dashboard
            navigate('/');
        } catch (err) {
            console.error(err);
            if (err.response && (err.response.status === 422 || err.response.status === 401)) {
                setError('Email ou mot de passe incorrect.');
            } else {
                setError('Erreur de connexion. Vérifiez le serveur.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden">
                <div className="bg-brand-500 p-8 text-center">
                    <div className="w-16 h-16 bg-white rounded-2xl mx-auto flex items-center justify-center text-brand-500 font-bold text-2xl shadow-lg mb-4">
                        CP
                    </div>
                    <h1 className="text-2xl font-bold text-white">Connexion Admin</h1>
                    <p className="text-brand-100 mt-2">Accédez à votre espace de gestion</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium text-center">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                        <input
                            type="email"
                            required
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800"
                            placeholder="exemple@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Mot de passe</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-500/30 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Connexion...' : 'Se connecter'}
                    </button>

                    <div className="text-center pt-2">
                        <a href="/menu/1" className="text-sm text-slate-400 hover:text-brand-500 transition-colors">
                            Accéder au Menu Client (Public)
                        </a>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
