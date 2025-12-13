import React, { useState } from 'react';
import { useAuth } from './AuthContext';

const UserProfile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    email: user?.email || '',
    telefono: user?.telefono || '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUser(formData);
    setIsEditing(false);
    alert('Perfil actualizado exitosamente');
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg border-0">
            <div className="card-header bg-primary text-white text-center py-4">
              <div className="mb-3">
                <i className="bi bi-person-circle" style={{ fontSize: '4rem' }}></i>
              </div>
              <h2 className="mb-0">Mi Perfil</h2>
            </div>
            
            <div className="card-body p-4">
              {!isEditing ? (
                <div className="profile-info">
                  <div className="mb-4">
                    <div className="d-flex align-items-center mb-3 pb-3 border-bottom">
                      <i className="bi bi-person-fill text-primary me-3" style={{ fontSize: '1.5rem' }}></i>
                      <div>
                        <small className="text-muted d-block">Nombre</small>
                        <strong className="fs-5">{user?.nombre}</strong>
                      </div>
                    </div>

                    <div className="d-flex align-items-center mb-3 pb-3 border-bottom">
                      <i className="bi bi-envelope-fill text-primary me-3" style={{ fontSize: '1.5rem' }}></i>
                      <div>
                        <small className="text-muted d-block">Email</small>
                        <strong className="fs-5">{user?.email}</strong>
                      </div>
                    </div>

                    <div className="d-flex align-items-center mb-3">
                      <i className="bi bi-telephone-fill text-primary me-3" style={{ fontSize: '1.5rem' }}></i>
                      <div>
                        <small className="text-muted d-block">Teléfono</small>
                        <strong className="fs-5">{user?.telefono}</strong>
                      </div>
                    </div>
                  </div>
                  
                  <div className="d-grid gap-2">
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="btn btn-primary btn-lg"
                    >
                      <i className="bi bi-pencil-fill me-2"></i>
                      Editar Perfil
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="mb-4">
                    <label htmlFor="nombre" className="form-label">
                      <i className="bi bi-person-fill me-2"></i>Nombre
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      id="nombre"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label htmlFor="email" className="form-label">
                      <i className="bi bi-envelope-fill me-2"></i>Email
                    </label>
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label htmlFor="telefono" className="form-label">
                      <i className="bi bi-telephone-fill me-2"></i>Teléfono
                    </label>
                    <input
                      type="tel"
                      className="form-control form-control-lg"
                      id="telefono"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div className="d-grid gap-2">
                    <button type="submit" className="btn btn-success btn-lg">
                      <i className="bi bi-check-circle-fill me-2"></i>
                      Guardar Cambios
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setIsEditing(false)}
                      className="btn btn-outline-secondary btn-lg"
                    >
                      <i className="bi bi-x-circle-fill me-2"></i>
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="card-footer bg-light text-center py-3">
              <small className="text-muted">
                <i className="bi bi-shield-check me-2"></i>
                Tus datos están protegidos y seguros
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;