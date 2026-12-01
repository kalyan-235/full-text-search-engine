
import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Search documents
export const searchDocuments = async (
  query,
  page = 1,
  limit = 10,
  category = "all",
  sort = "relevance"
) => {
  const response = await axios.get(`${API_URL}/search`, {
    params: {
      q: query,
      page,
      limit,
      category,
      sort
    }
  });

  return response.data.data;
};

// Fetch dynamic categories from MongoDB
export const fetchCategories = async () => {
  const response = await axios.get(`${API_URL}/search/categories`);

  return response.data.data;
};
