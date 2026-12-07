
// import {
//   BrowserRouter,
//   Routes,
//   Route,
//   Navigate
// } from "react-router-dom";

// import Dashboard from "./pages/dashboard/Dashboard.jsx";
// import Login from "./pages/auth/Login.jsx";
// import Register from "./pages/auth/Register.jsx";
// import VerifyOtp from "./pages/auth/VerifyOtp.jsx";

// // import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
// import DashboardLayout from "./components/layouts/DashboardLayout.jsx";

// import { AuthProvider } from "./context/AuthContext.jsx";

// import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
// import ResetPassword from "./pages/auth/ResetPassword.jsx";

// import Documents from "./pages/dashboard/Documents.jsx";
// import Chat from "./pages/chat/Chat.jsx";
// import DocumentViewer from "./pages/dashboard/DocumentViewer.jsx";
// import Settings from "./pages/dashboard/Settings.jsx";
// import ProtectedRoute from "./components/common/ProtechtectedRoute.jsx";

// function App() {
//   return (
//     <BrowserRouter>
//       <AuthProvider>
//         <Routes>

//           {/* Public Routes */}
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/verify-otp" element={<VerifyOtp />} />

//           <Route
//             path="/forgot-password"
//             element={<ForgotPassword />}
//           />

//           <Route
//             path="/reset-password/:token"
//             element={<ResetPassword />}
//           />

//           {/* Protected Routes */}
//           <Route element={<ProtectedRoute />}>
//             <Route element={<DashboardLayout />}>

//               <Route
//                 path="/dashboard"
//                 element={<Dashboard />}
//               />

//               <Route
//                 path="/documents"
//                 element={<Documents />}
//               />

//               <Route
//                 path="/chat"
//                 element={<Chat />}
//               />

//               <Route
//                 path="/documents/view/:documentId"
//                 element={<DocumentViewer />}
//               />

//               <Route
//                 path="/settings"
//                 element={<Settings />}
//               />

//             </Route>
//           </Route>

//           <Route
//             path="/"
//             element={<Navigate to="/dashboard" replace />}
//           />

//         </Routes>
//       </AuthProvider>
//     </BrowserRouter>
//   );
// }

// export default App;

// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// import Dashboard from "./pages/dashboard/Dashboard.jsx";
// import Login from "./pages/auth/Login.jsx";
// import Register from "./pages/auth/Register.jsx";
// import VerifyOtp from "./pages/auth/VerifyOtp.jsx";

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>

//         <Route path="/" element={<Navigate to="/login" replace />} />

//         <Route path="/login" element={<Login />} />

//         <Route path="/register" element={<Register />} />

//         <Route path="/dashboard" element={<Dashboard />} />

//         <Route path="/verify-otp" element={<VerifyOtp />} />

//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;



import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Dashboard from "./pages/dashboard/Dashboard.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import VerifyOtp from "./pages/auth/VerifyOtp.jsx";
import ProtectedRoute from "./components/common/ProtechtectedRoute.jsx";

import { AuthProvider } from "./context/AuthContext.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";
import Documents from "./pages/dashboard/Documents.jsx";
import Chat from "./pages/chat/Chat.jsx";
import DocumentViewer from "./pages/dashboard/DocumentViewer.jsx";
import Settings from "./pages/dashboard/Settings.jsx";
// import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />


          <Route path="/register" element={<Register />} />

          <Route path="/verify-otp" element={<VerifyOtp />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />
            <Route path="/documents" element={<Documents />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/documents/view/:documentId" element={<DocumentViewer />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
