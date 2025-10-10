"  ";

import { useLoginModal } from "@/context/LoginModalContext";
import { useAuth } from "@/context/AuthContext";
import { ReusableModal } from "./ReusableModal";
import Login from "../login/Login";
import Register from "../register/Register";
import ForgotPassword from "../forgotPassword/ForgotPassword";
import { useState, useEffect } from "react";

const GlobalLoginModal = () => {
  const { isLoginModalOpen, closeLoginModal } = useLoginModal();
  const { user } = useAuth();
  const [modalType, setModalType] = useState("login");

  // Close modal when user successfully logs in
  useEffect(() => {
    if (user && isLoginModalOpen) {
      closeLoginModal();
      setModalType("login"); // Reset to login view
    }
  }, [user, isLoginModalOpen, closeLoginModal]);

  const openModal = (type) => setModalType(type);

  const handleModalClose = (open) => {
    if (!open) {
      closeLoginModal();
      setModalType("login"); // Reset to login view when modal closes
    }
  };

  return (
    <>
      {/* Login Modal */}
      <ReusableModal
        title="Login Required"
        className="bg-heading text-white cursor-pointer"
        open={isLoginModalOpen && modalType === "login"}
        onOpenChange={handleModalClose}
      >
        <Login
          onOpenRegister={() => openModal("register")}
          onOpenForgot={() => openModal("forgot")}
        />
      </ReusableModal>

      {/* Register Modal */}
      <ReusableModal
        title="Register"
        className="bg-white text-heading border border-primary hidden"
        open={isLoginModalOpen && modalType === "register"}
        onOpenChange={handleModalClose}
      >
        <Register
          onOpenLogin={() => openModal("login")}
        />
      </ReusableModal>

      {/* Forgot Password Modal */}
      <ReusableModal
        title="Forgot Password"
        className="bg-white text-heading border border-primary hidden"
        open={isLoginModalOpen && modalType === "forgot"}
        onOpenChange={handleModalClose}
      >
        <ForgotPassword />
      </ReusableModal>
    </>
  );
};

export default GlobalLoginModal;