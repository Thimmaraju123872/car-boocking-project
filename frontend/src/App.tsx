
import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, MeshReflectorMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';
import axios from 'axios';
import { Search, MapPin, Calendar, User, Mail, CreditCard, CheckCircle, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = 'http://localhost:8000';

// A Stylized 3D Car Placeholder
const Car3D = ({ color = "#6366f1" }: { color?: string }) => {
  const meshRef = useRef<THREE.Group>(null!);
  useFrame((state) => {
    meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.2;
  });

  return (
    <group ref={meshRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        {/* Car Body */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[4, 0.8, 1.8]} />
          <meshStandardMaterial color={color} metalness={0.7} roughness={0.2} />
        </mesh>
        
        {/* Car Cabin */}
        <mesh position={[-0.2, 1, 0]} castShadow>
          <boxGeometry args={[2, 0.6, 1.6]} />
          <meshStandardMaterial color="#111" metalness={1} roughness={0.05} />
        </mesh>

        {/* Wheels */}
        <group position={[1.4, 0, 0.9]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
        <group position={[-1.4, 0, 0.9]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
        <group position={[1.4, 0, -0.9]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
        <group position={[-1.4, 0, -0.9]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

interface Car {
  id: number;
  brand: string;
  model: string;
  price: number;
  image: string;
}

const App = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'booking' | 'paid' | 'success'>('idle');
  const [qrCode, setQrCode] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    pickup: '',
    return: ''
  });

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async (brand?: string) => {
    try {
      const resp = await axios.get(`${API_URL}/cars`, {
        params: { brand }
      });
      setCars(resp.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCars(searchTerm);
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCar) return;

    setBookingStatus('booking');
    try {
      // Simulate booking request
      await axios.post(`${API_URL}/book`, {
        car_id: selectedCar.id,
        client_name: formData.name,
        client_email: formData.email,
        pickup_date: formData.pickup,
        return_date: formData.return
      });

      // Fetch payment QR
      const qrResp = await axios.get(`${API_URL}/payment/qr`, {
        params: { amount: selectedCar.price }
      });
      
      setQrCode(qrResp.data.qr_code);
    } catch (err) {
      alert("Booking failed. Make sure backend is running.");
      setBookingStatus('idle');
    }
  };

  const handlePaymentConfirm = () => {
    setBookingStatus('success');
  };

  return (
    <div className="min-h-screen font-sans bg-[#0f172a] text-white">
      {/* Header */}
      <nav className="p-6 flex justify-between items-center glass sticky top-0 z-50 m-4 rounded-xl">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          DriveElite
        </h1>
        <div className="hidden md:flex gap-8">
          <a href="#" className="hover:text-blue-400">Inventory</a>
          <a href="#" className="hover:text-blue-400">Premium</a>
          <a href="#" className="hover:text-blue-400">Concierge</a>
        </div>
        <button className="px-6 py-2 rounded-full font-semibold">Join Elite</button>
      </nav>

      {/* Hero with 3D Section */}
      <section className="h-[70vh] relative flex items-center px-8 md:px-20">
        <div className="flex-1 z-10">
          <motion.h2 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-6xl font-black mb-6"
          >
            Experience <br /><span className="text-blue-500">Pure Performance</span>
          </motion.h2>
          <p className="text-gray-400 text-lg mb-8 max-w-md">
            Premium car bookings with 3D showcases. Rent the most elite brands with a single click and secure instant payments via QR.
          </p>
          
          <form onSubmit={handleSearch} className="flex gap-4 glass p-2 rounded-2xl max-w-xl">
            <div className="flex-1 flex items-center px-4 gap-2">
              <Search className="text-gray-400" size={20} />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by brand (e.g. Tesla, BMW)" 
                className="bg-transparent border-none w-full"
              />
            </div>
            <button type="submit" className="px-8 py-3 rounded-xl">Explore</button>
          </form>
        </div>

        <div className="flex-1 h-full hidden md:block">
          <Canvas shadows>
            <PerspectiveCamera makeDefault position={[0, 2, 8]} />
            <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2.1} />
            <Environment preset="city" />
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} castShadow />
            <Car3D color={selectedCar ? (selectedCar.brand === 'Tesla' ? '#ff0000' : '#4f46e5') : '#6366f1'} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}>
              <planeGeometry args={[100, 100]} />
              <MeshReflectorMaterial 
                blur={[300, 100]}
                resolution={2048}
                mixBlur={1}
                mixStrength={40}
                roughness={1}
                depthScale={1.2}
                minDepthThreshold={0.4}
                maxDepthThreshold={1.4}
                color="#050505"
                metalness={0.5}
                mirror={0}
              />
            </mesh>
          </Canvas>
        </div>
      </section>

      {/* Car List */}
      <section className="py-20 px-8 md:px-20 bg-[#0b1120]">
        <h3 className="text-3xl font-bold mb-12 flex items-center gap-3">
          <div className="w-2 h-8 bg-blue-500 rounded-full" /> Branded Inventory
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cars.map(car => (
            <motion.div 
              key={car.id} 
              whileHover={{ scale: 1.02 }}
              className="glass p-6 car-card cursor-pointer flex flex-col gap-4"
              onClick={() => setSelectedCar(car)}
            >
              <img src={car.image} alt={car.model} className="w-full h-48 object-cover rounded-xl" />
              <div className="flex justify-between items-end">
                <div>
                  <h4 className="text-xl font-bold">{car.brand} {car.model}</h4>
                  <p className="text-blue-400 font-semibold text-2xl">${car.price.toLocaleString()}/day</p>
                </div>
                <div className="bg-white/10 p-2 rounded-lg">
                  <Smartphone className="text-white" size={24} />
                </div>
              </div>
              <button onClick={() => setSelectedCar(car)} className="w-full py-3">Book Experience</button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Modals for Booking & Payment */}
      <AnimatePresence>
        {selectedCar && bookingStatus !== 'success' && (
          <div className="modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#1e293b] p-8 rounded-3xl w-full max-w-2xl glass relative"
            >
              <button 
                onClick={() => { setSelectedCar(null); setBookingStatus('idle'); }} 
                className="absolute top-6 right-6 text-gray-400 hover:text-white"
              >✕</button>

              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1">
                  <img src={selectedCar.image} className="w-full h-40 object-cover rounded-xl mb-4" />
                  <h2 className="text-2xl font-bold">{selectedCar.brand} {selectedCar.model}</h2>
                  <p className="text-gray-400">Premium Rental Service</p>
                  <p className="text-3xl font-black mt-4">${selectedCar.price.toLocaleString()}</p>
                </div>

                <div className="flex-1">
                  {bookingStatus === 'idle' ? (
                    <form onSubmit={handleBooking} className="flex flex-col gap-4">
                      <div className="flex items-center gap-2 glass px-3 py-1">
                        <User size={18} className="text-blue-400" />
                        <input 
                          required 
                          placeholder="Your Full Name" 
                          className="w-full bg-transparent border-none"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div className="flex items-center gap-2 glass px-3 py-1">
                        <Mail size={18} className="text-blue-400" />
                        <input 
                          required 
                          type="email" 
                          placeholder="Email Address" 
                          className="w-full bg-transparent border-none"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div className="flex gap-2">
                        <input 
                          required 
                          type="date" 
                          className="w-1/2" 
                          value={formData.pickup}
                          onChange={(e) => setFormData({ ...formData, pickup: e.target.value })}
                        />
                        <input 
                          required 
                          type="date" 
                          className="w-1/2" 
                          value={formData.return}
                          onChange={(e) => setFormData({ ...formData, return: e.target.value })}
                        />
                      </div>
                      <button type="submit" className="mt-4 flex items-center justify-center gap-2">
                        <CheckCircle size={20} /> Confirm Booking Details
                      </button>
                    </form>
                  ) : (
                    <div className="text-center flex flex-col items-center">
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <CreditCard className="text-blue-400" /> Complete Payment
                      </h3>
                      {qrCode ? (
                        <div className="bg-white p-4 rounded-2xl mb-4">
                          <img src={qrCode} alt="QR Code" className="w-48 h-48" />
                          <p className="text-black font-bold mt-2 text-sm">Scan to Pay</p>
                        </div>
                      ) : (
                        <div className="animate-pulse w-48 h-48 bg-gray-700 rounded-2xl mb-4" />
                      )}
                      <p className="text-gray-400 text-sm mb-4">A booking confirmation has been sent to both you and our fleet officer.</p>
                      <button onClick={handlePaymentConfirm} className="w-full py-3">I have Paid</button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {bookingStatus === 'success' && (
          <div className="modal-overlay">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass p-12 text-center flex flex-col items-center gap-6"
            >
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle size={40} className="text-white" />
              </div>
              <h2 className="text-3xl font-bold">Booking Confirmed!</h2>
              <p className="text-gray-400">Your {selectedCar?.brand} {selectedCar?.model} is being prepared.</p>
              <p className="text-sm bg-blue-500/20 text-blue-400 px-4 py-2 rounded-full">Officer Notified: officer@carportal.com</p>
              <button 
                onClick={() => { setSelectedCar(null); setBookingStatus('idle'); fetchCars(); }} 
                className="w-full"
              >Back to Home</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="p-12 text-center text-gray-600 border-t border-white/5">
        &copy; 2026 DriveElite Car Booking Solutions. All rights reserved.
      </footer>
    </div>
  );
};

export default App;
