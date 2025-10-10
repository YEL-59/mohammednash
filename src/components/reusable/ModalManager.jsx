"  ";

import { useState, useEffect } from "react";
import { ReusableModal } from "../reusable/ReusableModal";
import Login from "../login/Login";
import Register from "../register/Register";
import ForgotPassword from "../forgotPassword/ForgotPassword";
import { useLoginModal } from "@/context/LoginModalContext";

const ModalManager = ({ openModalType = null, onModalClose }) => {
  const [modalType, setModalType] = useState(openModalType);
  const { isLoginModalOpen, closeLoginModal } = useLoginModal();

  useEffect(() => {
    setModalType(openModalType);
  }, [openModalType]);

  // Sync with LoginModalContext
  useEffect(() => {
    if (isLoginModalOpen) {
      setModalType("login");
    }
  }, [isLoginModalOpen]);

  const openModal = (type) => setModalType(type);
  const closeModal = () => {
    setModalType(null);
    if (isLoginModalOpen) {
      closeLoginModal();
    }
    if (onModalClose) onModalClose();
  };

  return (
    <>
      {/* Login Modal */}
      <ReusableModal
        title="Login"
        className="bg-heading text-white cursor-pointer"
        open={modalType === "login"}
        onOpenChange={(open) => {
          if (!open) {
            closeModal();
          } else {
            setModalType("login");
          }
        }}
      >
        <Login
          onOpenRegister={() => openModal("register")}
          onOpenForgot={() => openModal("forgot")}
          onSuccess={closeModal}
        />
      </ReusableModal>

      {/* Register Modal */}
      <ReusableModal
        title="Register"
        className="bg-white text-heading border border-primary hidden"
        open={modalType === "register"}
        onOpenChange={(open) => setModalType(open ? "register" : null)}
      >
        <Register
          onOpenLogin={() => openModal("login")}
          onSuccess={closeModal}
        />
      </ReusableModal>

      {/* Forgot Password Modal */}
      <ReusableModal
        title="Forgot Password"
        className="bg-white text-heading border border-primary hidden"
        open={modalType === "forgot"}
        onOpenChange={(open) => setModalType(open ? "forgot" : null)}
      >
        <ForgotPassword onSuccess={closeModal} />
      </ReusableModal>
    </>
  );
};

export default ModalManager;