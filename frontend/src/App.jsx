
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import SearchResults from "./pages/SearchResults";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDocuments from "./pages/admin/AdminDocuments";
import AddDocument from "./pages/admin/AddDocument";
import EditDocument from "./pages/admin/EditDocument";
import IndexManagement from "./pages/admin/IndexManagement";
import CategoryManagement from "./pages/admin/CategoryManagement";
import CategoryDetails from "./pages/admin/CategoryDetails";
import Analytics from "./pages/admin/Analytics";

import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/documents" element={<AdminDocuments />} />
        <Route path="/admin/documents/add" element={<AddDocument />} />
        <Route path="/admin/documents/edit/:id"  element={<EditDocument />}/>
        <Route path="/admin/index-management"  element={<IndexManagement />}/>
        <Route path="/admin/categories"  element={<CategoryManagement />}/>
        <Route path="/admin/categories/:id" element={<CategoryDetails />}/>
        <Route path="/admin/analytics" element={<Analytics />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
