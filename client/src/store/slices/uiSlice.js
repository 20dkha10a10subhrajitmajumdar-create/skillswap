import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  darkMode: false,
  sidebarOpen: true,
  mobileSidebarOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) { state.darkMode = !state.darkMode; },
    setSidebarOpen(state, action) { state.sidebarOpen = action.payload; },
    toggleMobileSidebar(state) { state.mobileSidebarOpen = !state.mobileSidebarOpen; },
  },
});

export const { toggleDarkMode, setSidebarOpen, toggleMobileSidebar } = uiSlice.actions;
export default uiSlice.reducer;
