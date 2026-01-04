// components/Modal.tsx
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, className }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none">
      <div
        className="fixed inset-0 bg-gray-950 bg-opacity-75 transition-opacity duration-300"
        onClick={onClose}
      ></div>
      <div
        className={`relative w-auto my-6 mx-auto max-w-lg z-50 transform transition-all duration-300 ${className}`}
      >
        {/*content*/}
        <div className="relative flex flex-col w-full bg-[#252538] border-0 rounded-lg shadow-lg outline-none focus:outline-none text-gray-100">
          {/*header*/}
          <div className="flex items-start justify-between p-5 border-b border-solid border-gray-700 rounded-t">
            <h3 className="text-xl font-semibold text-gray-100">{title}</h3>
            <button
              className="p-1 ml-auto bg-transparent border-0 text-gray-300 float-right text-3xl leading-none font-semibold outline-none focus:outline-none hover:text-white"
              onClick={onClose}
              aria-label="Close modal"
            >
              <span className="bg-transparent h-6 w-6 text-2xl block outline-none focus:outline-none">
                ×
              </span>
            </button>
          </div>
          {/*body*/}
          <div className="relative p-6 flex-auto text-gray-200">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;