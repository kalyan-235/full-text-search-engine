
import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Admin Login
export const adminLogin = async (email, password) => {
  const response = await axios.post(`${API_URL}/admin/login`, {
    email,
    password
  });

  return response.data.data;
};

// Fetch Admin Dashboard Statistics
export const fetchDashboardStats = async (token) => {
  const response = await axios.get(`${API_URL}/admin/dashboard`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data.data;
};

// Fetch all admin documents
export const fetchAdminDocuments = async (token) => {
  const response = await axios.get(`${API_URL}/admin/documents`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data;
};

// Create Admin Document
export const createAdminDocument = async (documentData, token) => {
  const response = await axios.post(
    `${API_URL}/admin/documents`,
    documentData,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// Fetch single document by ID
export const fetchSingleAdminDocument = async (id, token) => {
  const response = await axios.get(
    `${API_URL}/admin/documents/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};

// Update existing document
export const updateAdminDocument = async (id, documentData, token) => {
  const response = await axios.put(
    `${API_URL}/admin/documents/${id}`,
    documentData,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// Delete Admin Document
export const deleteAdminDocument = async (id, token) => {
  const response = await axios.delete(
    `${API_URL}/admin/documents/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// Fetch all indexed documents
export const fetchAdminIndexDocuments = async (token) => {
  const response = await axios.get(`${API_URL}/admin/index/documents`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data.data;
};

// Fetch Index Statistics
export const fetchAdminIndexStatistics = async (token) => {
  const response = await axios.get(
    `${API_URL}/admin/index/statistics`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};

// Build or Rebuild Document Index
export const buildAdminDocumentIndex = async (id, token) => {
  const response = await axios.post(
    `${API_URL}/admin/index/documents/${id}/build`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// Delete Document Index
export const deleteAdminDocumentIndex = async (id, token) => {
  const response = await axios.delete(
    `${API_URL}/admin/index/documents/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};


// ======================================
// CATEGORY MANAGEMENT APIs
// ======================================

// 1. Fetch all categories
export const fetchAdminCategories = async (token) => {
  const response = await axios.get(
    `${API_URL}/admin/categories`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};

// 2. Fetch category statistics
export const fetchAdminCategoryStatistics = async (token) => {
  const response = await axios.get(
    `${API_URL}/admin/categories/statistics`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};

// 3. Fetch single category
export const fetchSingleAdminCategory = async (id, token) => {
  const response = await axios.get(
    `${API_URL}/admin/categories/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};

// 4. Create category
export const createAdminCategory = async (categoryData, token) => {
  const response = await axios.post(
    `${API_URL}/admin/categories`,
    categoryData,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// 5. Update category
export const updateAdminCategory = async (id, categoryData, token) => {
  const response = await axios.put(
    `${API_URL}/admin/categories/${id}`,
    categoryData,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// 6. Delete category
export const deleteAdminCategory = async (id, token) => {
  const response = await axios.delete(
    `${API_URL}/admin/categories/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

// Fetch documents of a selected category
export const fetchAdminCategoryDocuments = async (id, token) => {
  const response = await axios.get(
    `${API_URL}/admin/categories/${id}/documents`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};

// Fetch Admin Analytics
export const fetchAdminAnalytics = async (token) => {
  const response = await axios.get(
    `${API_URL}/admin/analytics`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data.data;
};