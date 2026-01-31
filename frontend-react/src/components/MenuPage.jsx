import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

const MenuPage = () => {
    const { restaurantId } = useParams();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!restaurantId) return;
            setLoading(true);
            try {
                // We need to pass the restaurant context explicitly because the Interceptor relies on localStorage
                // which might be set to something else if an Admin is viewing this on the same machine.
                // Best way: Pass header in config for these specific calls.
                const config = {
                    headers: { 'X-Restaurant-ID': restaurantId }
                };

                const catsRes = await api.get('/categories', config);
                const prodsRes = await api.get('/products', config);

                // Organize products by category
                const cats = catsRes.data.map(cat => ({
                    ...cat,
                    products: prodsRes.data.filter(p => p.categorie_id === cat.id)
                }));

                setCategories(cats);
            } catch (error) {
                console.error("Failed to load menu", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [restaurantId]);

    if (loading) return <div className="text-center py-10 text-slate-400">Chargement du menu...</div>;

    return (
        <div className="space-y-10">
            {categories.map(category => (
                <div key={category.id} className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-800 border-b border-slate-200 pb-2">{category.name}</h2>

                    <div className="grid gap-4">
                        {category.products.map(product => (
                            <div key={product.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4">
                                {product.image && (
                                    <img src={product.image} alt={product.name} className="w-20 h-20 bg-slate-200 rounded-xl object-cover" />
                                )}
                                <div className="flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="font-bold text-slate-800">{product.name}</h3>
                                        <p className="text-sm text-slate-500 line-clamp-2 mt-1">{product.description}</p>
                                    </div>
                                    <div className="flex items-center justify-between mt-3">
                                        <span className="font-bold text-brand-500">{parseFloat(product.price).toFixed(0)} FCFA</span>
                                        <button className="bg-brand-50 text-brand-600 p-2 rounded-lg hover:bg-brand-100 transition-colors">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                                <path fillRule="evenodd" d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {category.products.length === 0 && (
                            <p className="text-sm text-slate-400 italic">Aucun produit dans cette catégorie.</p>
                        )}
                    </div>
                </div>
            ))}

            {categories.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-slate-500">Aucun menu disponible pour le moment.</p>
                </div>
            )}
        </div>
    );
};

export default MenuPage;
