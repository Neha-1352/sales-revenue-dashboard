import React, { useState } from "react";
import { Filter, RotateCcw, Calendar, Check, ChevronDown, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SlicersProps {
  categories: string[];
  regions: string[];
  channels: string[];
  selectedCategories: string[];
  selectedRegions: string[];
  selectedChannels: string[];
  selectedStatuses: string[];
  startDate: string;
  endDate: string;
  onFilterChange: (filters: {
    selectedCategories?: string[];
    selectedRegions?: string[];
    selectedChannels?: string[];
    selectedStatuses?: string[];
    startDate?: string;
    endDate?: string;
  }) => void;
  onReset: () => void;
}

export const Slicers: React.FC<SlicersProps> = ({
  categories,
  regions,
  channels,
  selectedCategories,
  selectedRegions,
  selectedChannels,
  selectedStatuses,
  startDate,
  endDate,
  onFilterChange,
  onReset,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const handleSelect = (list: string[], item: string, type: 'cat' | 'reg' | 'chan' | 'stat') => {
    const isSelected = list.includes(item);
    let newList: string[];
    if (isSelected) {
      newList = list.filter((x) => x !== item);
    } else {
      newList = [...list, item];
    }

    if (type === 'cat') onFilterChange({ selectedCategories: newList });
    if (type === 'reg') onFilterChange({ selectedRegions: newList });
    if (type === 'chan') onFilterChange({ selectedChannels: newList });
    if (type === 'stat') onFilterChange({ selectedStatuses: newList });
  };

  const isFiltered =
    selectedCategories.length > 0 ||
    selectedRegions.length > 0 ||
    selectedChannels.length > 0 ||
    selectedStatuses.length > 0 ||
    startDate !== "" ||
    endDate !== "";

  const toggleStatus = (status: string) => {
    handleSelect(selectedStatuses, status, 'stat');
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-xs relative" id="slicers-container">
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Left segment filter categories */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-slate-700 font-medium text-sm mr-2 select-none">
            <Filter className="w-4 h-4 text-slate-500" />
            <span>Interactive Analysis Slicers</span>
          </div>

          {/* Date Picker Range Inputs */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus-within:border-slate-300 focus-within:bg-white transition-all">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => onFilterChange({ startDate: e.target.value })}
              className="bg-transparent border-none outline-none text-slate-700 font-mono focus:ring-0 p-0 cursor-pointer"
              title="Start Date"
            />
            <span className="text-slate-300">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onFilterChange({ endDate: e.target.value })}
              className="bg-transparent border-none outline-none text-slate-700 font-mono focus:ring-0 p-0 cursor-pointer"
              title="End Date"
            />
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown("category")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                selectedCategories.length > 0
                  ? "bg-slate-900 text-white border-slate-950"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>Category {selectedCategories.length > 0 && `(${selectedCategories.length})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === "category" ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {openDropdown === "category" && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute left-0 mt-1.5 w-60 bg-white border border-slate-100 rounded-lg shadow-lg py-1.5 z-20 max-h-60 overflow-y-auto"
                  >
                    <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 mb-1">
                      Filter Categories
                    </div>
                    {categories.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-400 italic">No categories</div>
                    ) : (
                      categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => handleSelect(selectedCategories, cat, 'cat')}
                          className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 flex items-center justify-between"
                        >
                          <span className="truncate">{cat}</span>
                          {selectedCategories.includes(cat) && <Check className="w-3.5 h-3.5 text-slate-900" />}
                        </button>
                      ))
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Region Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown("region")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                selectedRegions.length > 0
                  ? "bg-slate-900 text-white border-slate-950"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>Region {selectedRegions.length > 0 && `(${selectedRegions.length})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === "region" ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {openDropdown === "region" && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute left-0 mt-1.5 w-52 bg-white border border-slate-100 rounded-lg shadow-lg py-1.5 z-20 max-h-60 overflow-y-auto"
                  >
                    <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 mb-1">
                      Filter Regions
                    </div>
                    {regions.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-400 italic">No regions</div>
                    ) : (
                      regions.map((reg) => (
                        <button
                          key={reg}
                          onClick={() => handleSelect(selectedRegions, reg, 'reg')}
                          className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 flex items-center justify-between"
                        >
                          <span className="truncate">{reg}</span>
                          {selectedRegions.includes(reg) && <Check className="w-3.5 h-3.5 text-slate-900" />}
                        </button>
                      ))
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Sales Channel Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown("channel")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                selectedChannels.length > 0
                  ? "bg-slate-900 text-white border-slate-950"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>Sales Channel {selectedChannels.length > 0 && `(${selectedChannels.length})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === "channel" ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {openDropdown === "channel" && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute left-0 mt-1.5 w-48 bg-white border border-slate-100 rounded-lg shadow-lg py-1.5 z-20 max-h-60 overflow-y-auto"
                  >
                    <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 mb-1">
                      Filter Channels
                    </div>
                    {channels.map((chan) => (
                      <button
                        key={chan}
                        onClick={() => handleSelect(selectedChannels, chan, 'chan')}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 flex items-center justify-between"
                      >
                        <span className="truncate">{chan}</span>
                        {selectedChannels.includes(chan) && <Check className="w-3.5 h-3.5 text-slate-900" />}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right segment: Clear/Reset and status checkboxes */}
        <div className="flex items-center gap-4 flex-wrap">
          
          {/* Billing Transaction Status Checks */}
          <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Status:</span>
            {["Completed", "Pending", "Refunded"].map((st) => {
              const isChecked = selectedStatuses.includes(st);
              return (
                <label key={st} className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleStatus(st)}
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-3.5 h-3.5 cursor-pointer text-slate-900accent"
                  />
                  <span className={`text-xs ${
                    st === "Completed" ? "text-emerald-700 font-medium" : 
                    st === "Pending" ? "text-yellow-700 font-medium" : "text-rose-700 font-medium"
                  }`}>{st}</span>
                </label>
              );
            })}
          </div>

          {/* Slicer Clear Button */}
          {isFiltered && (
            <motion.button
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/40 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Slicers</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Slicers Summary Pills bar */}
      {isFiltered && (
        <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-50">
          <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center mr-1">Active Slices:</span>
          
          {startDate && (
            <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-mono">
              After: {startDate}
            </span>
          )}
          {endDate && (
            <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-mono">
              Before: {endDate}
            </span>
          )}
          {selectedCategories.map(cat => (
            <span key={cat} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-sans">
              Category: {cat}
            </span>
          ))}
          {selectedRegions.map(reg => (
            <span key={reg} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-sans">
              Region: {reg}
            </span>
          ))}
          {selectedChannels.map(chan => (
            <span key={chan} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-sans">
              Channel: {chan}
            </span>
          ))}
          {selectedStatuses.map(st => (
            <span key={st} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-sans">
              Status: {st}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
