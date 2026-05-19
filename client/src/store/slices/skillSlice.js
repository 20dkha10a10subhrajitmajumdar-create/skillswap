import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  matches: [],
  allSkills: [],
  trendingSkills: [
    'Python', 'UI/UX Design', 'Video Editing', 'Guitar', 'Spanish',
    'Machine Learning', 'Photography', 'Yoga', 'Data Science', 'Cooking',
  ],
  categories: [
    'Technology', 'Arts & Music', 'Languages', 'Sports & Fitness',
    'Business', 'Academic', 'Crafts', 'Cooking', 'Wellness',
  ],
  isLoading: false,
  error: null,
  filters: {
    category: '',
    location: '',
    level: '',
    mode: '',
  },
};

const skillSlice = createSlice({
  name: 'skills',
  initialState,
  reducers: {
    setMatches(state, action) {
      state.matches = action.payload;
    },
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = { category: '', location: '', level: '', mode: '' };
    },
    setLoading(state, action) {
      state.isLoading = action.payload;
    },
  },
});

export const { setMatches, setFilters, clearFilters, setLoading } = skillSlice.actions;
export default skillSlice.reducer;
