import { Modal } from '@mui/material';
import React from 'react'; // Import React

function UserDetailsModal({ user, onClose, isOpen }) {

    const handleLogout = () => {
        localStorage.removeItem("token"); // Clear the token from localStorage
        window.location.reload(); // Reload the page to reflect the changes
        onClose(); // Close the modal after logging out
    };

    if (!isOpen) return null;

    return (
        <Modal open={isOpen} onClose={onClose}>
            <div className="modal-container">
                <div className="modal-header">
                    <h2>User Profile</h2>
                    <button onClick={onClose}>Close</button>
                </div>
                <div className="modal-content">
                    <p><strong>Name:</strong> {user?.name}</p>
                    <p><strong>Email:</strong> {user?.email}</p>
                    {/* Add more fields as necessary */}
                </div>
                <button onClick={handleLogout}>Logout</button>
            </div>
        </Modal>
    );
}

export default UserDetailsModal