import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  households: [],
  selectedHousehold: localStorage.getItem("selectedHousehold")
    ? JSON.parse(localStorage.getItem("selectedHousehold"))
    : null, 
};

const householdSlice = createSlice({
  name: 'household',
  initialState,
  reducers: {
    setHouseholds(state, action) {
      state.households = action.payload || [];
      const sel = state.selectedHousehold;
      if (
        sel &&
        sel.id &&
        !state.households.some(h => h.id === sel.id)
      ) {
        state.selectedHousehold = null;
        localStorage.removeItem("selectedHousehold");
      }
    },
    setSelectedHousehold(state, action) {
      state.selectedHousehold = action.payload;
      if (action.payload) {
        localStorage.setItem("selectedHousehold", JSON.stringify(action.payload));
      } else {
        localStorage.removeItem("selectedHousehold");
      }
    },
    clearSelectedHousehold(state) {
      state.selectedHousehold = null;
      localStorage.removeItem("selectedHousehold");
    },
  },
});

export const {
  setHouseholds,
  setSelectedHousehold,
  clearSelectedHousehold,
} = householdSlice.actions;

export default householdSlice.reducer;
