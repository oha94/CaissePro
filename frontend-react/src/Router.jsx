import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import CategoryList from './components/CategoryList';
import CategoryForm from './components/CategoryForm';
import RestaurantList from './components/RestaurantList';
import RestaurantForm from './components/RestaurantForm';

import Dashboard from './components/Dashboard';

import ClientLayout from './components/ClientLayout';
import MenuPage from './components/MenuPage';
import UserList from './components/UserList';
import UserForm from './components/UserForm';
import AdminLogin from './components/AdminLogin';
import ManagerLogin from './components/ManagerLogin';
import RequireAuth from './components/RequireAuth';
import CaissePage from './components/Caisse/CaissePage';
import SalesHistory from './components/SalesHistory';

const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/restaurant/login" element={<ManagerLogin />} />
                <Route path="/login" element={<Navigate to="/admin/login" replace />} />

                <Route path="/" element={
                    <RequireAuth>
                        <Layout />
                    </RequireAuth>
                }>
                    <Route index element={<Dashboard />} />
                    <Route path="sales" element={<SalesHistory />} />

                    <Route path="products" element={<ProductList />} />
                    <Route path="products/new" element={<ProductForm />} />
                    <Route path="products/:id/edit" element={<ProductForm />} />

                    <Route path="categories" element={<CategoryList />} />
                    <Route path="categories/new" element={<CategoryForm />} />
                    <Route path="categories/:id/edit" element={<CategoryForm />} />

                    <Route path="restaurants" element={<RestaurantList />} />
                    <Route path="restaurants/new" element={<RestaurantForm />} />
                    <Route path="restaurants/:id/edit" element={<RestaurantForm />} />

                    <Route path="users" element={<UserList />} />
                    <Route path="users/new" element={<UserForm />} />
                    <Route path="users/:id/edit" element={<UserForm />} />
                    <Route path="caisse" element={<CaissePage />} />
                </Route>

                {/* Client Interface */}
                <Route path="/menu/:restaurantId" element={<ClientLayout />}>
                    <Route index element={<MenuPage />} />
                </Route>
            </Routes>
        </BrowserRouter >
    );
};

export default AppRouter;
