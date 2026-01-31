import React, { useState, useEffect } from 'react';
import {
    CreditCardIcon,
    BanknotesIcon,
    ClockIcon,
    CheckCircleIcon,
    TrashIcon,
    PlusIcon,
    MinusIcon,
    ShoppingBagIcon,
    ListBulletIcon,
    TableCellsIcon,
    ChevronDownIcon,
    PencilSquareIcon,
    ArrowRightCircleIcon,
    PrinterIcon
} from '@heroicons/react/24/solid';
import api from '../../services/api';

const PaymentInterface = ({ session, onSessionClosed }) => {
    // Mode: 'pos' (Caisse/Comptoir), 'taking_order' (Prise de Commande), 'orders' (Commandes Tables)
    const [mode, setMode] = useState('pos');

    // Data
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [pendingOrders, setPendingOrders] = useState([]);

    // State for POS
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [orderType, setOrderType] = useState('counter'); // 'counter' or 'table'
    const [salles, setSalles] = useState([]);
    const [selectedSalle, setSelectedSalle] = useState(null);
    const [selectedTable, setSelectedTable] = useState(null);

    // State for Pending Orders (Grouped by Table)
    const [selectedTableGroup, setSelectedTableGroup] = useState(null); // { tableId: ..., table: ..., orders: [], total: ... }
    const [showMMOptions, setShowMMOptions] = useState(false);
    const [showPosMMOptions, setShowPosMMOptions] = useState(false);
    const [loading, setLoading] = useState(false);

    // State for local user data
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('user'));
        } catch (e) {
            return null;
        }
    });

    // Initial Load
    useEffect(() => {
        fetchProductsAndCategories();
        fetchPendingOrders();
        refreshUserData();
    }, []);

    const refreshUserData = async () => {
        try {
            if (currentUser && !currentUser.restaurant) {
                // Fetch fresh user data
                const response = await api.get('/user');
                const freshUser = response.data;
                localStorage.setItem('user', JSON.stringify(freshUser));
                setCurrentUser(freshUser);
            }
        } catch (e) {
            console.error("Error refreshing user data", e);
        }
    };



    // Reset state on mode change
    useEffect(() => {
        if (mode === 'pos') {
            setOrderType('counter');
            setSelectedTable(null);
        } else if (mode === 'taking_order') {
            // Prise de Commande implies Table usually
            setOrderType('table');
        }
    }, [mode]);

    // Periodic Update for pending orders
    useEffect(() => {
        const interval = setInterval(fetchPendingOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchProductsAndCategories = async () => {
        try {
            const [catsRes, prodsRes, sallesRes] = await Promise.all([
                api.get('/categories'),
                api.get('/products'),
                api.get('/salles')
            ]);
            setCategories(catsRes.data);
            setProducts(prodsRes.data);
            setSalles(sallesRes.data);
            if (sallesRes.data.length > 0) setSelectedSalle(sallesRes.data[0]);
        } catch (error) {
            console.error("Failed to load POS data", error);
        }
    };

    const fetchPendingOrders = async () => {
        try {
            const response = await api.get('/caisse/orders/pending');
            setPendingOrders(response.data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        }
    };

    // POS Functions
    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                return [...prev, { product, quantity: 1 }];
            }
        });
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.product.id !== productId));
    };

    const updateQuantity = (productId, delta) => {
        setCart(prev => prev.map(item => {
            if (item.product.id === productId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }));
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    // Ticket Preview State
    const [pendingPayment, setPendingPayment] = useState(null); // { type: 'pos'|'table', payload: {...}, method: '...', displayName: '...', total: ... }

    // POS Functions - Refactored for Preview
    const handlePosPaymentRequest = (method) => {
        if (cart.length === 0) return;
        const methodLabel = method === 'cash' ? 'Espèces' : method === 'wave' ? 'Wave' : method === 'orange_money' ? 'Orange Money' : method === 'mtn_money' ? 'MTN Money' : 'Moov Money';

        setPendingPayment({
            type: 'pos',
            method: method,
            methodLabel: methodLabel,
            items: cart.map(item => ({ ...item, total: item.product.price * item.quantity })),
            total: cartTotal,
            displayName: orderType === 'table' ? `Table ${selectedTable?.number}` : 'Comptoir / À Emporter',
            payload: {
                items: cart.map(item => ({ id: item.product.id, quantity: item.quantity })),
                payment_method: method,
                amount: cartTotal,
                table_id: orderType === 'table' ? selectedTable?.id : null
            }
        });
    };

    // Table Payment Functions - Refactored for Preview
    const handleTablePaymentRequest = (method) => {
        if (!selectedTableGroup) return;
        const methodLabel = method === 'cash' ? 'Espèces' : method === 'wave' ? 'Wave' : method === 'orange_money' ? 'Orange Money' : method === 'mtn_money' ? 'MTN Money' : 'Moov Money';

        setPendingPayment({
            type: 'table',
            method: method,
            methodLabel: methodLabel,
            items: selectedTableGroup.orders.flatMap(o => o.items.map(i => ({
                product: { name: i.produit?.name || 'Produit' },
                quantity: i.quantity,
                total: i.total
            }))), // Flatten items for simple receipt list
            total: selectedTableGroup.total,
            displayName: `Table ${selectedTableGroup.table?.number || '?'}`,
            payload: {
                payment_method: method,
                amount: selectedTableGroup.total
            },
            url: `/caisse/table/${selectedTableGroup.tableId}/pay`
        });
    };

    const confirmPayment = async () => {
        if (!pendingPayment) return;
        setLoading(true);
        try {
            if (pendingPayment.type === 'pos') {
                await api.post('/caisse/order', pendingPayment.payload);
                setCart([]);
            } else {
                await api.post(pendingPayment.url, pendingPayment.payload);
                setSelectedTableGroup(null);
                fetchPendingOrders(); // Refresh immediately
            }
            alert('Paiement validé & Ticket imprimé !');
            setPendingPayment(null);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Erreur lors du paiement');
        } finally {
            setLoading(false);
        }
    };



    const handleCreateOrder = async () => {
        if (cart.length === 0) return;
        if (!selectedTable) {
            alert("Veuillez sélectionner une table pour la prise de commande.");
            return;
        }

        setLoading(true);
        try {
            await api.post('/caisse/order', {
                items: cart.map(item => ({ id: item.product.id, quantity: item.quantity })),
                // No payment_method or amount for taking order
                table_id: selectedTable.id
            });
            setCart([]);
            setSelectedTable(null); // Reset table
            alert('Commande envoyée en cuisine !');
            setMode('orders'); // Switch to orders view
            fetchPendingOrders();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Erreur lors de la création de la commande');
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSession = async () => {
        const amount = prompt("Entrez le montant de fermeture (Reel en caisse) :");
        if (amount === null) return;

        try {
            await api.post('/caisse/session/close', { closing_balance: parseFloat(amount) });
            onSessionClosed();
        } catch (error) {
            console.error(error);
            alert('Erreur fermeture');
        }
    };

    // Filtered Products
    const filteredProducts = products.filter(p => {
        const matchCat = selectedCategory === 'all' || p.categorie_id === selectedCategory;
        const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCat && matchSearch;
    });

    // Group pending orders by table
    const groupedOrders = pendingOrders.reduce((acc, order) => {
        const tableId = order.table_id || 'counter';
        if (!acc[tableId]) {
            acc[tableId] = {
                tableId: tableId,
                table: order.table,
                orders: [],
                total: 0,
                lastOrderTime: order.created_at
            };
        }
        acc[tableId].orders.push(order);
        acc[tableId].total += parseFloat(order.total);
        if (new Date(order.created_at) > new Date(acc[tableId].lastOrderTime)) {
            acc[tableId].lastOrderTime = order.created_at;
        }
        return acc;
    }, {});

    // Sort groups ?
    const sortedGroups = Object.values(groupedOrders).sort((a, b) => new Date(b.lastOrderTime) - new Date(a.lastOrderTime));

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            {/* Header / Tabs */}
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
                <div className="flex gap-2">
                    <button
                        onClick={() => setMode('pos')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${mode === 'pos'
                            ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                            : 'bg-white text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <ShoppingBagIcon className="w-5 h-5" />
                        Caisse / Comptoir
                    </button>
                    <button
                        onClick={() => setMode('taking_order')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${mode === 'taking_order'
                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                            : 'bg-white text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <PencilSquareIcon className="w-5 h-5" />
                        Prise de Commande
                    </button>
                    <button
                        onClick={() => setMode('orders')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${mode === 'orders'
                            ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                            : 'bg-white text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <ListBulletIcon className="w-5 h-5" />
                        Commandes Tables
                        {pendingOrders.length > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{pendingOrders.length}</span>
                        )}
                    </button>
                </div>

                <button
                    onClick={handleCloseSession}
                    className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors flex items-center gap-2"
                >
                    Fermer Caisse
                </button>
            </div>

            {/* Content POS or Taking Order */}
            {(mode === 'pos' || mode === 'taking_order') && (
                <div className="flex flex-1 gap-6 overflow-hidden">
                    {/* Left: Products */}
                    <div className="flex-[2] flex flex-col gap-4 overflow-hidden">
                        {/* Categories */}
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            <button
                                onClick={() => setSelectedCategory('all')}
                                className={`whitespace-nowrap px-4 py-2 rounded-xl font-bold text-sm transition-colors ${selectedCategory === 'all' ? 'bg-slate-800 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                Tout
                            </button>
                            {categories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`whitespace-nowrap px-4 py-2 rounded-xl font-bold text-sm transition-colors ${selectedCategory === cat.id ? 'bg-brand-500 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'
                                        }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>

                        {/* Search */}
                        <input
                            type="text"
                            placeholder="Rechercher un produit..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium outline-none focus:ring-2 focus:ring-brand-500"
                        />

                        {/* Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-20">
                            {filteredProducts.map(product => (
                                <button
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-brand-500 hover:shadow-md transition-all text-left group flex flex-col h-full"
                                >
                                    <div className="aspect-[4/3] bg-slate-50 rounded-xl mb-3 overflow-hidden">
                                        {product.image_url ? (
                                            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-2xl">🍔</div>
                                        )}
                                    </div>
                                    <h4 className="font-bold text-slate-800 text-sm mb-1 leading-tight">{product.name}</h4>
                                    <div className="mt-auto pt-2 flex items-center justify-between">
                                        <span className="text-brand-600 font-bold text-sm">{parseFloat(product.price).toFixed(0)} FCFA</span>
                                        <div className="w-6 h-6 bg-brand-50 rounded-full flex items-center justify-center text-brand-500 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                                            <PlusIcon className="w-4 h-4" />
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Cart */}
                    <div className="flex-1 bg-white rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 flex flex-col overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-xl font-bold text-slate-800 mb-4">Panier en cours</h3>

                            {/* Order Type Selector - Only show in POS mode, hide in taking_order (forced table) */}


                            {mode === 'taking_order' && (
                                <div className="bg-orange-50 text-orange-700 px-4 py-2 rounded-lg mb-4 text-sm font-bold flex items-center gap-2 border border-orange-100">
                                    <PencilSquareIcon className="w-5 h-5" />
                                    Mode Prise de Commande
                                </div>
                            )}

                            {/* Table Selection - Show if table mode OR taking_order mode */}
                            {(orderType === 'table' || mode === 'taking_order') && (
                                <div className="mb-4 grid grid-cols-2 gap-2">
                                    <div className="relative">
                                        <select
                                            value={selectedSalle?.id || ''}
                                            onChange={(e) => {
                                                const s = salles.find(s => s.id == e.target.value);
                                                setSelectedSalle(s);
                                                setSelectedTable(null);
                                            }}
                                            className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2 px-3 pr-8 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                                        >
                                            {salles.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                        <ChevronDownIcon className="w-4 h-4 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    </div>
                                    <div className="relative">
                                        <select
                                            value={selectedTable?.id || ''}
                                            onChange={(e) => {
                                                const t = selectedSalle?.tables.find(t => t.id == e.target.value);
                                                setSelectedTable(t);
                                            }}
                                            className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2 px-3 pr-8 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                                        >
                                            <option value="">Table...</option>
                                            {selectedSalle?.tables?.map(t => <option key={t.id} value={t.id}>Table {t.number}</option>)}
                                        </select>
                                        <ChevronDownIcon className="w-4 h-4 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    </div>
                                </div>
                            )}

                            <p className="text-slate-400 text-sm">{cart.reduce((noc, item) => noc + item.quantity, 0)} articles</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {cart.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-slate-300">
                                    <ShoppingBagIcon className="w-16 h-16 mb-4 opacity-20" />
                                    <p>Votre panier est vide</p>
                                </div>
                            )}
                            {cart.map(item => (
                                <div key={item.product.id} className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="w-16 h-16 bg-white rounded-lg flex-shrink-0 overflow-hidden">
                                        {item.product.image_url ? (
                                            <img src={item.product.image_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xl">🍔</div>
                                        )}
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-bold text-slate-700 text-sm line-clamp-1">{item.product.name}</h4>
                                            <button onClick={() => removeFromCart(item.product.id)} className="text-slate-400 hover:text-red-500">
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-3 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-sm">
                                                <button onClick={() => updateQuantity(item.product.id, -1)} className="text-slate-500 hover:text-brand-500"><MinusIcon className="w-3 h-3" /></button>
                                                <span className="font-bold text-sm text-slate-700 w-4 text-center">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.product.id, 1)} className="text-slate-500 hover:text-brand-500"><PlusIcon className="w-3 h-3" /></button>
                                            </div>
                                            <span className="font-bold text-slate-800 text-sm">{(item.product.price * item.quantity).toFixed(0)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-6 bg-slate-50 border-t border-slate-100">
                            <div className="flex justify-between items-center mb-6">
                                <span className="text-slate-500 font-medium">Total Commande</span>
                                <span className="text-2xl font-bold text-brand-600">{cartTotal.toFixed(0)} <span className="text-sm text-brand-400">FCFA</span></span>
                            </div>

                            {mode === 'pos' ? (
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowPosMMOptions(!showPosMMOptions)}
                                            disabled={cart.length === 0 || loading || (orderType === 'table' && !selectedTable)}
                                            className="flex items-center justify-center gap-2 py-4 bg-blue-100 text-blue-700 rounded-xl font-bold hover:bg-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full"
                                        >
                                            <CreditCardIcon className="w-5 h-5" />
                                            Mobile Money
                                        </button>
                                        {showPosMMOptions && (
                                            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-10 grid grid-cols-2 gap-2">
                                                <button onClick={() => { handlePosPaymentRequest('wave'); setShowPosMMOptions(false); }} className="p-2 rounded-lg bg-[#1dc4ff]/10 text-[#00aef0] font-bold hover:bg-[#1dc4ff]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/wave.png" alt="Wave" className="h-6 w-auto object-contain" />
                                                    Wave
                                                </button>
                                                <button onClick={() => { handlePosPaymentRequest('orange_money'); setShowPosMMOptions(false); }} className="p-3 rounded-lg bg-[#ff7900]/10 text-[#ff7900] font-bold hover:bg-[#ff7900]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/om.png" alt="OM" className="h-6 w-auto object-contain" />
                                                    Orange
                                                </button>
                                                <button onClick={() => { handlePosPaymentRequest('mtn_money'); setShowPosMMOptions(false); }} className="p-3 rounded-lg bg-[#ffcc00]/10 text-[#cca300] font-bold hover:bg-[#ffcc00]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/mtn.png" alt="MTN" className="h-6 w-auto object-contain" />
                                                    MTN
                                                </button>
                                                <button onClick={() => { handlePosPaymentRequest('moov_money'); setShowPosMMOptions(false); }} className="p-3 rounded-lg bg-[#0066cc]/10 text-[#0066cc] font-bold hover:bg-[#0066cc]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/moov.png" alt="Moov" className="h-6 w-auto object-contain" />
                                                    Moov
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handlePosPaymentRequest('cash')}
                                        disabled={cart.length === 0 || loading || (orderType === 'table' && !selectedTable)}
                                        className="flex items-center justify-center gap-2 py-4 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <BanknotesIcon className="w-5 h-5" />
                                        Espèces
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleCreateOrder()}
                                    disabled={cart.length === 0 || loading || !selectedTable}
                                    className="w-full flex items-center justify-center gap-2 py-4 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 shadow-lg shadow-orange-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ArrowRightCircleIcon className="w-6 h-6" />
                                    Valider la Commande (Cuisine)
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Content Pending Orders (Original View) */}
            {mode === 'orders' && (
                <div className="flex flex-1 gap-6 overflow-hidden">
                    {/* Groups List */}
                    <div className="w-1/3 flex flex-col gap-4 overflow-y-auto pr-2">
                        {sortedGroups.length === 0 && (
                            <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                Aucune commande en attente
                            </div>
                        )}

                        {sortedGroups.map(group => (
                            <div
                                key={group.tableId}
                                onClick={() => setSelectedTableGroup(group)}
                                className={`p-4 rounded-2xl cursor-pointer transition-all border ${selectedTableGroup?.tableId === group.tableId
                                    ? 'bg-brand-50 border-brand-500 shadow-md ring-1 ring-brand-500'
                                    : 'bg-white border-slate-100 hover:border-brand-200 shadow-sm'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-lg">
                                            {group.table ? `Table ${group.table.number}` : 'Comptoir / À Emporter'}
                                        </h4>
                                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                            <ClockIcon className="w-3 h-3" />
                                            Dernière commande : {new Date(group.lastOrderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-bold">
                                        {group.orders.length} Commande(s)
                                    </span>
                                </div>
                                <div className="flex justify-between items-end mt-4">
                                    <div className="flex gap-1 flex-wrap">
                                        {group.orders.map(o => (
                                            <span key={o.id} className={`w-3 h-3 rounded-full ${o.status === 'served' ? 'bg-green-400' : 'bg-orange-400'}`} title={`#${o.id}`}></span>
                                        ))}
                                    </div>
                                    <span className="text-xl font-bold text-brand-600">{group.total.toFixed(0)} FCFA</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Payment Details (Combined) */}
                    <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col">
                        {selectedTableGroup ? (
                            <>
                                <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-100">
                                    <div>
                                        <h2 className="text-2xl font-bold text-slate-800">
                                            {selectedTableGroup.table ? `Table ${selectedTableGroup.table.number}` : 'Comptoir'}
                                        </h2>
                                        <p className="text-slate-400 text-sm">
                                            Regroupement de {selectedTableGroup.orders.length} commande(s)
                                        </p>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto mb-6 space-y-6">
                                    {selectedTableGroup.orders.map(order => (
                                        <div key={order.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                                            <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-100">
                                                <span className="font-bold text-slate-700 text-sm">Commande #{order.id}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded ${order.status === 'served' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                                    {order.status === 'served' ? 'Servie' : 'En cuisine'}
                                                </span>
                                            </div>
                                            <table className="w-full text-sm">
                                                <tbody>
                                                    {order.items?.map((item, index) => (
                                                        <tr key={index}>
                                                            <td className="py-1 text-slate-600">{item.produit?.name}</td>
                                                            <td className="py-1 text-center text-slate-400">x{item.quantity}</td>
                                                            <td className="py-1 text-right font-medium text-slate-800">{parseFloat(item.total).toFixed(0)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ))}
                                </div>

                                <div className="bg-slate-50 rounded-2xl p-6 mb-6">
                                    <div className="flex justify-between items-center text-xl font-bold text-slate-800">
                                        <span>Total Table</span>
                                        <span>{selectedTableGroup.total.toFixed(0)} FCFA</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowMMOptions(!showMMOptions)}
                                            disabled={loading}
                                            className="flex flex-col items-center justify-center p-6 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-100 transition-all border border-blue-100 w-full"
                                        >
                                            <CreditCardIcon className="w-8 h-8 mb-2" />
                                            <span className="font-bold">Mobile Money</span>
                                        </button>

                                        {showMMOptions && (
                                            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-10 grid grid-cols-2 gap-2">
                                                <button onClick={() => { handleTablePaymentRequest('wave'); setShowMMOptions(false); }} className="p-2 rounded-lg bg-[#1dc4ff]/10 text-[#00aef0] font-bold hover:bg-[#1dc4ff]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/wave.png" alt="Wave" className="h-6 w-auto object-contain" /> Wave
                                                </button>
                                                <button onClick={() => { handleTablePaymentRequest('orange_money'); setShowMMOptions(false); }} className="p-2 rounded-lg bg-[#ff7900]/10 text-[#ff7900] font-bold hover:bg-[#ff7900]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/om.png" alt="OM" className="h-6 w-auto object-contain" /> Orange
                                                </button>
                                                <button onClick={() => { handleTablePaymentRequest('mtn_money'); setShowMMOptions(false); }} className="p-2 rounded-lg bg-[#ffcc00]/10 text-[#cca300] font-bold hover:bg-[#ffcc00]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/mtn.png" alt="MTN" className="h-6 w-auto object-contain" /> MTN
                                                </button>
                                                <button onClick={() => { handleTablePaymentRequest('moov_money'); setShowMMOptions(false); }} className="p-2 rounded-lg bg-[#0066cc]/10 text-[#0066cc] font-bold hover:bg-[#0066cc]/20 flex items-center justify-center gap-2">
                                                    <img src="/logos/moov.png" alt="Moov" className="h-6 w-auto object-contain" /> Moov
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handleTablePaymentRequest('cash')}
                                        disabled={loading}
                                        className="flex flex-col items-center justify-center p-6 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-all border border-emerald-100"
                                    >
                                        <BanknotesIcon className="w-8 h-8 mb-2" />
                                        <span className="font-bold">Espèces</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                                <CheckCircleIcon className="w-16 h-16 mb-4" />
                                <p className="text-lg font-medium">Sélectionnez une table pour l'encaisser</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TICKET PREVIEW MODAL */}
            {pendingPayment && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-700">Aperçu du Ticket</h3>
                            <button onClick={() => setPendingPayment(null)} className="text-slate-400 hover:text-red-500">Fermer</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 bg-white font-mono text-sm leading-relaxed relative">
                            {/* Thermal Paper Effect */}
                            <div className="text-center mb-6">
                                <div className="w-12 h-12 bg-slate-900 text-white rounded-lg flex items-center justify-center mx-auto mb-2 font-sans font-bold text-xl">
                                    {currentUser?.restaurant?.name?.substring(0, 2).toUpperCase() || 'CP'}
                                </div>
                                <h4 className="font-bold uppercase text-lg">
                                    {currentUser?.restaurant?.name || 'Restaurant'}
                                </h4>
                                <p className="text-xs text-slate-500">{currentUser?.restaurant?.address || '123 Rue de la Gastronomie'}</p>
                                <p className="text-xs text-slate-500">Tel: {currentUser?.restaurant?.phone || '+225 01 02 03 04'}</p>
                            </div>

                            <div className="border-b-2 border-dashed border-slate-300 mb-4 pb-2">
                                <div className="flex justify-between">
                                    <span>Date:</span>
                                    <span>{new Date().toLocaleDateString()} {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Client:</span>
                                    <span className="font-bold">{pendingPayment.displayName}</span>
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                {pendingPayment.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between">
                                        <span className="truncate pr-2">{item.product?.name || item.name} x{item.quantity}</span>
                                        <span className="whitespace-nowrap font-bold">{parseFloat(item.total).toFixed(0)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t-2 border-dashed border-slate-300 pt-2 mb-6">
                                <div className="flex justify-between text-lg font-bold">
                                    <span>TOTAL</span>
                                    <span>{pendingPayment.total.toFixed(0)} FCFA</span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500 mt-1 uppercase">
                                    <span>Paiement:</span>
                                    <span>{pendingPayment.methodLabel}</span>
                                </div>
                            </div>

                            <div className="text-center text-xs text-slate-400 mt-8">
                                <p>Merci de votre visite !</p>
                                <p>A bientôt</p>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setPendingPayment(null)}
                                className="py-3 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-white transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmPayment}
                                className="py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shadow-lg shadow-slate-900/20 transition-all flex items-center justify-center gap-2"
                            >
                                <PrinterIcon className="w-5 h-5" />
                                Valider
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentInterface;
