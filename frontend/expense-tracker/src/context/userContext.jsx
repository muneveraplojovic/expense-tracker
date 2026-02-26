import React, { createContext, useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get("/api/v1/auth/getUser");
        setUser(res.data);
      } catch (err) {
        console.error("Korisnik nije prijavljen.");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const updateUser = (updatedData) => {
    setUser((prev) => {
      // PROVERA: Ako je prev null, samo vrati nove podatke
      if (!prev) return updatedData;
      return { ...prev, ...updatedData };
    });
  };

  const clearUser = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, updateUser, clearUser, loading }}>
      {/* Dok se učitava, ne renderujemo decu da izbegnemo refresh loop */}
      {!loading ? children : null}
    </UserContext.Provider>
  );
};

export default UserProvider;