import React, { createContext, useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get("/api/v1/auth/getUser");
        const userData = res.data;
        setUser(userData);

        // Ako ima pozivnicu koja čeka — prikaži toast
        if (
          userData?.invitationStatus === "pending" &&
          userData?.invitationRole === "receiver"
        ) {
          toast(
            (t) => (
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-gray-800">
                  💌 Imaš pozivnicu za zajednički nalog!
                </p>
                <p className="text-xs text-gray-500">
                  Neko želi da poveže finansije s tobom.
                </p>
                <button
                  onClick={() => {
                    toast.dismiss(t.id);
                    window.location.href = "/profile";
                  }}
                  className="mt-1 text-xs font-medium text-purple-600 hover:text-purple-700 text-left"
                >
                  Pogledaj pozivnicu →
                </button>
              </div>
            ),
            {
              duration: 8000,
              icon: null,
              style: {
                borderLeft: "3px solid #9333ea",
                padding: "6px 8px",
                maxWidth: "160px",
                fontSize: "10px",
                lineHeight: "1.3",
              },
            },
          );
        }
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
      if (!prev) return updatedData;
      return { ...prev, ...updatedData };
    });
  };

  const clearUser = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, updateUser, clearUser, loading }}>
      {!loading ? children : null}
    </UserContext.Provider>
  );
};

export default UserProvider;
