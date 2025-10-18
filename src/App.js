
// import React from "react";
// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import { AuthProvider } from "./context/AuthContext";
// import Dashboard from "./components/Dashboard";
// import AddBikeForm from "./components/AddBikeForm";
// import BikeHistory from "./components/BikeHistory";
// import Login from "./pages/Login";
// import AddMechanics from "./components/AddMechanics";
// import BillGeneration from "./components/BillGeneration";

// function App() {
//   return (
//     <AuthProvider>
//       <Router>
//         <Routes>
//           <Route path="/" element={<Login />} />
//           <Route path="/dashboard" element={<Dashboard />} />
//           <Route path="/addbikeform" element={<AddBikeForm />} />
//           <Route path="/addmechanics" element={<AddMechanics />} />
//           <Route path="/bike-history" element={<BikeHistory />} />
//           <Route path="Bill-generator" element={<BillGeneration />} />
//         </Routes>
//       </Router>
//     </AuthProvider>
//   );
// }

// export default App;
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import AddBikeForm from "./components/AddBikeForm";
import BikeHistory from "./components/BikeHistory";
import Login from "./pages/Login";
import AddMechanics from "./components/AddMechanics";
import BillGeneration from "./components/BillGeneration";

function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      <Navbar />
      <main className="flex-1 p-6 md:p-8 overflow-auto scrollbar-hide">{children}</main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <AppLayout>
                <Dashboard />
              </AppLayout>
            }
          />
          <Route
            path="/addbikeform"
            element={
              <AppLayout>
                <AddBikeForm />
              </AppLayout>
            }
          />
          <Route
            path="/addmechanics"
            element={
              <AppLayout>
                <AddMechanics />
              </AppLayout>
            }
          />
          <Route
            path="/bike-history"
            element={
              <AppLayout>
                <BikeHistory />
              </AppLayout>
            }
          />
          <Route
            path="/bill-generator"
            element={
              <AppLayout>
                <BillGeneration />
              </AppLayout>
            }
          />
          <Route path="*" element={<div>404 Page Not Found</div>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
