import React, { useState, useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';

// SERVICIOS Y CONTEXTO
import api from './services/api'; // Tu conexión con Axios
import { AuthContext } from './context/AuthContext'; // Tu cerebro de seguridad

// COMPONENTES
import EventDirectory from './components/movies/EventDirectory';
import Home from './components/common/Home';
import Navigation from './components/common/Navigation';
import Footer from './components/common/Footer';
import RegistrationForm from './components/auth/RegistrationForm.jsx';
import Login from './components/auth/Login';
import Cart from './components/common/Cart';
import CheckoutModal from './components/common/CheckoutModal';
import UserProfile from './components/common/UserProfile'; // Importación del nuevo componente de Perfil

function App() {
    // 1. Accedemos al usuario global desde el Contexto
    const { user } = useContext(AuthContext);

    // 2. Estado para los eventos que vienen de la Base de Datos
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Estados del Carrito
    const [cartItems, setCartItems] = useState([]);
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);

    // 3. EFECTO: Cargar eventos desde el Backend al iniciar
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get('/eventos');
                const dataBackend = response.data;

                // ADAPTADOR: Transformamos los datos del Backend (Español) 
                const mappedEvents = dataBackend.map(evento => ({
                    id: evento.id,
                    title: evento.titulo,          // Backend: titulo -> Frontend: title
                    description: evento.description,
                    price: evento.precio,          // Backend: precio -> Frontend: price
                    category: evento.categoria,
                    stock: evento.stock,
                    date: evento.fechaEvento,
                    location: evento.ubicacion,
                    image: getImageByCategory(evento.categoria),
                    interested: `${(Math.random() * 50).toFixed(1)}K` // Simulación de "interesados"
                }));

                setEvents(mappedEvents);
            } catch (error) {
                console.error("Error cargando eventos:", error);
                Swal.fire("Error", "No se pudieron cargar los eventos desde el servidor.", "error");
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    // Helper para imágenes por defecto
    const getImageByCategory = (categoria) => {
        switch(categoria) {
            case 'CONCIERTO': return "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80&w=1000";
            case 'DEPORTES': return "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1000";
            case 'TEATRO': return "https://gam.cl/media/images/La_Pergola_-_Ensayo_General-6.max-1200x900.jpg";
            case 'STAND_UP': return "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&q=80&w=1000";
            default: return "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1000";
        }
    };

    // --- LÓGICA DEL CARRITO (Se mantiene intacta) ---
    const handleAddToCart = (eventToAdd) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === eventToAdd.id);
            if (existingItem) {
                return prevItems.map(item =>
                    item.id === eventToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                return [...prevItems, { ...eventToAdd, quantity: 1 }];
            }
        });
        Swal.fire({
            icon: 'success',
            title: 'Agregado',
            text: `${eventToAdd.title} se agregó al carrito`,
            timer: 1500,
            showConfirmButton: false
        });
    };

    const handleUpdateQuantity = (eventId, newQuantity) => {
        setCartItems(prevItems =>
            prevItems.map(item => item.id === eventId ? { ...item, quantity: newQuantity } : item)
        );
    };

    const handleRemoveFromCart = (eventIdToRemove) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "El evento se eliminará de tu carrito.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar'
        }).then((result) => {
            if (result.isConfirmed) {
                setCartItems(prevItems => prevItems.filter(item => item.id !== eventIdToRemove));
                Swal.fire('¡Eliminado!', 'El evento ha sido eliminado.', 'success');
            }
        });
    };

    const handleCheckout = () => {
        // VALIDACIÓN IMPORTANTE: Solo usuarios logueados pueden comprar
        if (!user) {
            Swal.fire({
                icon: 'info',
                title: 'Inicia Sesión',
                text: 'Debes estar registrado para finalizar la compra.'
            });
            return;
        }

        if (cartItems.length === 0) {
            Swal.fire('Carrito vacío', 'Agrega eventos antes de finalizar.', 'warning');
            return;
        }
        setShowCheckoutModal(true);
    };

    const handleConfirmPurchase = async (paymentMethod) => {
        // Lógica de simulación de compra
        const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        const serviceFee = Math.round(subtotal * 0.05);
        const finalTotal = subtotal + serviceFee;

        setShowCheckoutModal(false);
        setCartItems([]);

        Swal.fire({
            title: '¡Compra exitosa!',
            html: `<p>Total pagado: ${new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(finalTotal)}</p>`,
            icon: 'success'
        });
    };

    const calculateTotal = () => {
        const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        const serviceFee = Math.round(subtotal * 0.05);
        return subtotal + serviceFee;
    };

    if (loading) {
        return <div className="text-center mt-5"><h2>Cargando eventos...</h2></div>;
    }

    return (
        <Router>
            <div className="Ticketera">
                {/* La navegación lee el estado de usuario directamente del Contexto */}
                <Navigation cartItemCount={cartItems.length} /> 
                
                <main style={{ minHeight: '80vh' }}>
                    <Routes>
                        <Route path="/" element={<Home isLoggedIn={!!user} events={events.slice(0, 4)} />} />
                        <Route path="/eventos" element={<EventDirectory events={events} onAddToCart={handleAddToCart} />} />
                        
                        {/* Rutas de Autenticación */}
                        <Route path="/registro" element={!user ? <RegistrationForm /> : <Navigate to="/" />} />
                        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
                        
                        {/* RUTA DE PERFIL PROTEGIDA */}
                        <Route 
                            path="/perfil" 
                            element={user ? <UserProfile /> : <Navigate to="/login" />}
                        />
                        
                        <Route path="/carrito" element={
                            <Cart 
                                cartItems={cartItems}
                                onRemoveFromCart={handleRemoveFromCart} 
                                onCheckout={handleCheckout} 
                                onUpdateQuantity={handleUpdateQuantity} 
                            />
                        } />
                    </Routes>
                </main>
                
                <Footer />
                
                {showCheckoutModal && (
                    <CheckoutModal
                        cartItems={cartItems}
                        total={calculateTotal()}
                        onClose={() => setShowCheckoutModal(false)}
                        onConfirmPurchase={handleConfirmPurchase}
                    />
                )}
            </div>
        </Router>
    );
}

export default App;