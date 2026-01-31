import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PencilSquareIcon, PlusIcon } from '@heroicons/react/24/solid';
import api from '../services/api';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products');
                setProducts(response.data);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) return <div className="flex h-96 items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Catalogue</h2>
                    <p className="text-gray-500 mt-1">Gérez l'ensemble de vos produits.</p>
                </div>
                <Link
                    to="/products/new"
                    className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                >
                    <PlusIcon className="h-5 w-5" />
                    Ajouter un produit
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                    <div key={product.id} className="card-modern group flex flex-col overflow-hidden">
                        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                            {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-4xl bg-gray-50 text-gray-300">
                                    🍔
                                </div>
                            )}
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur text-brand-900 font-bold px-3 py-1 rounded-full shadow-sm text-sm border border-white">
                                {new Intl.NumberFormat('fr-FR').format(product.price)} FCFA
                            </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                            <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-indigo-600 transition-colors">{product.name}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{product.description}</p>

                            <Link
                                to={`/products/${product.id}/edit`}
                                className="w-full py-2.5 rounded-lg border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 transition-colors flex items-center justify-center gap-2"
                            >
                                <PencilSquareIcon className="h-4 w-4" />
                                Éditer
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
            {products.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                    <p className="text-gray-500">Aucun produit trouvé. Commencez par en ajouter un.</p>
                </div>
            )}
        </div>
    );
};

export default ProductList;
