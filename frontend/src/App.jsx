import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <NavBar />

                <div className="container">
                    <Routes>
                        <Route path="/" element={<LoginPage />} />

                        <Route
                            path="/book"
                            element={
                                <ProtectedRoute>
                                    <BookAppointmentPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/my-appointments"
                            element={
                                <ProtectedRoute>
                                    <MyAppointmentsPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/doctor"
                            element={
                                <ProtectedRoute role="doctor">
                                    <Suspense fallback={<p>Loading doctor tools...</p>}>
                                        <DoctorPanel />
                                    </Suspense>
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </div>
            </AuthProvider>
        </BrowserRouter>
    );
}