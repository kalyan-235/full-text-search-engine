
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const searchDocuments = async (query, page = 1, limit = 10) => {
  const response = await axios.get(`${API_URL}/search`, {
    params: {
      q: query,
      page,
      limit
    }
  });

  return response.data.data;
};
