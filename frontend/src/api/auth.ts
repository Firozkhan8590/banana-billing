import axiosClient from './axiosClient';

export const login = (username: string, password: string) =>
  axiosClient.post('/auth/login', { username, password });