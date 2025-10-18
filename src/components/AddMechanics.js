

import React, { useState, useEffect } from "react";
import { ref, get, set, remove, push } from "firebase/database";
import { db } from "../pages/Firebase";

export default function AddMechanics() {
  const [mechanics, setMechanics] = useState({});
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1); // 🔹 pagination state
  const itemsPerPage = 5; // 🔹 show only 5 mechanics per page

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    experience: "",
    status: "Active",
  });

  useEffect(() => {
    const mechanicsRef = ref(db, "mechanics");
    get(mechanicsRef).then((snap) => setMechanics(snap.val() || {}));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.name ||
      !formData.mobile ||
      !formData.email ||
      !formData.experience
    )
      return alert("Enter all fields");

    if (editId) {
      await set(ref(db, `mechanics/${editId}`), {
        ...formData,
        timestamp: mechanics[editId]?.timestamp || Date.now(),
      });
    } else {
      const newRef = push(ref(db, "mechanics"));
      await set(newRef, {
        ...formData,
        timestamp: Date.now(),
      });
    }

    setFormData({
      name: "",
      mobile: "",
      email: "",
      experience: "",
      status: "Active",
    });
    setEditId(null);
    setShowForm(false);
    get(ref(db, "mechanics")).then((snap) => setMechanics(snap.val() || {}));
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this mechanic?")) {
      await remove(ref(db, `mechanics/${id}`));
      get(ref(db, "mechanics")).then((snap) => setMechanics(snap.val() || {}));
    }
  };

  const handleEdit = (id) => {
    setEditId(id);
    setFormData(mechanics[id]);
    setShowForm(true);
  };

  // 🔹 Sort by timestamp (recent first)
  const filteredMechanics = Object.entries(mechanics)
    .sort((a, b) => (b[1].timestamp || 0) - (a[1].timestamp || 0))
    .filter(
      ([, m]) =>
        m.name?.toLowerCase().includes(search.toLowerCase()) ||
        m.mobile?.includes(search) ||
        m.email?.toLowerCase().includes(search.toLowerCase())
    );

  // 🔹 Pagination logic
  const totalPages = Math.ceil(filteredMechanics.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentMechanics = filteredMechanics.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const total = Object.keys(mechanics).length;
  const active = Object.values(mechanics).filter(
    (m) => m.status === "Active"
  ).length;
  const inactive = Object.values(mechanics).filter(
    (m) => m.status === "Inactive"
  ).length;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 font-sans">
      <h2 className="text-2xl font-bold mb-4 text-center sm:text-left">
        Mechanics Management
      </h2>

      {/* Summary Cards */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 bg-blue-600 text-white rounded-lg p-4 text-center sm:text-left">
          <h3 className="font-medium">Total Mechanics</h3>
          <p className="text-xl font-semibold">{total}</p>
        </div>
        <div className="flex-1 bg-green-600 text-white rounded-lg p-4 text-center sm:text-left">
          <h3 className="font-medium">Active Mechanics</h3>
          <p className="text-xl font-semibold">{active}</p>
        </div>
        <div className="flex-1 bg-red-600 text-white rounded-lg p-4 text-center sm:text-left">
          <h3 className="font-medium">Inactive Mechanics</h3>
          <p className="text-xl font-semibold">{inactive}</p>
        </div>
      </div>

      {/* Add Mechanic Button */}
      <div className="mb-4 flex justify-center sm:justify-start">
        <button
          onClick={() => {
            setShowForm(true);
            setEditId(null);
            setFormData({
              name: "",
              mobile: "",
              email: "",
              experience: "",
              status: "Active",
            });
          }}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
        >
          Add Mechanic
        </button>
      </div>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search by name, mobile or email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-gray-300 rounded-lg p-2 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-lg w-full max-w-md flex flex-col gap-3"
          >
            <h3 className="text-xl font-semibold mb-2">
              {editId ? "Edit Mechanic" : "Add Mechanic"}
            </h3>
            <input
              type="text"
              placeholder="Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Mobile"
              value={formData.mobile}
              onChange={(e) =>
                setFormData({ ...formData, mobile: e.target.value })
              }
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Experience (years)"
              value={formData.experience}
              onChange={(e) =>
                setFormData({ ...formData, experience: e.target.value })
              }
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div className="flex flex-col sm:flex-row justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                {editId ? "Update" : "Add"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mechanics Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300 min-w-[600px]">
          <thead className="bg-blue-600 text-white">
            <tr>
              {["Name", "Mobile", "Email", "Experience", "Status", "Actions"].map(
                (th) => (
                  <th
                    key={th}
                    className="border border-gray-300 px-3 py-2 text-center"
                  >
                    {th}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {currentMechanics.length > 0 ? (
              currentMechanics.map(([id, m]) => (
                <tr
                  key={id}
                  className={
                    m.status === "Active" ? "bg-gray-100" : "bg-red-100"
                  }
                >
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {m.name}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {m.mobile}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {m.email}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {m.experience}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {m.status}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center flex justify-center gap-2 flex-wrap">
                    <button
                      onClick={() => handleEdit(id)}
                      className="bg-yellow-400 hover:bg-yellow-500 text-black px-2 py-1 rounded"
                    >
                      Update
                    </button>
                    <button
                      onClick={() => handleDelete(id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center p-4">
                  No mechanics found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 🔹 Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-4">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg ${
              currentPage === 1
                ? "bg-gray-400 cursor-not-allowed text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            Prev
          </button>

          <span className="font-semibold text-gray-700">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg ${
              currentPage === totalPages
                ? "bg-gray-400 cursor-not-allowed text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
