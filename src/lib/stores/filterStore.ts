import { create } from 'zustand';

interface FilterState {
  searchQuery: string;
  statusFilter: string | null;
  priorityFilter: string | null;
  sortBy: 'created_at' | 'price_asc' | 'price_desc' | 'score' | 'title';
  categoryFilter: string | null;
  setSearchQuery: (q: string) => void;
  setStatusFilter: (status: string | null) => void;
  setPriorityFilter: (priority: string | null) => void;
  setSortBy: (sort: FilterState['sortBy']) => void;
  setCategoryFilter: (category: string | null) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  searchQuery: '',
  statusFilter: null,
  priorityFilter: null,
  sortBy: 'created_at',
  categoryFilter: null,
  setSearchQuery: (q) => set({ searchQuery: q }),
  setStatusFilter: (status) => set({ statusFilter: status }),
  setPriorityFilter: (priority) => set({ priorityFilter: priority }),
  setSortBy: (sort) => set({ sortBy: sort }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),
  resetFilters: () => set({
    searchQuery: '',
    statusFilter: null,
    priorityFilter: null,
    sortBy: 'created_at',
    categoryFilter: null,
  }),
}));
