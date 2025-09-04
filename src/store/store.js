import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { authReducer } from './reducers/authReducer';
import householdReducer from './reducers/householdSlice';
import notificationsReducer from './reducers/notificationsSlice';
const token = localStorage.getItem("token");
const user = localStorage.getItem("user");

const preloadedState = {
  auth: {
    token: token || null,
    user: user ? JSON.parse(user) : null,
  },
  household: {
    households: [],
    selectedHousehold: localStorage.getItem("selectedHousehold")
      ? JSON.parse(localStorage.getItem("selectedHousehold"))
      : null,
  },
};

const appReducer = combineReducers({
  auth: authReducer,
  household: householdReducer,
  notifications: notificationsReducer,

});

const rootReducer = (state, action) => {
  if (action.type === "LOGOUT") {
    state = undefined; 
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState,
  devTools: process.env.NODE_ENV !== 'production',
});
