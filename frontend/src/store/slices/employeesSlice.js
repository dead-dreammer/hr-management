import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchEmployees = createAsyncThunk('employees/fetchAll', async (params = {}) => {
  const { data } = await api.get('/employees', { params });
  return data.data;
});

const employeesSlice = createSlice({
  name: 'employees',
  initialState: { list: [], total: 0, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending,   (s) => { s.loading = true; })
      .addCase(fetchEmployees.fulfilled, (s, a) => {
        s.loading = false;
        s.list  = a.payload.employees || [];
        s.total = a.payload.total || 0;
      })
      .addCase(fetchEmployees.rejected,  (s, a) => { s.loading = false; s.error = a.error.message; });
  },
});

export default employeesSlice.reducer;
