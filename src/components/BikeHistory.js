
import React, { useState, useEffect } from "react";
import { db } from "../pages/Firebase";
import { ref, get } from "firebase/database";
import { 
  Search, Car, Bike, Truck, User, Phone, MapPin, 
  ChevronRight, CheckCircle, XCircle, Calendar,
  FileText, IndianRupee, X
} from "lucide-react";

export default function BikeHistory() {
  const [bikeNo, setBikeNo] = useState("");
  const [bikes, setBikes] = useState([]);
  const [displayBikes, setDisplayBikes] = useState([]);
  const [selectedBike, setSelectedBike] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // ✅ Fetch all bikes (recent first)
  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const bikesRef = ref(db, "bikes");
        const snapshot = await get(bikesRef);
        const data = snapshot.val() || {};

        // Convert object to array & sort by createdAt DESC
        const bikeArray = Object.values(data)
          .map((b) => ({
            ...b,
            createdAt: b.createdAt || 0, // default if missing
          }))
          .sort((a, b) => b.createdAt - a.createdAt);

        setBikes(bikeArray);
        setDisplayBikes(bikeArray);
      } catch (err) {
        console.error(err);
        setError("Error fetching bike data");
      }
    };
    fetchBikes();
  }, []);

  // ✅ Live search + status filter
  useEffect(() => {
    const searchValue = bikeNo.toLowerCase();
    let filtered = bikes;

    // Filter by status
    if (statusFilter === "Finalized") {
      filtered = filtered.filter((b) => b.lastInvoice);
    } else if (statusFilter === "Not Finalized") {
      filtered = filtered.filter((b) => !b.lastInvoice);
    }

    // Filter by search text
    if (searchValue) {
      filtered = filtered.filter(
        (bike) =>
          bike.bikeNo?.toLowerCase().includes(searchValue) ||
          bike.owner?.name?.toLowerCase().includes(searchValue)
      );
    }

    setDisplayBikes(filtered);
    setError(filtered.length === 0 ? "No bikes found!" : "");
  }, [bikeNo, bikes, statusFilter]);

  return (
    <div className="container mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-6 animate-slide-up">
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2 font-display">
          Service History
        </h1>
        <p className="text-gray-600 text-sm">Track and manage all vehicle service records</p>
      </div>

      {/* Filter & Search Section */}
      <div className="bg-white rounded-xl p-4 shadow-md border border-gray-100 mb-6">
        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {["All", "Finalized", "Not Finalized"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                statusFilter === status
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {status === "Finalized" && <CheckCircle className="w-4 h-4 inline mr-1" />}
              {status === "Not Finalized" && <XCircle className="w-4 h-4 inline mr-1" />}
              {status}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by vehicle number or owner name..."
            value={bikeNo}
            onChange={(e) => setBikeNo(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 border-2 border-yellow-200 text-yellow-800 px-4 py-3 rounded-xl text-sm mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Selected Vehicle Details */}
      {selectedBike && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 animate-slide-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-t-xl">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {selectedBike.vehicleType === "2" ? (
                    <Bike className="w-6 h-6 text-white" />
                  ) : selectedBike.vehicleType === "4" ? (
                    <Car className="w-6 h-6 text-white" />
                  ) : (
                    <Truck className="w-6 h-6 text-white" />
                  )}
                  <h3 className="text-2xl font-bold text-white">
                    {selectedBike.bikeNo}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    selectedBike.lastInvoice
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}>
                    {selectedBike.lastInvoice ? "✓ Finalized" : "✗ Not Finalized"}
                  </span>
                </div>
                <p className="text-blue-100 text-sm">
                  {selectedBike.companyName} {selectedBike.modelName}
                </p>
              </div>
              <button
                onClick={() => setSelectedBike(null)}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Owner Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-600 font-semibold">Owner</span>
                </div>
                <p className="font-bold text-gray-800">{selectedBike.owner.name}</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Phone className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-gray-600 font-semibold">Mobile</span>
                </div>
                <p className="font-bold text-gray-800">{selectedBike.owner.mobile}</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-purple-600" />
                  <span className="text-xs text-gray-600 font-semibold">Address</span>
                </div>
                <p className="font-bold text-gray-800 text-sm line-clamp-1">{selectedBike.owner.address}</p>
              </div>
            </div>

            {/* Services Table */}
            <div className="mb-6">
              <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Service Details
              </h4>
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <table className="w-full text-sm">
                  <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">Service</th>
                      <th className="px-4 py-3 text-center font-semibold">Qty</th>
                      <th className="px-4 py-3 text-right font-semibold">Price</th>
                      <th className="px-4 py-3 text-right font-semibold">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {selectedBike.workList?.map((item, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-700">{item.work}</td>
                        <td className="px-4 py-3 text-center text-gray-600">{item.quantity || "-"}</td>
                        <td className="px-4 py-3 text-right text-gray-600">₹{item.price || "-"}</td>
                        <td className="px-4 py-3 text-right font-medium text-gray-800">₹{Number(item.cost || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr className="bg-gradient-to-r from-green-50 to-emerald-50 font-bold">
                      <td className="px-4 py-3 text-gray-800" colSpan="3">Total</td>
                      <td className="px-4 py-3 text-right text-green-700 text-lg">
                        ₹{selectedBike.workList?.reduce(
                          (sum, item) => sum + Number(item.cost || 0),
                          0
                        ).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Finalized Invoice Info */}
            {selectedBike.lastInvoice && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-green-600" />
                  Invoice Summary
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <span className="text-xs text-gray-600">Discount</span>
                    <p className="text-lg font-bold text-gray-800">{selectedBike.lastInvoice.discount}%</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Tax</span>
                    <p className="text-lg font-bold text-gray-800">{selectedBike.lastInvoice.tax}%</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Grand Total</span>
                    <p className="text-lg font-bold text-green-700">₹{selectedBike.lastInvoice.grandTotal.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Invoice Date
                    </span>
                    <p className="text-sm font-bold text-gray-800">{new Date(selectedBike.lastInvoice.date).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Vehicles List */}
      {!selectedBike && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold text-gray-800 font-display">
              {statusFilter === "All" ? "All Vehicles" : `${statusFilter} Vehicles`}
            </h3>
            <span className="text-sm text-gray-600 font-semibold">
              {displayBikes.length} {displayBikes.length === 1 ? "vehicle" : "vehicles"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayBikes.map((bike, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer group"
                onClick={() => setSelectedBike(bike)}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {bike.vehicleType === "2" ? (
                        <Bike className="w-5 h-5 text-purple-600" />
                      ) : bike.vehicleType === "4" ? (
                        <Car className="w-5 h-5 text-green-600" />
                      ) : (
                        <Truck className="w-5 h-5 text-orange-600" />
                      )}
                      <h4 className="font-bold text-gray-800 text-lg">{bike.bikeNo}</h4>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {bike.companyName} {bike.modelName}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <User className="w-3.5 h-3.5" />
                      <span className="font-medium">{bike.owner.name}</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      bike.lastInvoice
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {bike.lastInvoice ? "✓" : "✗"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
