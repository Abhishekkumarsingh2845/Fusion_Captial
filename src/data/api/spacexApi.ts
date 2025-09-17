import axios from 'axios';
import { LaunchRaw, Rocket, Launchpad } from '../../domain/types';

const api = axios.create({
  baseURL: 'https://api.spacexdata.com',
  timeout: 15000,
});

export async function fetchAllLaunches(): Promise<LaunchRaw[]> {
  const res = await api.get<LaunchRaw[]>('/v5/launches');
  return res.data;
}

export async function fetchLaunchById(id: string): Promise<LaunchRaw> {
  const res = await api.get<LaunchRaw>(`/v5/launches/${id}`);
  return res.data;
}

export async function fetchAllRockets(): Promise<Rocket[]> {
  const res = await api.get<Rocket[]>('/v4/rockets');
  return res.data;
}

export async function fetchRocketById(id: string): Promise<Rocket> {
  const res = await api.get<Rocket>(`/v4/rockets/${id}`);
  return res.data;
}

export async function fetchLaunchpadById(id: string): Promise<Launchpad> {
  const res = await api.get<Launchpad>(`/v4/launchpads/${id}`);
  return res.data;
}
