import React, { useState, useEffect } from "react";
import { db } from "../pages/Firebase";
import { ref, push, set, get } from "firebase/database";
import { useNavigate } from "react-router-dom";
import { 
  X, Save, Plus, Trash2, User, Phone, MapPin, 
  Car, FileText, Shield, DollarSign 
} from "lucide-react";

export default function AddBikeForm({
  editBikeId,
  setEditBikeId,
  setShowForm,
}) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    vehicleType: "",
    bikeNo: "",
    companyName: "",
    modelName: "",
    insurance: "No",
    ownerName: "",
    address: "",
    mobile: "",
    workList: [{ work: "", quantity: "", price: "", cost: "" }],
    images: [],
    imagePreviews: [],
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [companySuggestions, setCompanySuggestions] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const companies = [
    "Honda",
    "Yamaha",
    "Suzuki",
    "Royal Enfield",
    "Bajaj",
    "TVS",
    "KTM",
    "Hyundai",
    "Toyota",
    "Maruti",
    "Mahindra",
    "Tata",
  ];

  useEffect(() => {
    if (!editBikeId) return;
    const fetchBike = async () => {
      const bikeSnapshot = await get(ref(db, `bikes/${editBikeId}`));
      if (bikeSnapshot.exists()) {
        const data = bikeSnapshot.val();
        setForm({
          vehicleType: data.vehicleType || "",
          bikeNo: data.bikeNo,
          companyName: data.companyName,
          modelName: data.modelName,
          insurance: data.insurance,
          ownerName: data.owner.name,
          address: data.owner.address,
          mobile: data.owner.mobile,
          workList:
            data.workList ||
            [{ work: "", quantity: "", price: "", cost: "" }],
          images: data.images || [],
          imagePreviews: data.images || [],
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    fetchBike();
  }, [editBikeId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "companyName") {
      if (!value) setCompanySuggestions([]);
      else {
        const filtered = companies.filter((c) =>
          c.toLowerCase().includes(value.toLowerCase())
        );
        setCompanySuggestions(filtered);
      }
    }
  };

  const handleWorkChange = (index, field, value) => {
    const newWorkList = [...form.workList];
    newWorkList[index][field] = value;

    // Auto-calculate cost when both quantity & price are present
    if (field === "quantity" || field === "price") {
      const qty = parseFloat(newWorkList[index].quantity) || 0;
      const price = parseFloat(newWorkList[index].price) || 0;
      if (qty > 0 && price > 0) {
        newWorkList[index].cost = (qty * price).toFixed(2);
      }
    }

    setForm({ ...form, workList: newWorkList });
  };

  const addWorkItem = () =>
    setForm({
      ...form,
      workList: [
        ...form.workList,
        { work: "", quantity: "", price: "", cost: "" },
      ],
    });

  const removeWorkItem = (index) => {
    if (form.workList.length > 1) {
      const newWorkList = form.workList.filter((_, i) => i !== index);
      setForm({ ...form, workList: newWorkList });
    }
  };

  const handleSelectCompany = (company) => {
    setForm({ ...form, companyName: company });
    setCompanySuggestions([]);
  };

  const resetForm = () => {
    setForm({
      vehicleType: "",
      bikeNo: "",
      companyName: "",
      modelName: "",
      insurance: "No",
      ownerName: "",
      address: "",
      mobile: "",
      workList: [{ work: "", quantity: "", price: "", cost: "" }],
      images: [],
      imagePreviews: [],
    });
    if (setEditBikeId) setEditBikeId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg("");

    try {
      if (editBikeId) {
        await set(ref(db, `bikes/${editBikeId}`), {
          vehicleType: form.vehicleType,
          bikeNo: form.bikeNo,
          companyName: form.companyName,
          modelName: form.modelName,
          insurance: form.insurance,
          owner: {
            name: form.ownerName,
            address: form.address,
            mobile: form.mobile,
          },
          workList: form.workList, // includes work, quantity, price, cost
          images: form.images || [],
          updatedAt: Date.now(),
        });
        setSuccessMsg("Bike details updated successfully ✅");
        if (setEditBikeId) setEditBikeId(null);
      } else {
        const newBikeRef = ref(db, "bikes");
        const newBike = push(newBikeRef);
        await set(newBike, {
          vehicleType: form.vehicleType,
          bikeNo: form.bikeNo,
          companyName: form.companyName,
          modelName: form.modelName,
          insurance: form.insurance,
          owner: {
            name: form.ownerName,
            address: form.address,
            mobile: form.mobile,
          },
          workList: form.workList,
          images: form.images || [],
          createdAt: Date.now(),
        });
        setSuccessMsg("Bike details added successfully ✅");
      }

      setShowModal(true);
    } catch (error) {
      console.error(error);
      setSuccessMsg("❌ Error saving bike details");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 md:p-8 shadow-2xl border border-white/20 max-h-[85vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-800 font-display">
            {editBikeId ? "Edit Vehicle" : "Add New Vehicle"}
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            {editBikeId ? "Update vehicle information" : "Fill in the details to add a new vehicle"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowModal(false);
            if (setShowForm) setShowForm(false);
          }}
          className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Vehicle Information Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Car className="w-5 h-5 text-blue-600" />
            <h4 className="text-lg font-bold text-gray-800">Vehicle Information</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vehicle Type *
              </label>
              <select
                name="vehicleType"
                value={form.vehicleType}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Select Vehicle Type</option>
                <option value="2">🏍️ 2 Wheeler</option>
                <option value="4">🚗 4 Wheeler</option>
                <option value="Commercial">🚚 Commercial</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vehicle Number *
              </label>
              <input
                name="bikeNo"
                placeholder="e.g., MH12AB1234"
                value={form.bikeNo}
                onChange={handleChange}
                required
                className="input-field uppercase"
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company/Brand *
              </label>
              <input
                name="companyName"
                placeholder="e.g., Honda, Toyota"
                value={form.companyName}
                onChange={handleChange}
                required
                autoComplete="off"
                className="input-field"
              />
              {companySuggestions.length > 0 && (
                <ul className="absolute z-20 top-full left-0 right-0 bg-white border border-gray-300 rounded-lg max-h-40 overflow-y-auto mt-1 shadow-lg">
                  {companySuggestions.map((c, idx) => (
                    <li
                      key={idx}
                      onClick={() => handleSelectCompany(c)}
                      className="px-4 py-2 hover:bg-blue-500 hover:text-white cursor-pointer transition-colors"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model Name
              </label>
              <input
                name="modelName"
                placeholder="e.g., City, Activa"
                value={form.modelName}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Shield className="w-4 h-4 inline mr-1" />
                Insurance Status
              </label>
              <select
                name="insurance"
                value={form.insurance}
                onChange={handleChange}
                className="input-field"
              >
                <option value="Yes">✅ Yes</option>
                <option value="No">❌ No</option>
              </select>
            </div>
          </div>
        </div>

        {/* Owner Details Section */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-green-600" />
            <h4 className="text-lg font-bold text-gray-800">Owner Details</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Owner Name *
              </label>
              <input
                name="ownerName"
                placeholder="Full Name"
                value={form.ownerName}
                onChange={handleChange}
                required
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                Mobile Number *
              </label>
              <input
                name="mobile"
                placeholder="10-digit mobile number"
                value={form.mobile}
                onChange={handleChange}
                required
                type="tel"
                className="input-field"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Address *
              </label>
              <textarea
                name="address"
                placeholder="Complete address"
                value={form.address}
                onChange={handleChange}
                required
                rows={3}
                className="input-field resize-y"
              />
            </div>
          </div>
        </div>

        {/* Service/Work List Section */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              <h4 className="text-lg font-bold text-gray-800">Services & Repairs</h4>
            </div>
            <button
              type="button"
              onClick={addWorkItem}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>
          </div>
          
          <div className="space-y-3">
            {form.workList.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-4 shadow-sm border border-gray-200"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                  <div className="md:col-span-5">
                    <input
                      placeholder="Service/Work Description"
                      value={item.work}
                      onChange={(e) =>
                        handleWorkChange(index, "work", e.target.value)
                      }
                      className="input-field"
                      required={!!item.work || !!item.cost}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      placeholder="Qty"
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        handleWorkChange(index, "quantity", e.target.value)
                      }
                      className="input-field"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      placeholder="Price"
                      type="number"
                      value={item.price}
                      onChange={(e) =>
                        handleWorkChange(index, "price", e.target.value)
                      }
                      className="input-field"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      placeholder="Total Cost"
                      type="number"
                      value={item.cost}
                      onChange={(e) =>
                        handleWorkChange(index, "cost", e.target.value)
                      }
                      className="input-field"
                      required={!!item.work}
                    />
                  </div>
                  <div className="md:col-span-1 flex items-center">
                    {form.workList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWorkItem(index)}
                        className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {form.workList.length > 0 && (
            <div className="mt-4 pt-4 border-t border-purple-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-semibold">Total Amount:</span>
                <span className="text-2xl font-bold text-purple-700">
                  ₹{form.workList.reduce((sum, item) => sum + (Number(item.cost) || 0), 0).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 py-3.5 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>{editBikeId ? "Update Vehicle" : "Save Vehicle"}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowModal(false);
              if (setShowForm) setShowForm(false);
            }}
            className="btn-secondary px-6 py-3.5"
          >
            Cancel
          </button>
        </div>
      </form>

      {successMsg && (
        <div className={`mt-4 p-4 rounded-lg text-center font-medium ${
          successMsg.includes("Error") || successMsg.includes("❌")
            ? "bg-red-100 text-red-700 border border-red-300"
            : "bg-green-100 text-green-700 border border-green-300"
        }`}>
          {successMsg}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h4 className="text-lg font-semibold mb-4 text-center">
              Do you want to add another bike?
            </h4>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => {
                  resetForm();
                  setShowModal(false);
                }}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
              >
                Yes
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  if (setShowForm) setShowForm(false);
                  navigate("/dashboard");
                }}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
