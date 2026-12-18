import { api } from './client'
import type { ApiBuilding } from '@/types'

export const listBuildings = () => api.get<ApiBuilding[]>('/buildings').then((r) => r.data)