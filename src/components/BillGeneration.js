import React, { useState, useEffect } from "react";
import { db } from "../pages/Firebase";
import { ref, get, set } from "firebase/database";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { 
  Search, FileText, Download, CheckCircle, Plus, 
  Percent, Receipt, User, Car, Phone, MapPin 
} from "lucide-react";

export default function BillGeneration() {
  const [bikeNo, setBikeNo] = useState("");
  const [allBikes, setAllBikes] = useState([]);
  const [filteredBikes, setFilteredBikes] = useState([]);
  const [bikeData, setBikeData] = useState(null);
  const [bikeKey, setBikeKey] = useState("");
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");
  const [works, setWorks] = useState([]);
  const [newWork, setNewWork] = useState({ work: "", quantity: "", price: "", cost: "" });
  const [isFinal, setIsFinal] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);

  useEffect(() => {
    const fetchBikes = async () => {
      const snapshot = await get(ref(db, "bikes"));
      const data = snapshot.val() || {};
      const bikesArray = Object.entries(data)
        .map(([key, value]) => ({ key, ...value }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setAllBikes(bikesArray);
      setFilteredBikes(bikesArray);
    };
    fetchBikes();
  }, []);

  useEffect(() => {
    if (!bikeNo.trim()) {
      setFilteredBikes(allBikes);
      return;
    }
    const search = bikeNo.toLowerCase();
    const filtered = allBikes.filter(
      (b) =>
        b.bikeNo.toLowerCase().includes(search) ||
        b.owner?.name.toLowerCase().includes(search)
    );
    setFilteredBikes(filtered);
  }, [bikeNo, allBikes]);

  const handleSelectBike = (bike) => {
    setBikeData(bike);
    setBikeKey(bike.key);
    setWorks(bike.workList || []);
    if (bike.lastInvoice) {
      setDiscount(bike.lastInvoice.discount || 0);
      setTax(bike.lastInvoice.tax || 0);
    } else {
      setDiscount("");
      setTax("");
    }
    setIsFinal(!!bike.lastInvoice);
    setIsDownloaded(false);
    setBikeNo(bike.bikeNo);
    // Scroll to invoice section
    setTimeout(() => {
      document.getElementById('invoice')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const addWork = async () => {
    if (!newWork.work || !newWork.cost) return;
    const updatedWorks = [...works, { ...newWork }];
    setWorks(updatedWorks);
    setNewWork({ work: "", quantity: "", price: "", cost: "" });

    if (bikeKey) {
      await set(ref(db, `bikes/${bikeKey}/workList`), updatedWorks);
    }
  };

  const totalCost = works.reduce((sum, w) => sum + Number(w.cost || 0), 0);
  const discountAmount = (totalCost * (discount || 0)) / 100;
  const taxAmount = ((totalCost - discountAmount) * (tax || 0)) / 100;
  const grandTotal = totalCost - discountAmount + taxAmount;

  const generatePDF = () => {
    const input = document.getElementById("invoice");
    const buttons = input.querySelectorAll("button");
    buttons.forEach((btn) => (btn.style.display = "none"));

    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${bikeData.bikeNo}.pdf`);
      setIsDownloaded(true);
      buttons.forEach((btn) => (btn.style.display = "block"));
    });
  };

  const finalizeInvoice = async () => {
    if (bikeKey) {
      try {
        await set(ref(db, `bikes/${bikeKey}/workList`), works);
        await set(ref(db, `bikes/${bikeKey}/lastInvoice`), {
          discount: discount || 0,
          tax: tax || 0,
          total: totalCost,
          grandTotal: grandTotal,
          date: new Date().toISOString(),
        });
        setIsFinal(true);
        alert("Invoice finalized and saved successfully!");
      } catch (err) {
        console.error("Error saving invoice:", err);
      }
    }
  };

  function numberToWords(num) {
    const ones = [
      "", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
      "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen",
      "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    ];
    const tens = [
      "", "", "Twenty", "Thirty", "Forty", "Fifty",
      "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    const numToWords = (n) => {
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      if (n < 1000)
        return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + numToWords(n % 100) : "");
      if (n < 100000)
        return numToWords(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + numToWords(n % 1000) : "");
      if (n < 10000000)
        return numToWords(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + numToWords(n % 100000) : "");
      return numToWords(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + numToWords(n % 10000000) : "");
    };

    const rupees = Math.floor(num);
    const paise = Math.round((num - rupees) * 100);

    let words = rupees ? numToWords(rupees) + " Rupees" : "";
    if (paise) words += " and " + numToWords(paise) + " Paise";
    return (words ? words + " Only" : "Zero Rupees Only").toUpperCase();
  }

  return (
    <div className="container mx-auto max-w-7xl">
      <div className="mb-8 animate-slide-up">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 font-display">
          Invoice Generator
        </h1>
        <p className="text-gray-600">Create and manage professional invoices for your customers</p>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl p-4 shadow-md border border-gray-100 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-800">Search Vehicle</h3>
          </div>
          {bikeData && (
            <button
              onClick={() => {
                setBikeData(null);
                setBikeNo("");
                setWorks([]);
                setDiscount("");
                setTax("");
                setIsFinal(false);
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
            >
              <Car className="w-4 h-4" />
              View All Vehicles
            </button>
          )}
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search by vehicle number or owner name..."
            value={bikeNo}
            onChange={(e) => setBikeNo(e.target.value)}
            className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none text-sm"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* No Results Message */}
      {!bikeData && bikeNo.trim() && filteredBikes.length === 0 && (
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6 mb-6 text-center">
          <Search className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
          <p className="text-gray-700 font-semibold mb-1">No vehicles found</p>
          <p className="text-sm text-gray-600">Try searching with a different vehicle number or owner name</p>
        </div>
      )}

      {/* Vehicle List */}
      {!bikeData && filteredBikes.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-6">
          <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h4 className="font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              {bikeNo.trim() ? `Search Results (${filteredBikes.length})` : `All Vehicles (${filteredBikes.length})`}
            </h4>
            <p className="text-xs text-gray-600 mt-1">
              {bikeNo.trim() ? "Click on a vehicle to generate invoice" : "Latest vehicles shown first"}
            </p>
          </div>
          <div className="max-h-96 overflow-y-auto scrollbar-hide p-4">
            <div className="grid gap-2">
              {filteredBikes.map((b, i) => (
                <div
                  key={i}
                  onClick={() => handleSelectBike(b)}
                  className="bg-gradient-to-r from-white to-gray-50 rounded-lg p-3 cursor-pointer hover:shadow-md hover:from-blue-50 hover:to-indigo-50 transition-all border border-gray-200 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      {b.vehicleType === "2" ? (
                        <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                          <Car className="w-4 h-4 text-purple-600" />
                        </div>
                      ) : b.vehicleType === "4" ? (
                        <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                          <Car className="w-4 h-4 text-green-600" />
                        </div>
                      ) : (
                        <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                          <Car className="w-4 h-4 text-orange-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-bold text-gray-800 text-sm">{b.bikeNo}</p>
                        <p className="text-xs text-gray-600">{b.companyName} {b.modelName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3 h-3 text-gray-500" />
                        <p className="text-xs font-medium text-gray-700">{b.owner?.name}</p>
                      </div>
                      {b.lastInvoice && (
                        <span className="inline-flex items-center gap-0.5 mt-1 px-2 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-bold">
                          <CheckCircle className="w-2.5 h-2.5" /> Finalized
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Section */}
      {bikeData && (
        <div id="invoice" className="glass-card rounded-2xl p-8 border border-white/20 shadow-large">
          {/* Header */}
          <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-blue-600">
            <div>
              <h2 className="text-3xl font-bold text-gradient mb-2 font-display">
                Awati Motors
              </h2>
              <p className="text-gray-600">123 Main Street, City, State</p>
              <p className="text-gray-600">Contact: +91 9876543210</p>
              <p className="text-gray-600">GST: 27AAAPL1234C1ZV</p>
            </div>
            <div className="text-right">
              <Receipt className="w-12 h-12 text-blue-600 ml-auto mb-2" />
              <p className="text-sm text-gray-600">Invoice Date</p>
              <p className="font-semibold text-gray-800">{new Date().toLocaleDateString()}</p>
            </div>
          </div>

            {/* Vehicle & Owner Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Car className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold text-gray-800">Vehicle Details</h4>
              </div>
              <div className="space-y-1 text-sm">
                <p className="flex justify-between">
                  <span className="text-gray-600">Vehicle No:</span>
                  <span className="font-semibold text-gray-800">{bikeData.bikeNo}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Company:</span>
                  <span className="font-semibold text-gray-800">{bikeData.companyName}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Model:</span>
                  <span className="font-semibold text-gray-800">{bikeData.modelName}</span>
                </p>
              </div>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <User className="w-5 h-5 text-green-600" />
                <h4 className="font-bold text-gray-800">Customer Details</h4>
              </div>
              <div className="space-y-1 text-sm">
                <p className="flex justify-between">
                  <span className="text-gray-600">Name:</span>
                  <span className="font-semibold text-gray-800">{bikeData.owner.name}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Mobile:</span>
                  <span className="font-semibold text-gray-800">{bikeData.owner.mobile}</span>
                </p>
                <p className="text-gray-600 text-xs mt-2">
                  <MapPin className="w-3 h-3 inline mr-1" />
                  {bikeData.owner.address}
                </p>
              </div>
            </div>
          </div>

          {/* Add Service */}
          {!isFinal && (
            <div className="bg-purple-50 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Plus className="w-5 h-5 text-purple-600" />
                <h4 className="font-bold text-gray-800">Add Service</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder="Service Description"
                  value={newWork.work}
                  onChange={(e) => setNewWork({ ...newWork, work: e.target.value })}
                  className="md:col-span-5 input-field"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={newWork.quantity || ""}
                  onChange={(e) => {
                    const qty = e.target.value;
                    let calculatedCost = newWork.cost;
                    if (qty && newWork.price) {
                      calculatedCost = (Number(qty) * Number(newWork.price)).toFixed(2);
                    }
                    setNewWork({ ...newWork, quantity: qty, cost: calculatedCost });
                  }}
                  className="md:col-span-2 input-field"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={newWork.price || ""}
                  onChange={(e) => {
                    const price = e.target.value;
                    let calculatedCost = newWork.cost;
                    if (price && newWork.quantity) {
                      calculatedCost = (Number(price) * Number(newWork.quantity)).toFixed(2);
                    }
                    setNewWork({ ...newWork, price: price, cost: calculatedCost });
                  }}
                  className="md:col-span-2 input-field"
                />
                <input
                  type="number"
                  placeholder="Total"
                  value={newWork.cost || ""}
                  onChange={(e) => setNewWork({ ...newWork, cost: e.target.value })}
                  className="md:col-span-2 input-field"
                />
                <button
                  onClick={addWork}
                  className="md:col-span-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>
          )}

          {/* Services Table */}
          <div className="overflow-hidden rounded-xl border border-gray-200 mb-4">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Service Description</th>
                  <th className="px-4 py-3 text-center font-semibold">Qty</th>
                  <th className="px-4 py-3 text-right font-semibold">Price</th>
                  <th className="px-4 py-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {works.length > 0 ? (
                  works.map((w, i) => (
                    <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-700">{w.work}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{w.quantity || "-"}</td>
                      <td className="px-4 py-3 text-right text-gray-600">₹{w.price || "-"}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-800">₹{Number(w.cost).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                      No services added yet
                    </td>
                  </tr>
                )}
                <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 font-bold">
                  <td className="px-4 py-3 text-gray-800" colSpan="3">Subtotal</td>
                  <td className="px-4 py-3 text-right text-blue-700">₹{totalCost.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>


          {/* Discount & Tax Section */}
          {!isFinal && (
            <div className="bg-orange-50 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Percent className="w-5 h-5 text-orange-600" />
                <h4 className="font-bold text-gray-800">Adjustments</h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Discount (%)</label>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tax (%)</label>
                  <input
                    type="number"
                    value={tax}
                    onChange={(e) => setTax(Number(e.target.value))}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 mb-4">
              <h4 className="font-bold text-gray-800 mb-3">Invoice Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold text-gray-800">₹{totalCost.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Discount ({discount}%):</span>
                    <span className="font-semibold">-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {tax > 0 && (
                  <div className="flex justify-between text-blue-600">
                    <span>Tax ({tax}%):</span>
                    <span className="font-semibold">+₹{taxAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t-2 border-green-200 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-800">Grand Total:</span>
                    <span className="text-2xl font-bold text-green-700">₹{grandTotal.toFixed(2)}</span>
                  </div>
                  <p className="text-xs italic text-gray-600 mt-1 text-right">
                    {numberToWords(grandTotal)}
                  </p>
                </div>
              </div>
            </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 mt-12 pt-8 border-t border-gray-200">
            <div className="text-center">
              <div className="border-b-2 border-gray-400 mb-2 pb-8"></div>
              <p className="text-sm font-medium text-gray-600">Customer Signature</p>
            </div>
            <div className="text-center">
              <div className="border-b-2 border-gray-400 mb-2 pb-8"></div>
              <p className="text-sm font-medium text-gray-600">Authorized Signature</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 print:hidden">
            {!isFinal && (
              <button
                onClick={finalizeInvoice}
                className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all"
              >
                <CheckCircle className="w-5 h-5" />
                Finalize Invoice
              </button>
            )}
            {isFinal && !isDownloaded && (
              <button
                onClick={generatePDF}
                className="flex items-center gap-2 btn-primary px-6 py-3"
              >
                <Download className="w-5 h-5" />
                Download Invoice PDF
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
