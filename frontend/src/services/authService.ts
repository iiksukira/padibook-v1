import axios from "axios";

const API_URL = "http://localhost:3000/auth";

export async function login(username: string, password: string) {
  const res = await axios.post(`${API_URL}/login`, { username, password });
  return {
    token: res.data.token,
    role: res.data.role.toLowerCase(), // ✅ pastikan lowercase
  };
}

export async function register(
  username: string,
  password: string,
  role: string,
  token: string
) {
  const res = await axios.post(
    `${API_URL}/register`,
    { username, password, role: role.toLowerCase() }, // ✅ simpan lowercase
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}
