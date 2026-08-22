import { createSlice } from "@reduxjs/toolkit";

const token = localStorage.getItem("sv_token");

const initialState = {
  token: token || null,
  user: null,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    authRequestStarted: (state) => {
      state.loading = true;
      state.error = null;
    },

    authRequestSucceeded: (state, action) => {
      state.loading = false;
      state.error = null;
      state.token = action.payload.token;
      state.user = action.payload.user || null;
      state.isAuthenticated = true;
    },

    authRequestFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    userLoaded: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    logoutSucceeded: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },
});

export const {
  authRequestStarted,
  authRequestSucceeded,
  authRequestFailed,
  userLoaded,
  logoutSucceeded,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;