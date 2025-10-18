import React, { useState, useEffect } from "react";
import { ref, onValue, remove } from "firebase/database";
import { db } from "../pages/Firebase";
import AddBikeForm from "./AddBikeForm";
import { 
  Car, Bike, Truck, Wrench, IndianRupee, Users, 
  Edit, Trash2, ChevronDown, ChevronUp, TrendingUp,
  User, Phone, MapPin, Plus
} from "lucide-react";

export default function Dashboard() {
  const [bikes, setBikes] = useState({});
  const [mechanicsCount, setMechanicsCount] = useState(0); // ✅ mechanic count
  const [editBikeId, setEditBikeId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedBikeId, setExpandedBikeId] = useState(null); 
  const bikesPerPage = 6;

  // Fetch bikes
  useEffect(() => {
    const bikesRef = ref(db, "bikes");
    const unsub = onValue(bikesRef, (snap) => setBikes(snap.val() || {}));
    return () => unsub();
  }, []);

  // ✅ Fetch mechanics count
  useEffect(() => {
    const mechanicsRef = ref(db, "mechanics");
    const unsubscribe = onValue(mechanicsRef, (snap) => {
      const data = snap.val() || {};
      setMechanicsCount(Object.keys(data).length);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Delete this bike?"))
      await remove(ref(db, `bikes/${id}`));
  };

  const getTotal = (list) =>
    list?.reduce((sum, i) => sum + Number(i.cost || 0), 0) || 0;

  const bikeList = Object.entries(bikes).reverse();

  // Pagination
  const indexOfLastBike = currentPage * bikesPerPage;
  const indexOfFirstBike = indexOfLastBike - bikesPerPage;
  const currentBikes = bikeList.slice(indexOfFirstBike, indexOfLastBike);
  const totalPages = Math.ceil(bikeList.length / bikesPerPage);

  const nextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages));
  const prevPage = () => setCurrentPage((p) => Math.max(p - 1, 1));

  // Dashboard summary
  const totalBikes = bikeList.length;
  const total2W = bikeList.filter(([_, b]) => b.vehicleType === "2").length;
  const total4W = bikeList.filter(([_, b]) => b.vehicleType === "4").length;
  const totalCommercial = bikeList.filter(
    ([_, b]) => b.vehicleType === "Commercial"
  ).length;
  const totalWorks = bikeList.reduce(
    (sum, [_, b]) => sum + (b.workList?.length || 0),
    0
  );
  const totalBill = bikeList.reduce(
    (sum, [_, b]) => sum + getTotal(b.workList),
    0
  );

  const statsCards = [
    { title: "Total Vehicles", value: totalBikes, icon: Car, color: "from-blue-500 to-blue-600" },
    { title: "2-Wheelers", value: total2W, icon: Bike, color: "from-purple-500 to-purple-600" },
    { title: "4-Wheelers", value: total4W, icon: Car, color: "from-green-500 to-green-600" },
    { title: "Commercial", value: totalCommercial, icon: Truck, color: "from-orange-500 to-orange-600" },
    { title: "Total Services", value: totalWorks, icon: Wrench, color: "from-pink-500 to-pink-600" },
    { title: "Mechanics", value: mechanicsCount, icon: Users, color: "from-indigo-500 to-indigo-600" },
    { title: "Total Revenue", value: `₹${totalBill.toLocaleString()}`, icon: IndianRupee, color: "from-emerald-500 to-emerald-600" },
  ];

  return (
    <div className="container mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-6 animate-slide-up">
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2 font-display">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 text-sm">Welcome back! Here's what's happening with your garage today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 mb-6">
        {statsCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-200 border border-gray-100 animate-slide-up"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <TrendingUp className="w-3 h-3 text-green-500" />
              </div>
              <h4 className="text-gray-500 text-[10px] font-semibold uppercase tracking-wide mb-1">{stat.title}</h4>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-auto">
            <AddBikeForm
              editBikeId={editBikeId}
              setEditBikeId={setEditBikeId}
              setShowForm={setShowForm}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold text-gray-800 font-display">Recent Vehicles</h3>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary px-4 py-2 flex items-center gap-1.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Vehicle
        </button>
      </div>
      {totalBikes === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Bike className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No vehicles added yet. Add your first vehicle to get started!</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
            {currentBikes.map(([id, b]) => {
              const isExpanded = expandedBikeId === id;
              const visibleWorks = isExpanded ? b.workList : b.workList?.slice(0, 2);

              return (
                <div
                  key={id}
                  className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-200 border border-gray-100"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        {b.vehicleType === "2" ? (
                          <Bike className="w-4 h-4 text-purple-600" />
                        ) : b.vehicleType === "4" ? (
                          <Car className="w-4 h-4 text-green-600" />
                        ) : (
                          <Truck className="w-4 h-4 text-orange-600" />
                        )}
                        <h4 className="text-base font-bold text-gray-800">
                          {b.bikeNo}
                        </h4>
                      </div>
                      <p className="text-gray-600 text-xs">
                        {b.companyName} {b.modelName}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditBikeId(id);
                          setShowForm(true);
                        }}
                        className="p-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(id)}
                        className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Owner Info */}
                  <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-3 mb-3">
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-blue-600" />
                          <span className="font-semibold text-gray-800">{b.owner.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-green-600" />
                          <span className="text-gray-700">{b.owner.mobile}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-red-600 mt-0.5 flex-shrink-0" />
                        <p className="text-gray-700 line-clamp-1">{b.owner.address}</p>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                        <span className="text-gray-500 text-[10px]">Insurance</span>
                        <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.insurance === "Yes" 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {b.insurance === "Yes" ? "✓" : "✗"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Services Table */}
                  {b.workList && b.workList.length > 0 && (
                    <div className="overflow-hidden rounded-lg border border-gray-200">
                      <table className="w-full text-xs">
                        <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                          <tr>
                            <th className="px-3 py-2 text-left font-semibold text-[11px]">Service</th>
                            <th className="px-3 py-2 text-right font-semibold text-[11px]">Cost</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white">
                          {visibleWorks?.map((w, i) => (
                            <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="px-3 py-2 text-gray-700">{w.work}</td>
                              <td className="px-3 py-2 text-right font-medium text-gray-800">
                                ₹{Number(w.cost).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-gradient-to-r from-green-50 to-emerald-50">
                            <td className="px-3 py-2 font-bold text-gray-800">Total</td>
                            <td className="px-3 py-2 text-right font-bold text-green-700">
                              ₹{getTotal(b.workList).toLocaleString()}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Expand/Collapse Button */}
                  {b.workList && b.workList.length > 2 && (
                    <button
                      onClick={() => setExpandedBikeId(isExpanded ? null : id)}
                      className="mt-2 w-full flex items-center justify-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-xs transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          <span>Show Less</span>
                          <ChevronUp className="w-3 h-3" />
                        </>
                      ) : (
                        <>
                          <span>+{b.workList.length - 2} more</span>
                          <ChevronDown className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-6">
              <button
                className="btn-primary px-6 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={prevPage}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <div className="bg-white px-4 py-2 rounded-lg shadow-md border border-blue-200">
                <span className="font-bold text-gray-800 text-sm">
                  {currentPage} / {totalPages}
                </span>
              </div>
              <button
                className="btn-primary px-6 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={nextPage}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

