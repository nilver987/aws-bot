import axios from "axios";

export const api = {
  async get(url) {
    return axios.get(url);
  },

  async post(url, data) {
    return axios.post(url, data);
  },

  async patch(url, data) {
    return axios.patch(url, data);
  },

  async delete(url) {
    return axios.delete(url);
  },
};
