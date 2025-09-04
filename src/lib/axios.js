import axios from 'axios';
import {store} from "@/store/store";
import { clearSelectedHousehold } from "@/store/reducers/householdSlice";
const instance = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const household = localStorage.getItem("selectedHousehold");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (household && JSON.parse(household)?.id) {
    config.params = {
      ...config.params,
      household_id: JSON.parse(household).id,
    };
  }

  return config;
});
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch({ type: "LOGOUT" });
      store.dispatch(clearSelectedHousehold());
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("selectedHousehold");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default instance;
