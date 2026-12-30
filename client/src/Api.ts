import axios from 'axios';
import type { Claim, ClaimInput, Item, ItemInput, Vehicle, VehicleInput } from './types';

const URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (err.response && err.response.data && typeof err.response.data.message === 'string') {
      return err.response.data.message;
    }
    return err.message || 'Network error. Please check if the server is running.';
  }
  return 'Something went wrong.';
}

export const api = {
 
  async getVehicles() {
    const res = await axios.get<Vehicle[]>(URL + '/vehicles');
    return res.data;
  },

  async getVehicle(id: number) {
    const res = await axios.get<Vehicle>(URL + '/vehicles/' + id);
    return res.data;
  },

  async createVehicle(data: VehicleInput) {
    const res = await axios.post(URL + '/vehicles', data);
    return res.data;
  },

  async updateVehicle(id: number, data: VehicleInput) {
    const res = await axios.put(URL + '/vehicles/' + id, data);
    return res.data;
  },

  async deleteVehicle(id: number) {
    await axios.delete(URL + '/vehicles/' + id);
  },


  async getItems(type?: string, status?: string, search?: string) {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status && status !== 'all') params.append('status', status);
    if (search && search.trim() !== '') params.append('search', search.trim());

    const query = params.toString();
    const link = query ? URL + '/items?' + query : URL + '/items';
    const res = await axios.get<Item[]>(link);
    return res.data;
  },

  async getItem(id: number) {
    const res = await axios.get<Item>(URL + '/items/' + id);
    return res.data;
  },

  async createItem(data: ItemInput) {
    const res = await axios.post(URL + '/items', data);
    return res.data;
  },

  async updateItem(id: number, data: ItemInput) {
    const res = await axios.put(URL + '/items/' + id, data);
    return res.data;
  },

  async deleteItem(id: number) {
    await axios.delete(URL + '/items/' + id);
  },

  // Claims CRUD
  async getClaims() {
    const res = await axios.get<Claim[]>(URL + '/claims');
    return res.data;
  },

  async getClaim(id: number) {
    const res = await axios.get<Claim>(URL + '/claims/' + id);
    return res.data;
  },

  async createClaim(data: ClaimInput) {
    const res = await axios.post(URL + '/claims', data);
    return res.data;
  },

  async updateClaim(id: number, data: ClaimInput) {
    const res = await axios.put(URL + '/claims/' + id, data);
    return res.data;
  },

  async deleteClaim(id: number) {
    await axios.delete(URL + '/claims/' + id);
  },
};