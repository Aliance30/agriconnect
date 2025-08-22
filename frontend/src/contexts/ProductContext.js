import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProductContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    minPrice: '',
    maxPrice: '',
    location: '',
    organic: false,
    sort: 'date_desc'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12
  });

  // Fetch products with filters
  const fetchProducts = async (page = 1, customFilters = null) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: pagination.itemsPerPage,
        ...(customFilters || filters)
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await axios.get('/api/products', { params });

      if (response.data.success) {
        setProducts(response.data.data);
        setPagination(response.data.pagination);
        return response.data;
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Erreur lors du chargement des produits');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Fetch single product
  const fetchProduct = async (id) => {
    try {
      const response = await axios.get(`/api/products/${id}`);
      if (response.data.success) {
        return response.data.data;
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Erreur lors du chargement du produit');
      return null;
    }
  };

  // Create new product
  const createProduct = async (productData) => {
    try {
      const response = await axios.post('/api/products', productData);
      if (response.data.success) {
        toast.success('Produit créé avec succès !');
        // Refresh products list
        fetchProducts();
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la création du produit';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Update product
  const updateProduct = async (id, productData) => {
    try {
      const response = await axios.put(`/api/products/${id}`, productData);
      if (response.data.success) {
        toast.success('Produit mis à jour avec succès !');
        // Update product in local state
        setProducts(prev => prev.map(p => p._id === id ? response.data.data : p));
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la mise à jour du produit';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Delete product
  const deleteProduct = async (id) => {
    try {
      const response = await axios.delete(`/api/products/${id}`);
      if (response.data.success) {
        toast.success('Produit supprimé avec succès !');
        // Remove product from local state
        setProducts(prev => prev.filter(p => p._id !== id));
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la suppression du produit';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Toggle favorite
  const toggleFavorite = async (productId) => {
    try {
      const response = await axios.post(`/api/products/${productId}/favorite`);
      if (response.data.success) {
        // Update product in local state
        setProducts(prev => prev.map(p => 
          p._id === productId 
            ? { ...p, isFavorite: response.data.data.isFavorite }
            : p
        ));
        return response.data.data;
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Erreur lors de la mise à jour des favoris');
      return null;
    }
  };

  // Fetch user's favorite products
  const fetchFavorites = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get('/api/products/favorites/list', {
        params: { page, limit: pagination.itemsPerPage }
      });

      if (response.data.success) {
        return {
          products: response.data.data,
          pagination: response.data.pagination
        };
      }
    } catch (error) {
      console.error('Error fetching favorites:', error);
      toast.error('Erreur lors du chargement des favoris');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Fetch products by producer
  const fetchProducerProducts = async (producerId, page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/products/producer/${producerId}`, {
        params: { page, limit: pagination.itemsPerPage }
      });

      if (response.data.success) {
        return {
          products: response.data.data,
          pagination: response.data.pagination
        };
      }
    } catch (error) {
      console.error('Error fetching producer products:', error);
      toast.error('Erreur lors du chargement des produits du producteur');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Fetch product categories
  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/products/categories/stats');
      if (response.data.success) {
        setCategories(response.data.data);
        return response.data.data;
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  };

  // Search products
  const searchProducts = async (query, page = 1) => {
    const searchFilters = { ...filters, search: query };
    return await fetchProducts(page, searchFilters);
  };

  // Apply filters
  const applyFilters = async (newFilters) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    return await fetchProducts(1, updatedFilters);
  };

  // Reset filters
  const resetFilters = () => {
    const defaultFilters = {
      category: '',
      search: '',
      minPrice: '',
      maxPrice: '',
      location: '',
      organic: false,
      sort: 'date_desc'
    };
    setFilters(defaultFilters);
    fetchProducts(1, defaultFilters);
  };

  // Load more products (for pagination)
  const loadMore = async () => {
    if (pagination.currentPage < pagination.totalPages) {
      const nextPage = pagination.currentPage + 1;
      const result = await fetchProducts(nextPage);
      if (result) {
        // Append new products to existing ones
        setProducts(prev => [...prev, ...result.data]);
      }
    }
  };

  // Initial load
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const value = {
    products,
    categories,
    loading,
    filters,
    pagination,
    fetchProducts,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleFavorite,
    fetchFavorites,
    fetchProducerProducts,
    fetchCategories,
    searchProducts,
    applyFilters,
    resetFilters,
    loadMore,
    setFilters,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};